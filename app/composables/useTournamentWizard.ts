// Мастер турнира: шаги, состав, сохранение в БД.
import type { Player, TeamStanding, MatchStatus } from '~/types/tournament'
import { readTournamentReserves } from '~/utils/tournamentReserves'
import { useTeamAssignment } from '~/composables/useTeamAssignment'
import type { TournamentStateSyncApi } from '~/composables/useTournamentState'
import { useSyncAssignmentFromVkTeamLabels } from '~/composables/useSyncAssignmentFromVkTeamLabels'
import { useSyncVkFromTournamentAssignment } from '~/composables/useSyncVkFromTournamentAssignment'
import { useTournamentServerRosterPullWatch, withRosterSentMark } from '~/composables/useTournamentServerRosterPullWatch'
import { dedupeTeamNamesPreservingOrder, normalizeTeamColorsMap, normalizeTeamName, resolveExistingTeamNameForLabel } from '~/utils/teamNames'
import { isTemporaryTeamName } from '~/utils/teamDisplayName'
import type { SavedStandingsSnapshot, SavedTournamentContext } from '~/composables/tournament-wizard/savedContextTypes'
import { applyEmptyTournamentContextLocal, applyLoadedContext } from '~/composables/tournament-wizard/applyServerContext'
import { useRosterRevForSave } from '~/composables/tournament-wizard/useRosterRevForSave'
import { useSelectedPlayersDelta } from '~/composables/tournament-wizard/useSelectedPlayersDelta'
import { findMatchingSlot, useVkTeamSlots } from '~/composables/tournament-wizard/useVkTeamSlots'
import { computeQueuedPlayerIds } from '~/utils/tournamentQueue'
import { pruneTeamFromStandingsSnapshot } from '~/composables/tournament-standings/pruneTeamFromStandingsSnapshot'
import { matchesPlayerSearch } from '~/composables/usePlayerDisplay'
import { emptyTournamentState } from '~/utils/emptyTournamentState'

export type { SavedStandingsSnapshot, SavedTournamentContext } from '~/composables/tournament-wizard/savedContextTypes'

export function useTournamentWizard(stateSync: TournamentStateSyncApi) {
  const step = ref<0 | 1 | 2>(0)
  const tournamentGeneration = ref(0)
  const tournamentName = ref('')
  const tournamentDate = ref('')
  const venueLabel = ref('')
  const formatLabel = ref('')

  const { data: players, refresh: refreshPlayers } = useFetch<Player[]>('/api/players', {
    default: () => [],
  })

  const { data: teamsFromApi, refresh: refreshTeams, status: teamsStatus } = useTeamDirectory()

  const existingTeamNames = computed(() =>
    dedupeTeamNamesPreservingOrder((teamsFromApi.value ?? []).map((t) => t.name)),
  )

  const vkTeamSlots = ref<string[]>([])
  const matchTeamNames = computed(() =>
    dedupeTeamNamesPreservingOrder([...existingTeamNames.value, ...vkTeamSlots.value.filter(isTemporaryTeamName)]),
  )
  const assignment = useTeamAssignment(matchTeamNames)

  const confirmedTeamsList = computed(() => Array.from(assignment.confirmedTeamNames.value))

  const selectedIds = ref<Set<number>>(new Set())
  const vkTeamLabelByPlayerId = ref<Record<number, string>>({})
  const vkTeamLimits = ref<Record<string, number>>({})
  const vkListLimit = ref<number | undefined>(undefined)
  const vkListTournament = ref(false)
  const vkReserves = computed(() => step.value === 0 ? readTournamentReserves(stateSync.serverState.value?.vkReserves) : [])

  // Игроки в очереди (по пер-командным лимитам или общему лимиту) — на сайте их прячем.
  const queuedPlayerIds = computed(() => computeQueuedPlayerIds({
    orderedIds: [...selectedIds.value],
    teamLabelByPlayerId: vkTeamLabelByPlayerId.value,
    teamSlots: vkTeamSlots.value,
    teamLimits: vkTeamLimits.value,
    listLimit: vkListLimit.value ?? (vkReserves.value.length ? stateSync.serverState.value?.vkListDefaultLimit : undefined),
    reserves: vkReserves.value,
  }))
  // Кто именно в очереди (для показа на сайте): с командой — покажем команду + игрока, без команды — только игрока.
  const queuedPlayers = computed<{ player: Player, team: string }[]>(() => {
    const ids = queuedPlayerIds.value
    if (ids.size === 0) return []
    const byId = new Map((players.value ?? []).map((p) => [p.id, p]))
    const hasTeams = vkTeamSlots.value.length > 0
    const out: { player: Player, team: string }[] = []
    for (const id of selectedIds.value) {
      if (!ids.has(id)) continue
      const p = byId.get(id)
      if (!p) continue
      const team = hasTeams ? (vkTeamLabelByPlayerId.value[id] || '').replace(/\s+/g, ' ').trim() : ''
      out.push({ player: p, team })
    }
    return out
  })

  const selectedPlayers = computed(() => {
    const list = players.value ?? []
    // Очередных не показываем: они остаются в selectedIds (синхрон с ботом), но скрыты на сайте.
    return list.filter((p) => selectedIds.value.has(p.id) && !queuedPlayerIds.value.has(p.id))
  })

  const availablePlayers = computed(() => {
    const list = players.value ?? []
    return list.filter((p) => !selectedIds.value.has(p.id))
  })

  const playerSearch = ref('')
  const filteredAvailablePlayers = computed(() => availablePlayers.value.filter(player => matchesPlayerSearch(player, playerSearch.value)))

  // Добавить / убрать игрока + учёт правок состава для сервера (см. useSelectedPlayersDelta).
  const { selectPlayer, removePlayer, rosterDelta } = useSelectedPlayersDelta({
    selectedIds, vkTeamLabelByPlayerId, removeFromTeam: (id) => assignment.removeFromTeam(id), serverState: stateSync.serverState,
  })

  async function persistNewTeamToDb(name: string) {
    if (!import.meta.client || isTemporaryTeamName(name)) return
    try {
      await $fetch('/api/teams', { method: 'POST' as const, body: { name } })
      await refreshTeams()
    } catch (e) {
      console.error('[teams] persist new team failed:', e)
    }
  }

  async function refreshTeamDirectory(previous: TeamStanding) {
    await refreshTeams()
    if (teamsStatus.value === 'success') assignment.syncDirectoryTeamName(previous.name, teamsFromApi.value.find(team => team.id === previous.id)?.name)
  }

  function onAddNewTeam() {
    const added = assignment.addNewTeam(assignment.newTeamName.value)
    assignment.newTeamName.value = ''
    if (added) {
      void persistNewTeamToDb(added)
    }
  }

  const standingsSnapshot = ref<SavedStandingsSnapshot | null>(null)

  const matchStatus = ref<MatchStatus>('upcoming')
  const liveHomeTeam = ref('')
  const liveAwayTeam = ref('')

  const stateRestored = ref(false)
  const lastAppliedRosterKey = ref('')

  /** Пока перезаливаем мастер из `serverState` — не пишем тот же снимок обратно в БД (PUT + лишний GET). */
  const suppressContextPersistFromReapply = ref(false)

  const { serverState, isLoading, cancelPendingSave, refresh } = stateSync
  // Сохранения с отметкой «какой состав отправили» — см. useTournamentServerRosterPullWatch.
  const rosterSaves = withRosterSentMark(stateSync)
  const { saveTournamentState, saveTournamentStateNow } = rosterSaves

  const paidPlayerIds = ref<Set<number>>(new Set())

  /**
   * Режим s tr (кнопки команд в чате) — не s prof. Эвристика `vkListTournament` может дать true из старых подписей
   * без флага; для блока «Команды в списке ВК» смотрим явный флаг в state и/или слоты.
   */
  const vkTrTournament = computed(() => {
    if (!vkListTournament.value) {
      return false
    }
    const ctx = serverState.value
    if (ctx?.vkListTournament === false) {
      return false
    }
    if (ctx?.vkListTournament === true) {
      return true
    }
    if (vkTeamSlots.value.length > 0) {
      return true
    }
    return false
  })

  const serverContextDeps = computed(() => ({
    lastAppliedRosterKey,
    step,
    tournamentName,
    tournamentDate,
    venueLabel,
    formatLabel,
    selectedIds,
    vkTeamLabelByPlayerId,
    vkTeamSlots,
    vkTeamLimits,
    vkListLimit,
    vkListTournament,
    paidPlayerIds,
    playerSearch,
    assignment: {
      assignment: assignment.assignment,
      confirmedTeamNames: assignment.confirmedTeamNames,
      teamColors: assignment.teamColors,
      newTeamNames: assignment.newTeamNames,
      newTeamName: assignment.newTeamName,
    },
    standingsSnapshot,
    matchStatus,
    liveHomeTeam,
    liveAwayTeam,
    existingTeamNames,
  }))

  function reapplyFromServer() {
    if (!stateRestored.value) return
    cancelPendingSave()
    suppressContextPersistFromReapply.value = true
    tournamentGeneration.value = serverState.value?.tournamentGeneration ?? 0
    applyLoadedContext(serverContextDeps.value, serverState.value ?? null, 'resync')
    setTimeout(() => {
      suppressContextPersistFromReapply.value = false
    }, 0)
  }

  watch(
    [serverState, isLoading],
    ([ctx, loading]) => {
      if (loading || stateRestored.value) return

      stateRestored.value = true

      tournamentGeneration.value = ctx?.tournamentGeneration ?? 0
      applyLoadedContext(serverContextDeps.value, ctx ?? null, 'initial')
    },
    { immediate: true },
  )

  const {
    serializeVkTeamLabelsForSave,
    addVkTeamSlot,
    removeVkTeamSlot,
    setVkTeamLimit,
    setVkListLimit,
    setPlayerVkTeam,
  } = useVkTeamSlots({
    selectedIds,
    vkTeamLabelByPlayerId,
    vkTeamSlots,
    vkTeamLimits,
    vkListLimit,
    stateRestored,
    cancelPendingSave,
    saveTournamentStateNow,
    getSavedContext: () => savedContext.value,
    lastAppliedRosterKey,
  })

  useSyncAssignmentFromVkTeamLabels({
    stateRestored,
    teamNames: matchTeamNames,
    selectedIds,
    selectedPlayers,
    vkListTournament,
    vkTeamLabelByPlayerId,
    assignment,
  })

  rosterSaves.setMark(useTournamentServerRosterPullWatch({
    stateRestored, isLoading, serverState, selectedIds,
    vkTeamLabelByPlayerId,
    vkTeamSlots,
    vkTeamLimits,
    vkListLimit,
    vkListTournament,
    assignmentByPlayerId: assignment.assignment,
    confirmedTeamNames: assignment.confirmedTeamNames,
    teamColors: assignment.teamColors,
    lastAppliedRosterKey,
  }).markRosterSent)

  // Версия состава для тела PUT — считается по отпечатку ростера этой вкладки.
  const rosterRevForSave = useRosterRevForSave({
    serverState,
    selectedIds,
    vkTeamLabelByPlayerId,
    vkTeamSlots,
    vkListTournament,
    assignment,
    lastAppliedRosterKey,
  })

  const savedContext = computed<SavedTournamentContext>(() => ({
    tournamentGeneration: tournamentGeneration.value,
    step: step.value,
    tournamentName: tournamentName.value,
    tournamentDate: tournamentDate.value,
    venueLabel: venueLabel.value,
    formatLabel: formatLabel.value,
    selectedIds: Array.from(selectedIds.value),
    __rosterDelta: rosterDelta(),
    vkTeamLabelByPlayerId: serializeVkTeamLabelsForSave(),
    vkTeamSlots: [...vkTeamSlots.value],
    vkTeamLimits: { ...vkTeamLimits.value },
    vkListLimit: vkListLimit.value,
    vkListTournament: vkListTournament.value,
    rosterRev: rosterRevForSave.value,
    assignmentByPlayerId: assignment.assignment.value,
    confirmedTeamNames: Array.from(assignment.confirmedTeamNames.value),
    teamColors: normalizeTeamColorsMap(assignment.teamColors.value),
    standingsSnapshot: standingsSnapshot.value,
    matchStatus: matchStatus.value,
    liveHomeTeam: liveHomeTeam.value,
    liveAwayTeam: liveAwayTeam.value,
  }))

  useSyncVkFromTournamentAssignment({
    stateRestored,
    step,
    selectedIds,
    vkListTournament,
    vkTeamSlots,
    vkTeamLabelByPlayerId,
    assignment: { getTeam: assignment.getTeam, assignment: assignment.assignment },
    savedContext,
    cancelPendingSave,
    saveTournamentStateNow,
    findMatchingSlot,
  })

  watch(
    savedContext,
    (val) => {
      if (!stateRestored.value) return
      if (suppressContextPersistFromReapply.value) return
      saveTournamentState(val)
    },
    { deep: true },
  )

  watch(() => serverState.value?.tournamentGeneration, generation => {
    if (generation !== undefined && generation !== tournamentGeneration.value) reapplyFromServer()
  })

  function saveStandingsSnapshot(snapshot: SavedStandingsSnapshot) {
    standingsSnapshot.value = snapshot
  }

  const playersById = computed(() => Object.fromEntries(players.value.map(player => [player.id, player])))

  /**
   * Удаление команды. Чистим и состав, и снапшот таблицы —
   * иначе строка команды и её матчи остаются в сохранённом снапшоте и снова видны в таблице.
   */
  function removeTeamEverywhere(teamName: string) {
    const next = pruneTeamFromStandingsSnapshot({
      snapshot: standingsSnapshot.value,
      teamName,
      playersById: playersById.value,
    })
    if (standingsSnapshot.value?.playedMatchesList?.length && !next?.playedMatchesList.length) return
    assignment.removeTeam(teamName)
    standingsSnapshot.value = next

    // Если команда играла текущий матч — этого матча больше нет.
    const normalized = normalizeTeamName(teamName)
    if (
      normalizeTeamName(liveHomeTeam.value) === normalized
      || normalizeTeamName(liveAwayTeam.value) === normalized
    ) {
      matchStatus.value = 'upcoming'
      liveHomeTeam.value = ''
      liveAwayTeam.value = ''
    }
  }

  function updateMatchStatus(status: MatchStatus, home: string, away: string) {
    matchStatus.value = status
    liveHomeTeam.value = home
    liveAwayTeam.value = away
  }

  function goToTeams() {
    if (!tournamentDate.value) {
      tournamentDate.value = new Date().toISOString().slice(0, 10)
    }
    // Готовые составы (игроки уже назначены в команды) сразу считаем участвующими.
    assignment.autoConfirmTeamsWithPlayers()
    step.value = 1
  }

  async function setPlayerPaid(playerId: number, paid: boolean) {
    cancelPendingSave()
    await $fetch('/api/tournament/player-paid', {
      method: 'POST',
      body: { playerId, paid },
    })
    await refresh()
    reapplyFromServer()
  }

  async function resetWizard() {
    // Сначала отменяем отложенный PUT — иначе через ~800мс в БД улетит старый снимок и перетрёт очистку.
    cancelPendingSave()
    await saveTournamentStateNow({ ...emptyTournamentState(tournamentGeneration.value), __fullReset: true })
    if (stateRestored.value) {
      reapplyFromServer()
    } else {
      applyEmptyTournamentContextLocal(serverContextDeps.value)
    }
  }

  async function saveCurrentTournamentStateNow() {
    await saveTournamentStateNow(savedContext.value)
  }

  async function renameVkTeamSlot(from: string, to: string) {
    const directoryName = resolveExistingTeamNameForLabel(to, existingTeamNames.value) ?? undefined
    await saveTournamentStateNow({ ...savedContext.value, __renameVkTeamSlot: { from, to, directoryName } })
    reapplyFromServer()
  }

  return {
    tournamentGeneration,
    step,
    tournamentName,
    tournamentDate,
    venueLabel,
    formatLabel,
    goToTeams,
    players,
    refreshPlayers,
    teamsFromApi,
    refreshTeamDirectory,
    assignment,
    confirmedTeamsList,
    selectedPlayers,
    availablePlayers,
    playerSearch,
    filteredAvailablePlayers,
    vkReserves,
    selectPlayer,
    removePlayer,
    vkTeamLabelByPlayerId,
    vkTeamSlots,
    vkTeamLimits,
    vkListLimit,
    queuedPlayers,
    vkListTournament,
    vkTrTournament,
    setPlayerVkTeam,
    addVkTeamSlot,
    renameVkTeamSlot,
    removeVkTeamSlot,
    setVkTeamLimit,
    setVkListLimit,
    paidPlayerIds,
    setPlayerPaid,
    onAddNewTeam,
    removeTeamEverywhere,
    standingsSnapshot,
    saveStandingsSnapshot,
    matchStatus,
    liveHomeTeam,
    liveAwayTeam,
    updateMatchStatus,
    resetWizard,
    saveCurrentTournamentStateNow,
    stateRestored,
    reapplyFromServer,
  }
}
