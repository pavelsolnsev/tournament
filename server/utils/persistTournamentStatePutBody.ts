import { createError } from 'h3'
import {
  filterPaidToSelected,
  mergeVkTeamLabelsForPut,
  parsePaidIds,
  parseSelectedIds,
  parseVkTeamLabelMap,
  parseVkTeamLabelMapForPutBody,
  parseVkTeamSlots,
  parseVkTeamLimits,
  parseVkListLimit,
  readTournamentStateRow,
} from './tournamentPaidPlayers'
import { mergeLiveCurrentMatchStatsIntoNextState } from './mergeLiveCurrentMatchStatsForPersist'
import { hasPlayedTournamentMatches, mergeStandingsHistoryIntoNextState } from './mergeStandingsHistoryForPersist'
import { verifyTournamentGeneration } from './tournamentGeneration'
import { mergeRosterIntoNextState } from './tournamentRosterRev'
import { pruneAssignmentToSelected } from './tournamentPlayerRemoval'
import { writeTournamentStateCas } from './tournamentStateCas'
import { readTournamentReserves } from '../../app/utils/tournamentReserves'
import { reserveFitsTeamSlots, throwUnresolvedReserves } from './tournamentReservePolicy'
import { renameVkTeamSlot } from './renameVkTeamSlot'

function tournamentMetaPresent(s: Record<string, unknown>): boolean {
  return (
    String(s.tournamentName ?? '').trim() !== '' ||
    String(s.tournamentDate ?? '').trim() !== '' ||
    String(s.venueLabel ?? '').trim() !== '' ||
    String(s.formatLabel ?? '').trim() !== ''
  )
}

/**
 * Сохраняет состояние турнира по тем же правилам, что PUT /api/tournament/state (тело body.state).
 * Используется мастером в браузере и, при полном сбросе, ботом (e! / clear-tournament).
 */
export async function persistTournamentStatePutBody(
  body: Record<string, unknown>,
  source: 'wizard' | 'server-reset' = 'wizard',
) {
  for (let attempt = 0; attempt < 8; attempt++) {
    const previous = await readTournamentStateRow()
    const current = previous?.json ?? {}
    if (source === 'wizard') verifyTournamentGeneration(current, body.tournamentGeneration)
    const next = mergeTournamentStatePutBody(structuredClone(body), current)
    next.tournamentGeneration = current.tournamentGeneration
    if (await writeTournamentStateCas(previous?.raw ?? null, next)) return
  }
  throw createError({ statusCode: 409, statusMessage: 'Concurrent update conflict on tournament state' })
}

function mergeTournamentStatePutBody(state: Record<string, unknown>, prevJson: Record<string, unknown>) {
  // __fullReset: только в теле PUT — явное разрешение полного сброса (сайт: emptyResetState; бот: clear-tournament).
  const withFlag = state as { __fullReset?: boolean }
  const fullResetAuthorized = withFlag.__fullReset === true
  delete withFlag.__fullReset
  if (fullResetAuthorized && hasPlayedTournamentMatches(prevJson.standingsSnapshot)) {
    throw createError({
      statusCode: 409,
      statusMessage: 'Tournament has played matches',
      data: { message: 'Есть сыгранные матчи. Чтобы сохранить протокол в архив, нажмите «Завершить турнир».' },
    })
  }

  // __vkTeamSlotsAuthoritative: сайт явно правил слоты команд в этом PUT (в т.ч. удалил последнюю).
  // Без флага пустой массив слотов считаем «клиент просто не знает слотов» и берём прошлые из БД.
  const slotsFlag = state as { __vkTeamSlotsAuthoritative?: boolean }
  const vkTeamSlotsAuthoritative = slotsFlag.__vkTeamSlotsAuthoritative === true
  delete slotsFlag.__vkTeamSlotsAuthoritative

  // vkMuted всегда false: и админ, и судья запускают матч — бот шлёт в ВК «Игра началась».
  state.vkMuted = false

  const preservedPaid = parsePaidIds(prevJson.paidPlayerIds)

  const stepRaw = (state as { step?: unknown }).step
  const stepIsInitial = stepRaw === undefined || stepRaw === null || Number(stepRaw) === 0
  const snapshotEmpty = (state as { standingsSnapshot?: unknown }).standingsSnapshot == null
  const reserves = readTournamentReserves(prevJson.vkReserves)
  if (reserves.length && (fullResetAuthorized || !stepIsInitial || state.matchStatus === 'live' || state.matchStatus === 'finished')) {
    throwUnresolvedReserves()
  }
  const looksLikeFullWipe =
    parseSelectedIds(state.selectedIds).length === 0
    && snapshotEmpty
    && stepIsInitial
    && !tournamentMetaPresent(state)

  const prevStepNum = Number(prevJson.step)
  const prevHadStructuredTournament =
    tournamentMetaPresent(prevJson) ||
    prevJson.standingsSnapshot != null ||
    (Number.isFinite(prevStepNum) && prevStepNum > 0)

  if (looksLikeFullWipe && prevHadStructuredTournament && !fullResetAuthorized) {
    throw createError({
      statusCode: 409,
      statusMessage:
        'Refusing full tournament clear: missing __fullReset (use «Очистить данные», «Завершить турнир», or bot e!)',
    })
  }

  // Состав меняет только тот, кто заявил новую версию ростера. Иначе (судья отмечает статистику,
  // вкладка отстала) берём состав из БД — дальше всё считается уже от актуального состава.
  if (!fullResetAuthorized) {
    mergeRosterIntoNextState(prevJson, state)
  } else {
    // Полный сброс: служебное поле с правками состава в БД не пишем.
    Reflect.deleteProperty(state, '__rosterDelta')
  }
  const newSelected = parseSelectedIds(state.selectedIds)
  // В составах команд — только участники турнира (вышедший через ВК не вернётся из отставшей вкладки).
  if (!fullResetAuthorized) pruneAssignmentToSelected(state)

  // Сброс настроек списка ВК (режим, слоты команд, лимиты) — только по явному __fullReset.
  // Раньше здесь была эвристика «нет игроков + step 0 + нет снимка». Она ложно срабатывала сразу
  // после создания списка в ВК, пока в него ещё никто не записался: обычный PUT (например, смена
  // лимита команды на сайте) стирал слоты и режим, и список в чате терял кнопки команд, становясь
  // обычным с одной кнопкой «Играть».
  const resetVkListConfig = fullResetAuthorized

  // Режим списка ВК (турнир с командами vs обычный с общим лимитом) — серверный, его задают
  // отдельные потоки: link-event (бот: s tr → true, s prof → false), clear-tournament / vk-unlink
  // и полный сброс. Рядовой PUT состояния НЕ должен менять уже установленный режим: иначе
  // устаревшая вкладка (создали турнир, не обновили список, добавили игрока) пришлёт свой
  // флаг и «разжалует» турнир в обычный список (или наоборот). Клиентский флаг — лишь зеркало
  // сервера, поэтому prevFlag авторитетнее; клиент/эвристика нужны только когда режим ещё не задан.
  const clientVkListFlag = (state as { vkListTournament?: unknown }).vkListTournament
  const prevFlag = prevJson.vkListTournament
  let vkListTournament: boolean
  if (resetVkListConfig) {
    vkListTournament = false
  } else if (typeof prevFlag === 'boolean') {
    vkListTournament = prevFlag
  } else if (typeof clientVkListFlag === 'boolean') {
    vkListTournament = clientVkListFlag
  } else {
    const prevSlotsHint = parseVkTeamSlots(prevJson.vkTeamSlots)
    if (prevSlotsHint.length > 0) {
      vkListTournament = true
    } else {
      const prevLab = parseVkTeamLabelMap(prevJson.vkTeamLabelByPlayerId)
      vkListTournament = Object.keys(prevLab).length > 0
    }
  }
  ;(state as { vkListTournament: boolean }).vkListTournament = vkListTournament

  state.paidPlayerIds = filterPaidToSelected(preservedPaid, newSelected)

  if (!vkListTournament) {
    ;(state as { vkTeamLabelByPlayerId: Record<string, string> }).vkTeamLabelByPlayerId = {}
    ;(state as { vkTeamSlots: string[] }).vkTeamSlots = []
    ;(state as { vkTeamLimits: Record<string, number> }).vkTeamLimits = {}
  } else {
    const prevVk = parseVkTeamLabelMap(prevJson.vkTeamLabelByPlayerId)
    const clientVk = parseVkTeamLabelMapForPutBody(
      (state as { vkTeamLabelByPlayerId?: unknown }).vkTeamLabelByPlayerId,
    )
    ;(state as { vkTeamLabelByPlayerId: Record<string, string> }).vkTeamLabelByPlayerId = mergeVkTeamLabelsForPut(
      prevVk,
      clientVk,
      newSelected,
    )
    const clientSlots = parseVkTeamSlots((state as { vkTeamSlots?: unknown }).vkTeamSlots)
    const prevSlots = parseVkTeamSlots(prevJson.vkTeamSlots)
    if (clientSlots.length > 0) {
      ;(state as { vkTeamSlots: string[] }).vkTeamSlots = clientSlots
    } else if (resetVkListConfig || vkTeamSlotsAuthoritative) {
      ;(state as { vkTeamSlots: string[] }).vkTeamSlots = []
    } else {
      ;(state as { vkTeamSlots: string[] }).vkTeamSlots = prevSlots
    }
    // Лимиты команд: клиент задаёт значения по ключу, но не теряем заданные в чате (tl) — мерджим prev←client.
    if (resetVkListConfig) {
      ;(state as { vkTeamLimits: Record<string, number> }).vkTeamLimits = {}
    } else {
      const prevLimits = parseVkTeamLimits(prevJson.vkTeamLimits)
      const clientLimits = parseVkTeamLimits((state as { vkTeamLimits?: unknown }).vkTeamLimits)
      ;(state as { vkTeamLimits: Record<string, number> }).vkTeamLimits = { ...prevLimits, ...clientLimits }
    }
  }

  // Общий лимит списка — авторитетно с сайта (число задаёт лимит, пусто снимает); не зависит от режима команд.
  ;(state as { vkListLimit?: number }).vkListLimit = resetVkListConfig
    ? undefined
    : parseVkListLimit((state as { vkListLimit?: unknown }).vkListLimit)

  // Два устройства в live: отставшее не откатывает историю матчей и не теряет отметки.
  if (!fullResetAuthorized) {
    mergeStandingsHistoryIntoNextState(prevJson, state)
    mergeLiveCurrentMatchStatsIntoNextState(prevJson, state)
  }

  state.vkReserves = reserves
  if (state.__renameVkTeamSlot !== undefined) {
    renameVkTeamSlot(state, state.__renameVkTeamSlot)
    delete state.__renameVkTeamSlot
  }
  const slots = parseVkTeamSlots(state.vkTeamSlots)
  if (readTournamentReserves(state.vkReserves).some(reserve => !reserveFitsTeamSlots(reserve, slots))) throwUnresolvedReserves()
  state.vkReserveOrderRev = fullResetAuthorized ? undefined : prevJson.vkReserveOrderRev
  state.vkListDefaultLimit = fullResetAuthorized ? undefined : parseVkListLimit(prevJson.vkListDefaultLimit)
  return state
}
