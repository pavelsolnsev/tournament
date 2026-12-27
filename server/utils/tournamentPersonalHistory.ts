import { recordStats, teamRecordStats, type PlayerRecordBests, type PreviousTournamentRecords, type RecordHolders, type TeamRecordBests } from '../../app/types/tournamentRecords'
import { displayPlayerLabelWithoutRating } from '../../app/composables/usePlayerDisplay'
import { teamDisplayName } from '../../app/utils/teamDisplayName'
import { resolveTeamColorIndexFor } from '../../app/utils/teamNames'
import { selectSummaryMvp } from '../../app/composables/tournament-summary/awardHelpers'
import { actionCount, readTournamentStats } from './archivePlayerStats'
import { tournamentTable, type RecordTournament } from './tournamentRecords'

function updateBest(
  holders: RecordHolders, stat: keyof RecordHolders, best: number, value: number, names: string[],
) {
  if (!Number.isFinite(value) || value < best) return best
  holders[stat] = value > best ? names : [...new Set([...(holders[stat] ?? []), ...names])]
  return value
}

export function tournamentRecordEntry(tournament: RecordTournament) {
  const { id, date, players, snapshot, assignmentByPlayerId = {} } = tournament
  const stats = readTournamentStats(snapshot)
  const table = tournamentTable(snapshot)
  const playerBests: PlayerRecordBests = {}
  const teamBests: TeamRecordBests = {}
  const holders: RecordHolders = {}

  for (const player of players) {
    const result = stats[player.id]
    if (!result) continue
    const goals = actionCount(result.goals)
    const assists = actionCount(result.assists)
    const name = displayPlayerLabelWithoutRating(player)
    const values = { goals, assists, saves: actionCount(result.saves), goalContributions: goals + assists }
    for (const stat of recordStats) {
      if (values[stat] > 0) playerBests[stat] = updateBest(holders, stat, playerBests[stat] ?? 0, values[stat], [name])
    }
  }

  for (const row of table) {
    if (!(row.played > 0) || !row.teamName?.trim()) continue
    const color = resolveTeamColorIndexFor(row.teamName, tournament.teamColors, table, snapshot.playedMatchesList ?? [])
    const name = teamDisplayName(row.teamName, color)
    for (const stat of teamRecordStats) {
      const value = row[stat]
      if (Number.isFinite(value)) teamBests[stat] = updateBest(holders, stat, teamBests[stat] ?? -Infinity, value, [name])
    }
  }

  const mvpId = selectSummaryMvp(
    players, assignmentByPlayerId, stats, snapshot.playerRatingDeltas ?? {}, table, snapshot.playedMatchesList,
  )?.id
  const mvp = players.find(player => player.id === mvpId)
  if (mvp) holders.mvp = [displayPlayerLabelWithoutRating(mvp)]
  return { id, date, playerBests, teamBests, mvpId, holders }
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
  const holders = records.holders ??= {}
  for (const stat of recordStats) {
    const value = event.playerBests[stat]
    if (value !== undefined) records.players[stat] = updateBest(holders, stat, records.players[stat] ?? 0, value, event.holders[stat] ?? [])
  }
  for (const stat of teamRecordStats) {
    const value = event.teamBests[stat]
    if (value !== undefined) records.teams[stat] = updateBest(holders, stat, records.teams[stat] ?? -Infinity, value, event.holders[stat] ?? [])
  }
  if (event.mvpId !== undefined) {
    const count = (records.mvp.counts[event.mvpId] ?? 0) + 1
    records.mvp.counts[event.mvpId] = count
    records.mvp.best = updateBest(holders, 'mvp', records.mvp.best, count, event.holders.mvp ?? [])
  }
}

export function previousTournamentRecords(newestFirst: readonly TournamentHistoryEntry[], target: HistoryTarget): PreviousTournamentRecords {
  const records = emptyTournamentRecords()
  for (const event of tournamentsBefore(newestFirst, target).reverse()) includeTournamentRecords(records, event)
  return records
}
