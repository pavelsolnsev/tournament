import { recordStats, teamRecordStats, type PlayerRecordBests, type PreviousTournamentRecords, type TeamRecordBests } from '../../app/types/tournamentRecords'
import { selectSummaryMvp } from '../../app/composables/tournament-summary/awardHelpers'
import { actionCount, readTournamentStats } from './archivePlayerStats'
import { tournamentTable, type RecordTournament } from './tournamentRecords'

export function tournamentRecordEntry(tournament: RecordTournament) {
  const { id, date, players, snapshot, assignmentByPlayerId = {} } = tournament
  const stats = readTournamentStats(snapshot)
  const table = tournamentTable(snapshot)
  const playerBests: PlayerRecordBests = {}
  const teamBests: TeamRecordBests = {}

  for (const player of players) {
    const result = stats[player.id]
    if (!result) continue
    const goals = actionCount(result.goals)
    const assists = actionCount(result.assists)
    const values = { goals, assists, saves: actionCount(result.saves), goalContributions: goals + assists }
    for (const stat of recordStats) {
      if (values[stat] > (playerBests[stat] ?? 0)) playerBests[stat] = values[stat]
    }
  }

  for (const row of table) {
    if (!(row.played > 0) || !row.teamName?.trim()) continue
    for (const stat of teamRecordStats) {
      const value = row[stat]
      if (Number.isFinite(value) && value > (teamBests[stat] ?? -Infinity)) teamBests[stat] = value
    }
  }

  const mvpId = selectSummaryMvp(players, assignmentByPlayerId, stats, snapshot.playerRatingDeltas ?? {}, table)?.id
  return { id, date, playerBests, teamBests, mvpId }
}

export type TournamentHistoryEntry = ReturnType<typeof tournamentRecordEntry>
export type HistoryTarget = { archiveId: string } | { date: string }

function tournamentsBefore(newestFirst: readonly TournamentHistoryEntry[], target: HistoryTarget) {
  if ('date' in target) return newestFirst.filter(event => event.date <= target.date)
  const index = newestFirst.findIndex(event => event.id === target.archiveId)
  return index < 0 ? [] : newestFirst.slice(index + 1)
}

export function emptyTournamentRecords(): PreviousTournamentRecords {
  return { players: {}, teams: {}, mvp: { best: 0, counts: {} } }
}

export function includeTournamentRecords(records: PreviousTournamentRecords, event: TournamentHistoryEntry) {
  for (const stat of recordStats) {
    const value = event.playerBests[stat]
    if (value !== undefined && value > (records.players[stat] ?? 0)) records.players[stat] = value
  }
  for (const stat of teamRecordStats) {
    const value = event.teamBests[stat]
    if (value !== undefined && value > (records.teams[stat] ?? -Infinity)) records.teams[stat] = value
  }
  if (event.mvpId !== undefined) {
    const count = (records.mvp.counts[event.mvpId] ?? 0) + 1
    records.mvp.counts[event.mvpId] = count
    records.mvp.best = Math.max(records.mvp.best, count)
  }
}

export function previousTournamentRecords(newestFirst: readonly TournamentHistoryEntry[], target: HistoryTarget): PreviousTournamentRecords {
  const records = emptyTournamentRecords()
  for (const event of tournamentsBefore(newestFirst, target)) includeTournamentRecords(records, event)
  return records
}
