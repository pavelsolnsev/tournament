import { shallowRef } from 'vue'
import type { Player } from '../../app/types/tournament'
import type { TournamentArchiveSnapshot } from '../../app/types/tournamentArchive'
import { recordStats, type PlayerRecord, type TeamRecord, type TournamentRecords } from '../../app/types/tournamentRecords'
import { displayPlayerLabelWithoutRating } from '../../app/composables/usePlayerDisplay'
import { updateStandingsForTeam } from '../../app/composables/tournament-standings/standings'
import { resolveTeamColorIndexFor } from '../../app/utils/teamNames'
import { actionCount, readTournamentStats } from './archivePlayerStats'

export type RecordTournament = {
  id: string
  date: string
  players: Player[]
  teamColors: Record<string, number>
  snapshot: Partial<TournamentArchiveSnapshot>
}

function tournamentTable(snapshot: RecordTournament['snapshot']) {
  if (Array.isArray(snapshot.standingsRows) && snapshot.standingsRows.length) return snapshot.standingsRows
  const matches = snapshot.playedMatchesList
  if (!Array.isArray(matches)) return []
  const teams = new Set(matches.flatMap(match => [match.homeTeam, match.awayTeam]))
  const rows = shallowRef([...teams].map(teamName => ({
    teamName, place: 0, played: 0, wins: 0, draws: 0, losses: 0, goalsFor: 0, goalsAgainst: 0, goalDiff: 0, points: 0,
  })))
  for (const match of matches) {
    updateStandingsForTeam(rows, match.homeTeam, match.homeGoals, match.awayGoals)
    updateStandingsForTeam(rows, match.awayTeam, match.awayGoals, match.homeGoals)
  }
  return rows.value
}

export function computeTournamentRecords(tournaments: Iterable<RecordTournament>): TournamentRecords {
  const records: TournamentRecords = { goals: [], assists: [], saves: [], goalContributions: [], teams: [] }
  for (const { id, date, players, teamColors, snapshot } of tournaments) {
    const stats = readTournamentStats(snapshot)
    for (const player of players) {
      const actions = stats[player.id]
      if (!actions) continue
      const goals = actionCount(actions.goals)
      const assists = actionCount(actions.assists)
      const result: PlayerRecord = {
        tournamentId: id, date, playerId: Number(player.id),
        name: displayPlayerLabelWithoutRating(player), photo: player.photo ?? null,
        goals, assists, saves: actionCount(actions.saves), goalContributions: goals + assists,
      }
      for (const stat of recordStats) {
        const leaders = records[stat]
        const best = leaders[0]?.[stat] ?? 0
        if (!result[stat] || result[stat] < best) continue
        if (result[stat] > best) leaders.length = 0
        leaders.push(result)
      }
    }

    const table = tournamentTable(snapshot)
    for (const row of table) {
      const teamName = row.teamName?.trim()
      const wins = actionCount(row.wins)
      if (!teamName || !wins) continue
      const goalsFor = actionCount(row.goalsFor)
      const goalsAgainst = actionCount(row.goalsAgainst)
      const goalDiff = goalsFor - goalsAgainst
      const best = records.teams[0]
      const comparison = best ? wins - best.wins || goalDiff - best.goalDiff : 1
      if (comparison < 0) continue
      if (comparison > 0) records.teams.length = 0
      const result: TeamRecord = {
        tournamentId: id, date, teamName, wins, goalsFor, goalsAgainst, goalDiff,
        played: actionCount(row.played), draws: actionCount(row.draws), losses: actionCount(row.losses),
        color: resolveTeamColorIndexFor(teamName, teamColors, table, snapshot.playedMatchesList ?? []),
      }
      records.teams.push(result)
    }
  }
  return records
}
