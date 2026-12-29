import type { PlayedMatch } from '../../app/composables/tournament-standings/types'
import { normalizeTeamName } from '../../app/utils/teamNames'
import { currentSeasonStart } from '../../app/utils/rankingSeasons'
import { queryWithRetry } from './db'
import { parseArchiveJson } from './parseArchiveJson'

const MAIN_PLAYER_MATCHES = 11
const CACHE_MS = 60_000

type ArchivedMatch = Partial<Pick<PlayedMatch, 'homeTeam' | 'awayTeam' | 'homeStats' | 'awayStats' | 'homePlayers' | 'awayPlayers'>>
type MatchCountsByTeam = Map<string, Map<number, number>>

let cache: { expiresAt: number; counts: Promise<MatchCountsByTeam> } | undefined

function teamKey(name: string | undefined) {
  return typeof name === 'string' ? normalizeTeamName(name).toLowerCase() : ''
}

export function countTeamPlayerMatches(archives: Iterable<ArchivedMatch[] | null>): MatchCountsByTeam {
  const countsByTeam: MatchCountsByTeam = new Map()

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
      counts.set(id, (counts.get(id) ?? 0) + 1)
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

  return countsByTeam
}

export function getTeamPlayerMatchCount(counts: MatchCountsByTeam | null, teamName: string, playerId: number) {
  return counts?.get(teamKey(teamName))?.get(playerId) ?? 0
}

export function isAutomaticMainPlayer(matchCount: number) {
  return matchCount >= MAIN_PLAYER_MATCHES
}

export function invalidateTeamPlayerMatches() {
  cache = undefined
}

export function readTeamPlayerMatches(): Promise<MatchCountsByTeam> {
  if (cache && cache.expiresAt > Date.now()) return cache.counts

  const counts = queryWithRetry<{ playedMatches: string | Buffer | object | null }[]>(
    `SELECT CASE WHEN JSON_VALID(snapshot) THEN JSON_EXTRACT(snapshot, '$.playedMatchesList') END AS playedMatches
     FROM tournament_archives WHERE tournament_date >= ?`,
    [currentSeasonStart],
  )
    .then(rows => countTeamPlayerMatches(rows.map(row => parseArchiveJson<ArchivedMatch[]>(row.playedMatches))))
    .catch(error => {
      if (cache?.counts === counts) invalidateTeamPlayerMatches()
      throw error
    })

  cache = { expiresAt: Date.now() + CACHE_MS, counts }
  return counts
}
