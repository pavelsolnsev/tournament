import { describe, expect, it } from 'vitest'
import { switchVkListMode } from '../server/utils/switchVkListMode'
import { reserveFitsTeamSlots } from '../server/utils/tournamentReservePolicy'

describe('switchVkListMode', () => {
  const reserve = { id: 'r', note: 'Гости', seats: 2, team: '', showNameInVk: false }
  const flat = {
    vkListTournament: false,
    selectedIds: [4, 2, 1],
    paidPlayerIds: [2],
    vkReserves: [reserve],
    vkListLimit: 12,
    rosterRev: 7,
  }

  it('открывает команды, сохраняя зарегистрированных игроков, оплаты и общий резерв', () => {
    const state = switchVkListMode(flat, true, ['Синие', 'Красные'])
    expect(state).toMatchObject({
      ...flat, vkListTournament: true, vkTeamSlots: ['Синие', 'Красные'], vkTeamLabelByPlayerId: {}, rosterRev: 8,
    })
    expect(reserveFitsTeamSlots(reserve, ['Синие', 'Красные'])).toBe(true)
    expect(switchVkListMode(state, true, ['Синие', 'Красные'])).toBe(state)
  })

  it('объединяет команды старого списка, сохраняя резерв и порядок записи', () => {
    const state = switchVkListMode({
      selectedIds: flat.selectedIds,
      paidPlayerIds: flat.paidPlayerIds,
      rosterRev: flat.rosterRev,
      vkTeamSlots: ['Красные'],
      vkTeamLabelByPlayerId: { 4: 'Красные' },
      vkTeamLimits: { красные: 8 },
      vkListDefaultLimit: 20,
      vkReserves: [{ ...reserve, team: 'Красные' }],
    }, false, [])
    expect(state).toMatchObject({
      ...flat, vkTeamSlots: [], vkTeamLabelByPlayerId: {}, vkTeamLimits: {}, vkListLimit: 20, rosterRev: 8,
    })
  })

  it.each([{ step: 1 }, { matchStatus: 'live' }, { matchStatus: 'finished' }])('отклоняет смену режима после записи (%j)', state => {
    expect(() => switchVkListMode({ ...flat, ...state }, true, ['Красные'])).toThrow(expect.objectContaining({ statusCode: 409 }))
  })
})
