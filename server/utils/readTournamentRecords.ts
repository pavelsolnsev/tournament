import type { Player } from '../../app/types/tournament'
import type { TournamentArchiveSnapshot } from '../../app/types/tournamentArchive'
import type { TournamentRecords } from '../../app/types/tournamentRecords'
import { queryWithRetry } from './db'
import { parseArchiveJson } from './parseArchiveJson'
import { computeTournamentRecords, tournamentTable, type RecordTournament } from './tournamentRecords'
import { playerResults, previousPlayerResults, previousTeamResults, type HistoryTarget, type TournamentHistoryEntry } from './tournamentPersonalHistory'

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

type RecordsData = { records: TournamentRecords, history: TournamentHistoryEntry[] }

function *parseTournaments(rows: ArchiveRow[], history: RecordsData['history']): Generator<RecordTournament> {
  for (const row of rows) {
    const players = parseArchiveJson<Player[]>(row.players)
    const tournament = {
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
    history.push({ ...playerResults(tournament), teamRows: tournamentTable(tournament.snapshot) })
    yield tournament
  }
}

let cache: { expiresAt: number; result: Promise<RecordsData> } | undefined

export function invalidateTournamentRecords() {
  cache = undefined
}

function readArchiveRecords() {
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
  ).then(rows => {
    const history: RecordsData['history'] = []
    return { records: computeTournamentRecords(parseTournaments(rows, history)), history }
  }).catch(error => {
    if (cache?.result === result) invalidateTournamentRecords()
    throw error
  })
  cache = { expiresAt: Date.now() + 60_000, result }
  return result
}

export async function readTournamentRecords(): Promise<TournamentRecords> {
  return (await readArchiveRecords()).records
}

export async function readPersonalHistory(target: HistoryTarget) {
  try {
    const { history } = await readArchiveRecords()
    return { playerHistory: previousPlayerResults(history, target), teamHistory: previousTeamResults(history, target) }
  } catch (error) {
    console.error('[tournament/personal-history]', error)
    return { playerHistory: {}, teamHistory: {} }
  }
}
