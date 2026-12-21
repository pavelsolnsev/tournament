import { createError } from 'h3'
import { readTournamentReserves } from '../../app/utils/tournamentReserves'
import { parseVkListLimit, parseVkTeamLabelMap, parseVkTeamSlots } from './tournamentPaidPlayers'
import { bumpRosterRev } from './tournamentRosterRev'

export function vkListTeamMode(state: Record<string, unknown>): boolean | undefined {
  if (typeof state.vkListTournament === 'boolean') return state.vkListTournament
  if (parseVkTeamSlots(state.vkTeamSlots).length || Object.keys(parseVkTeamLabelMap(state.vkTeamLabelByPlayerId)).length) return true
  return undefined
}

export function switchVkListMode(state: Record<string, unknown>, teamMode: boolean, slots: string[]) {
  if (Number(state.step ?? 0) !== 0 || state.matchStatus === 'live' || state.matchStatus === 'finished') {
    throw createError({ statusCode: 409, data: { message: 'Формат списка можно изменить на этапе записи игроков.' } })
  }
  if ((vkListTeamMode(state) ?? false) === teamMode) return state

  const next: Record<string, unknown> = {
    ...state,
    vkListTournament: teamMode,
    vkTeamSlots: teamMode ? slots : [],
    vkTeamLabelByPlayerId: {},
    vkTeamLimits: {},
  }
  if (!teamMode) {
    next.vkReserves = readTournamentReserves(state.vkReserves).map(reserve => ({ ...reserve, team: '' }))
    next.vkListLimit = parseVkListLimit(state.vkListLimit) ?? parseVkListLimit(state.vkListDefaultLimit) ?? 20
  }
  bumpRosterRev(next)
  return next
}
