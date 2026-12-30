import { describe, expect, it } from 'vitest'
import type { TeamStanding } from '../app/types/tournament'
import { findTeamTrophyLeader, hasTeamResults, rankTeamsByTrophies } from '../app/utils/teamRankings'

const teams: TeamStanding[] = [
  { id: 1, name: 'Восток', trophies: 3, points: 15, tournament_count: 6, wins: 6, draws: 2, losses: 4, goals_scored: 14, goals_conceded: 12, goal_difference: 2 },
  { id: 2, name: 'Запад', trophies: 1, points: 20, tournament_count: 7, wins: 8, draws: 3, losses: 3, goals_scored: 22, goals_conceded: 9, goal_difference: 13 },
  { id: 3, name: 'Север', trophies: 3, points: 20, tournament_count: 6, wins: 7, draws: 3, losses: 2, goals_scored: 21, goals_conceded: 10, goal_difference: 11 },
]

describe('team rankings', () => {
  it('показывает в текущей таблице и топе только команды с результатами', () => {
    const empty = {
      id: 1, name: 'Восток', trophies: 0, points: 0, tournament_count: 0, wins: 0, draws: 0,
      losses: 0, goals_scored: 0, goals_conceded: 0, goal_difference: 0,
    }
    expect([empty].filter(hasTeamResults)).toEqual([])
    const played = [
      { ...empty, id: 2, losses: 1 },
      { ...empty, id: 3, tournament_count: 1 },
      { ...empty, id: 4, goals_scored: 1 },
      { ...empty, id: 5, points: 1 },
      { ...empty, id: 6, trophies: 1 },
    ]
    expect([empty, ...played].filter(hasTeamResults)).toEqual(played)
    expect(rankTeamsByTrophies([empty, ...played].filter(hasTeamResults))[0]?.id).toBe(6)
  })

  it('сортирует по трофеям и учитывает очки при равном числе трофеев', () => {
    expect(rankTeamsByTrophies(teams).map(team => team.id)).toEqual([3, 1, 2])
    expect(teams.map(team => team.id)).toEqual([1, 2, 3])
  })

  it('располагает команды без трофеев по очкам, затем по разнице мячей', () => {
    const withoutTrophies = teams.map(team => ({ ...team, trophies: 0 }))
    expect(rankTeamsByTrophies(withoutTrophies).map(team => team.id)).toEqual([2, 3, 1])
  })

  it('считает лидера по трофеям и разрешает ничью по очкам', () => {
    expect(findTeamTrophyLeader(teams)?.id).toBe(3)
    expect(findTeamTrophyLeader(teams.slice(0, 2))?.id).toBe(1)
  })

  it('не выбирает лидера, пока никто не выиграл трофей', () => {
    expect(findTeamTrophyLeader(teams.map(team => ({ ...team, trophies: 0 })))).toBeUndefined()
  })
})
