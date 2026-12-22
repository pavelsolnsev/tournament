import { shallowRef } from 'vue'
import type { Player } from '../../app/types/tournament'
import type { TournamentArchiveSnapshot } from '../../app/types/tournamentArchive'
import { recordStats, type PlayerRecord, type TeamRecord, type TournamentRecords } from '../../app/types/tournamentRecords'
import { displayPlayerLabelWithoutRating } from '../../app/composables/usePlayerDisplay'
import { mvpActionPoints } from '../../app/composables/tournament-standings/mvp'
import { resortStandings, updateStandingsForTeam } from '../../app/composables/tournament-standings/standings'
import { normalizeTeamName, resolveTeamColorIndexFor } from '../../app/utils/teamNames'
import { actionCount, ratingAfterTournament, readTournamentStats } from './archivePlayerStats'

export type RecordTournament = {
  id: string
  date: string
  players: Player[]
  assignmentByPlayerId?: Record<number, string>
  teamColors: Record<string, number>
  snapshot: Partial<TournamentArchiveSnapshot>
}

export function tournamentTable(snapshot: RecordTournament['snapshot']) {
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
  resortStandings(rows, matches)
  return rows.value
}

type RecordStat = typeof recordStats[number]
type Candidate = {
  result: PlayerRecord
  rating: number
  team: TournamentArchiveSnapshot['standingsRows'][number] | undefined
}

function compareCandidates(a: Candidate, b: Candidate, stat: RecordStat) {
  const left = a.result
  const right = b.result
  return left[stat] - right[stat] ||
    a.rating - b.rating ||
    (b.team?.place || Number.MAX_SAFE_INTEGER) - (a.team?.place || Number.MAX_SAFE_INTEGER) ||
    (a.team?.points ?? 0) - (b.team?.points ?? 0) ||
    (a.team?.goalDiff ?? 0) - (b.team?.goalDiff ?? 0) ||
    (a.team?.goalsFor ?? 0) - (b.team?.goalsFor ?? 0) ||
    mvpActionPoints(left) - mvpActionPoints(right) ||
    left.goals - right.goals ||
    left.assists - right.assists ||
    left.saves - right.saves
}

export function computeTournamentRecords(tournaments: Iterable<RecordTournament>): TournamentRecords {
  const records: TournamentRecords = { goals: [], assists: [], saves: [], goalContributions: [], teams: [] }
  const bestPlayers: Partial<Record<RecordStat, Candidate>> = {}
  for (const { id, date, players, teamColors, snapshot, assignmentByPlayerId } of tournaments) {
    const stats = readTournamentStats(snapshot)
    const table = tournamentTable(snapshot)
    const teams = new Map(table.map(row => [normalizeTeamName(row.teamName ?? '').toLowerCase(), row]))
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
      const teamName = normalizeTeamName(String(assignmentByPlayerId?.[player.id] ?? '')).toLowerCase()
      const candidate = { result, rating: ratingAfterTournament(player, snapshot) ?? -1, team: teams.get(teamName) }
      for (const stat of recordStats) {
        if (!result[stat]) continue
        const best = bestPlayers[stat]
        const comparison = best ? compareCandidates(candidate, best, stat) : 1
        if (comparison < 0) continue
        const leaders = records[stat]
        if (comparison > 0) {
          bestPlayers[stat] = candidate
          leaders.length = 0
        }
        if (!leaders.some(leader => leader.playerId === result.playerId)) leaders.push(result)
      }
    }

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
