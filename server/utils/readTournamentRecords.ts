import type { Player } from '../../app/types/tournament'
import type { TournamentArchiveSnapshot } from '../../app/types/tournamentArchive'
import type { TournamentRecords } from '../../app/types/tournamentRecords'
import { queryWithRetry } from './db'
import { parseArchiveJson } from './parseArchiveJson'
import { computeTournamentRecords, type RecordTournament } from './tournamentRecords'

type ArchiveJson = string | Buffer | object | null
type ArchiveRow = {
  id: string
  tournament_date: string
  players: ArchiveJson
  teams: ArchiveJson
  team_colors: ArchiveJson
  stats: ArchiveJson
  tournament_deltas: ArchiveJson
  match_deltas: ArchiveJson
  standings: ArchiveJson
  matches: ArchiveJson
}

function *parseTournaments(rows: ArchiveRow[]): Generator<RecordTournament> {
  for (const row of rows) {
    const players = parseArchiveJson<Player[]>(row.players)
    yield {
      id: row.id,
      date: row.tournament_date,
      players: Array.isArray(players) ? players : [],
      assignmentByPlayerId: parseArchiveJson<Record<number, string>>(row.teams) ?? {},
      teamColors: parseArchiveJson<Record<string, number>>(row.team_colors) ?? {},
      snapshot: {
        aggregatePlayerStats: parseArchiveJson<TournamentArchiveSnapshot['aggregatePlayerStats']>(row.stats) ?? {},
        tournamentRatingDeltas: parseArchiveJson<Record<number, number>>(row.tournament_deltas) ?? {},
        playerRatingDeltas: parseArchiveJson<Record<number, number>>(row.match_deltas) ?? {},
        standingsRows: parseArchiveJson<TournamentArchiveSnapshot['standingsRows']>(row.standings) ?? [],
        playedMatchesList: parseArchiveJson<TournamentArchiveSnapshot['playedMatchesList']>(row.matches) ?? [],
      },
    }
  }
}

let cache: { expiresAt: number; result: Promise<TournamentRecords> } | undefined

export function invalidateTournamentRecords() {
  cache = undefined
}

export function readTournamentRecords(): Promise<TournamentRecords> {
  if (cache && cache.expiresAt > Date.now()) return cache.result
  const result = queryWithRetry<ArchiveRow[]>(
    `SELECT id, DATE_FORMAT(tournament_date, '%Y-%m-%d') AS tournament_date, players, teams, team_colors,
            JSON_EXTRACT(snapshot, '$.aggregatePlayerStats') AS stats,
            JSON_EXTRACT(snapshot, '$.tournamentRatingDeltas') AS tournament_deltas,
            JSON_EXTRACT(snapshot, '$.playerRatingDeltas') AS match_deltas,
            JSON_EXTRACT(snapshot, '$.standingsRows') AS standings,
            CASE WHEN COALESCE(JSON_LENGTH(snapshot, '$.aggregatePlayerStats'), 0) = 0
                   OR COALESCE(JSON_LENGTH(snapshot, '$.standingsRows'), 0) = 0
                 THEN JSON_EXTRACT(snapshot, '$.playedMatchesList') END AS matches
     FROM tournament_archives
     WHERE JSON_VALID(snapshot)
     ORDER BY tournament_date DESC, created_at DESC, id`,
  ).then(rows => computeTournamentRecords(parseTournaments(rows))).catch(error => {
    if (cache?.result === result) invalidateTournamentRecords()
    throw error
  })
  cache = { expiresAt: Date.now() + 60_000, result }
  return result
}
