import type { TeamStanding } from '~/types/tournament'
import type { TeamRankingRow } from '~/types/rankingSeason'

export const compareTeamNames = new Intl.Collator('ru', { sensitivity: 'base', numeric: true }).compare

function compareTeamsByPoints(a: TeamRankingRow, b: TeamRankingRow) {
  return b.points - a.points ||
    b.trophies - a.trophies ||
    (b.goal_difference ?? 0) - (a.goal_difference ?? 0) ||
    (b.wins ?? 0) - (a.wins ?? 0) ||
    a.tournament_count - b.tournament_count ||
    compareTeamNames(a.name, b.name) || a.id - b.id
}

export function rankTeamsByPoints<T extends TeamRankingRow>(teams: readonly T[]) {
  return [...teams].sort(compareTeamsByPoints)
}

export function findTeamTrophyLeader(teams: readonly TeamStanding[]) {
  return teams
    .filter(team => team.trophies > 0)
    .sort((a, b) => b.trophies - a.trophies || compareTeamsByPoints(a, b))[0]
}
