import { describe, expect, it } from 'vitest'
import { compareTeamRosterRoles } from '~/utils/teamRosterOrder'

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

    expect([...roster].sort(compareTeamRosterRoles).map(player => player.id)).toEqual([3, 5, 2, 4, 1, 6])
  })
})
