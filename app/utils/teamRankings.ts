import type { TeamStanding } from '~/types/tournament'
import type { TeamRankingRow } from '~/types/rankingSeason'
import { teamEditableStats } from './teamStatFields'

export const compareTeamNames = new Intl.Collator('ru', { sensitivity: 'base', numeric: true }).compare

export function hasTeamResults(team: TeamStanding) {
  return teamEditableStats.some(({ key }) => team[key] > 0)
}

function compareTeamsByTrophies(a: TeamRankingRow, b: TeamRankingRow) {
  return b.trophies - a.trophies ||
    b.points - a.points ||
    (b.goal_difference ?? 0) - (a.goal_difference ?? 0) ||
    (b.wins ?? 0) - (a.wins ?? 0) ||
    a.tournament_count - b.tournament_count ||
    compareTeamNames(a.name, b.name) || a.id - b.id
}

export function rankTeamsByTrophies<T extends TeamRankingRow>(teams: readonly T[]) {
  return [...teams].sort(compareTeamsByTrophies)
}

export function findTeamTrophyLeader(teams: readonly TeamStanding[]) {
  return teams
    .filter(team => team.trophies > 0)
    .sort(compareTeamsByTrophies)[0]
}
