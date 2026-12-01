import { describe, expect, it } from 'vitest'
import { compareTeamRosterPlayers } from '~/utils/teamRosterOrder'

describe('порядок игроков по ролям в составе', () => {
  it('ставит капитанов перед основой, затем остальных, сохраняя порядок внутри групп', () => {
    const roster = [
      { id: 1, captain: false, mainPlayer: false },
      { id: 2, captain: false, mainPlayer: false, automaticMainPlayer: true },
      { id: 3, captain: true, mainPlayer: false },
      { id: 4, captain: false, mainPlayer: true },
      { id: 5, captain: true, mainPlayer: true, automaticMainPlayer: true },
      { id: 6, captain: false, mainPlayer: false, automaticMainPlayer: false },
    ]

    expect([...roster].sort(compareTeamRosterPlayers).map(player => player.id)).toEqual([3, 5, 2, 4, 1, 6])
  })

  it('сортирует по убыванию числа матчей только внутри своей группы', () => {
    const roster = [
      { id: 1, captain: false, mainPlayer: false, teamMatches: 3 },
      { id: 4, captain: false, mainPlayer: true, teamMatches: 6 },
      { id: 2, captain: false, mainPlayer: false, automaticMainPlayer: true, teamMatches: 13 },
      { id: 3, captain: true, mainPlayer: false, teamMatches: 0 },
      { id: 5, captain: true, mainPlayer: false, teamMatches: 1 },
      { id: 6, captain: false, mainPlayer: false, teamMatches: 9 },
    ]

    expect([...roster].sort(compareTeamRosterPlayers).map(player => player.id)).toEqual([5, 3, 2, 4, 6, 1])
  })
})
