import { createError } from 'h3'
import type { SavedStandingsSnapshot } from '../../app/composables/tournament-wizard/savedContextTypes'
import { normalizeTeamName } from '../../app/utils/teamNames'
import { readTournamentReserves, reserveTeamKey } from '../../app/utils/tournamentReserves'
import { parseVkTeamLabelMap, parseVkTeamLimits, parseVkTeamSlots } from './tournamentPaidPlayers'
import { bumpRosterRev } from './tournamentRosterRev'
import { standingsHistoryRev } from './mergeStandingsHistoryForPersist'

export function renameVkTeamSlot(state: Record<string, unknown>, request: unknown) {
  const input = request as { from?: unknown; to?: unknown; directoryName?: unknown } | null
  const from = typeof input?.from === 'string' ? normalizeTeamName(input.from) : ''
  const to = typeof input?.to === 'string' ? normalizeTeamName(input.to) : ''
  if (!from || !to || to.length > 40) {
    throw createError({ statusCode: 400, data: { message: 'Введите название команды до 40 символов.' } })
  }
  const slots = parseVkTeamSlots(state.vkTeamSlots)
  if (!slots.includes(from)) {
    throw createError({ statusCode: 409, data: { message: 'Список команд изменился. Обновите его и повторите попытку.' } })
  }
  if (from === to) return

  const oldKey = reserveTeamKey(from)
  const newKey = reserveTeamKey(to)
  const directoryName = typeof input?.directoryName === 'string' ? normalizeTeamName(input.directoryName) : ''
  const teamName = reserveTeamKey(directoryName) === newKey ? directoryName : to
  const matches = (name: string) => typeof name === 'string' && reserveTeamKey(name) === oldKey
  const rename = (name: string) => matches(name) ? teamName : name
  const renameLabel = (name: string) => matches(name) ? to : name
  const labels = parseVkTeamLabelMap(state.vkTeamLabelByPlayerId)
  const assignments = (state.assignmentByPlayerId ?? {}) as Record<string, string>
  const confirmed = Array.isArray(state.confirmedTeamNames) ? state.confirmedTeamNames : []
  const snapshot = state.standingsSnapshot as SavedStandingsSnapshot | null
  const names = [
    ...slots, ...Object.values(labels), ...Object.values(assignments), ...confirmed,
    ...(snapshot?.standingsRows ?? []).map(row => row.teamName),
  ]
  if (oldKey !== newKey && names.some(name => typeof name === 'string' && reserveTeamKey(name) === newKey)) {
    throw createError({ statusCode: 409, data: { message: 'Команда с таким названием уже есть.' } })
  }

  const renameValues = (map: Record<string, string>, replace: (name: string) => string) =>
    Object.fromEntries(Object.entries(map).map(([id, name]) => [id, replace(name)]))
  const renameKeys = <T>(map: Record<string, T>) =>
    Object.fromEntries(Object.entries(map).map(([name, value]) => [rename(name), value]))

  state.vkTeamSlots = slots.map(renameLabel)
  state.vkTeamLabelByPlayerId = renameValues(labels, renameLabel)
  state.vkReserves = readTournamentReserves(state.vkReserves).map(item => ({ ...item, team: renameLabel(item.team) }))
  const limits = parseVkTeamLimits(state.vkTeamLimits)
  const limit = limits[oldKey]
  Reflect.deleteProperty(limits, oldKey)
  Reflect.deleteProperty(limits, newKey)
  state.vkTeamLimits = typeof limit === 'number' ? { ...limits, [newKey]: limit } : limits
  bumpRosterRev(state)

  state.assignmentByPlayerId = renameValues(assignments, rename)
  state.confirmedTeamNames = confirmed.map(rename)
  state.teamColors = renameKeys((state.teamColors ?? {}) as Record<string, number>)
  if (!snapshot) return
  if (typeof state.liveHomeTeam === 'string') state.liveHomeTeam = rename(state.liveHomeTeam)
  if (typeof state.liveAwayTeam === 'string') state.liveAwayTeam = rename(state.liveAwayTeam)
  snapshot.currentHomeTeam = rename(snapshot.currentHomeTeam)
  snapshot.currentAwayTeam = rename(snapshot.currentAwayTeam)
  for (const row of snapshot.standingsRows ?? []) row.teamName = rename(row.teamName)
  for (const match of snapshot.playedMatchesList ?? []) {
    match.homeTeam = rename(match.homeTeam)
    match.awayTeam = rename(match.awayTeam)
  }
  snapshot.teamGamesCount = renameKeys(snapshot.teamGamesCount ?? {})
  snapshot.consecutiveGames = renameKeys(snapshot.consecutiveGames ?? {})
  for (const key of ['matchHistory', 'lastMatchIndex'] as const) {
    snapshot[key] = renameKeys(Object.fromEntries(
      Object.entries(snapshot[key] ?? {}).map(([name, opponents]) => [name, renameKeys(opponents)]),
    ))
  }
  snapshot.historyRev = standingsHistoryRev(snapshot) + 1
}
