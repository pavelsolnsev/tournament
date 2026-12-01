import type { PlayedMatch } from '../../app/composables/tournament-standings/types'
import { normalizeTeamName } from '../../app/utils/teamNames'
import { queryWithRetry } from './db'
import { parseArchiveJson } from './parseArchiveJson'

const MAIN_PLAYER_MATCHES = 11
const CACHE_MS = 60_000

type ArchivedMatch = Partial<Pick<PlayedMatch, 'homeTeam' | 'awayTeam' | 'homeStats' | 'awayStats' | 'homePlayers' | 'awayPlayers'>>
type MainPlayersByTeam = Map<string, Set<number>>

let cache: { expiresAt: number; players: Promise<MainPlayersByTeam> } | undefined

function teamKey(name: string | undefined) {
  return typeof name === 'string' ? normalizeTeamName(name).toLowerCase() : ''
}

export function collectMainPlayers(archives: Iterable<ArchivedMatch[] | null>): MainPlayersByTeam {
  const countsByTeam = new Map<string, Map<number, number>>()
  const mainPlayers = new Map<string, Set<number>>()

  function countSide(key: string, stats: ArchivedMatch['homeStats'], marked: ArchivedMatch['homePlayers']) {
    const ids = new Set(stats && typeof stats === 'object' && !Array.isArray(stats) ? Object.keys(stats).map(Number) : [])
    if (Array.isArray(marked)) {
      for (const player of marked) ids.add(Number(player?.playerId))
    }
    if (!ids.size) return

    const counts = countsByTeam.get(key) ?? new Map<number, number>()
    countsByTeam.set(key, counts)
    for (const id of ids) {
      if (!Number.isSafeInteger(id) || id <= 0) continue
      const count = (counts.get(id) ?? 0) + 1
      counts.set(id, count)
      if (count === MAIN_PLAYER_MATCHES) {
        const teamPlayers = mainPlayers.get(key) ?? new Set<number>()
        teamPlayers.add(id)
        mainPlayers.set(key, teamPlayers)
      }
    }
  }

  for (const matches of archives) {
    if (!Array.isArray(matches)) continue
    for (const match of matches) {
      const home = teamKey(match?.homeTeam)
      const away = teamKey(match?.awayTeam)
      if (!home || !away || home === away) continue
      countSide(home, match.homeStats, match.homePlayers)
      countSide(away, match.awayStats, match.awayPlayers)
    }
  }

  return mainPlayers
}

export function isAutomaticMainPlayer(players: MainPlayersByTeam | null, teamName: string, playerId: number) {
  return players?.get(teamKey(teamName))?.has(playerId) ?? false
}

export function invalidateTeamMainPlayers() {
  cache = undefined
}

export function readTeamMainPlayers(): Promise<MainPlayersByTeam> {
  if (cache && cache.expiresAt > Date.now()) return cache.players

  const players = queryWithRetry<{ playedMatches: string | Buffer | object | null }[]>(
    `SELECT CASE WHEN JSON_VALID(snapshot) THEN JSON_EXTRACT(snapshot, '$.playedMatchesList') END AS playedMatches
     FROM tournament_archives`,
  )
    .then(rows => collectMainPlayers(rows.map(row => parseArchiveJson<ArchivedMatch[]>(row.playedMatches))))
    .catch(error => {
      if (cache?.players === players) invalidateTeamMainPlayers()
      throw error
    })

  cache = { expiresAt: Date.now() + CACHE_MS, players }
  return players
}
