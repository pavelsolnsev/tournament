import { teamRecordStats, type PlayerHistory, type TeamHistory, type TeamPersonalBest } from '../../app/types/tournamentRecords'
import type { TournamentArchiveSnapshot } from '../../app/types/tournamentArchive'
import { selectSummaryMvp } from '../../app/composables/tournament-summary/awardHelpers'
import { normalizeTeamName } from '../../app/utils/teamNames'
import { teamRecordKey } from '../../app/utils/teamRecordKey'
import { actionCount, readTournamentStats } from './archivePlayerStats'
import type { RecordTournament } from './tournamentRecords'

export function playerResults(tournament: RecordTournament) {
  const { id, date, players, snapshot, assignmentByPlayerId = {} } = tournament
  const stats = readTournamentStats(snapshot)
  const table = Array.isArray(snapshot.standingsRows) ? snapshot.standingsRows : []
  const teams = new Set(table.filter(row => row.played > 0).map(row => normalizeTeamName(row.teamName)))
  const hasAssignments = Object.keys(assignmentByPlayerId).length > 0
  const participants = players.filter(player => {
    const team = normalizeTeamName(String(assignmentByPlayerId[player.id] ?? ''))
    return team ? !teams.size || teams.has(team) : !hasAssignments && !!stats[player.id]
  })
  const mvp = selectSummaryMvp(participants, assignmentByPlayerId, stats, snapshot.playerRatingDeltas ?? {}, table)
  const results = participants.map(player => ({
    playerId: player.id,
    goals: actionCount(stats[player.id]?.goals),
    assists: actionCount(stats[player.id]?.assists),
    saves: actionCount(stats[player.id]?.saves),
    mvp: player.id === mvp?.id,
  }))
  return { id, date, results }
}

export type HistoryTarget = { archiveId: string } | { date: string, playerIds: number[], teamNames?: string[] }

function historyBefore<T extends { id: string; date: string }>(newestFirst: readonly T[], target: HistoryTarget) {
  if ('date' in target) return { earlier: newestFirst.filter(event => event.date <= target.date) }
  const index = newestFirst.findIndex(event => event.id === target.archiveId)
  return index < 0 ? { earlier: [] } : { current: newestFirst[index], earlier: newestFirst.slice(index + 1) }
}

export function previousPlayerResults(newestFirst: readonly ReturnType<typeof playerResults>[], target: HistoryTarget): PlayerHistory {
  const { current, earlier } = historyBefore(newestFirst, target)
  const ids = new Set('playerIds' in target ? target.playerIds : current?.results.map(row => row.playerId))
  const history: PlayerHistory = {}
  for (const event of earlier) {
    for (const { playerId, goals, assists, saves, mvp } of event.results) {
      if (!ids.has(playerId)) continue
      const best = history[playerId] ??= {
        goals: 0, assists: 0, saves: 0, goalContributions: 0, tournaments: 0, totalGoals: 0, wasMvp: false,
      }
      best.goals = Math.max(best.goals, goals)
      best.assists = Math.max(best.assists, assists)
      best.saves = Math.max(best.saves, saves)
      best.goalContributions = Math.max(best.goalContributions, goals + assists)
      best.tournaments++
      best.totalGoals += goals
      best.wasMvp ||= mvp
    }
  }
  return history
}

export type TournamentHistoryEntry = ReturnType<typeof playerResults> & {
  teamRows: TournamentArchiveSnapshot['standingsRows']
}

export function previousTeamResults(newestFirst: readonly TournamentHistoryEntry[], target: HistoryTarget): TeamHistory {
  const { current, earlier } = historyBefore(newestFirst, target)
  const names = 'date' in target ? target.teamNames : current?.teamRows.filter(row => row.played > 0).map(row => row.teamName)
  const keys = new Set(names?.map(teamRecordKey).filter(Boolean))
  const history = new Map<string, TeamPersonalBest>()
  if (!keys.size) return {}

  for (const event of earlier) {
    for (const row of event.teamRows) {
      if (!(row.played > 0) || !row.teamName) continue
      const key = teamRecordKey(row.teamName)
      if (!keys.has(key)) continue

      const best = history.get(key)
      if (!best) {
        history.set(key, {
          wins: row.wins, points: row.points, goalsFor: row.goalsFor,
          goalDiff: row.goalDiff, wasChampion: row.place === 1,
        })
        continue
      }
      for (const stat of teamRecordStats) best[stat] = Math.max(best[stat], row[stat])
      best.wasChampion ||= row.place === 1
    }
  }
  return Object.fromEntries(history)
}
