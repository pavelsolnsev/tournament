<template>
  <div :class="isAdmin && !showViewerPreview ? 'h-full' : 'flex flex-1 flex-col'">
    <!-- Режим берём из SSR cookie через useAdminAuth, чтобы не зависать на клиентском прелоудере. -->
      <!-- Ошибка API списка игроков — отдельно от падения Vue: зритель и админ видят кнопку «Повторить». -->
      <div
        v-if="playersFetchError"
        class="mx-auto mb-4 flex w-full max-w-4xl flex-col gap-2 rounded-xl border border-amber-300/80 bg-amber-50 px-4 py-3 text-sm text-amber-950 dark:border-amber-700/60 dark:bg-amber-950/40 dark:text-amber-50 sm:px-6"
        role="alert"
      >
        <span>Не удалось загрузить данные.</span>
        <button
          type="button"
          class="self-start rounded-lg border border-amber-400/90 bg-white/80 px-3 py-1.5 text-sm font-medium text-amber-950 transition-colors hover:bg-amber-100/90 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/50 dark:border-amber-600 dark:bg-amber-900/50 dark:text-amber-50 dark:hover:bg-amber-900/80"
          @click="() => void refreshPlayers()"
        >
          Повторить
        </button>
      </div>
      <!-- Режим администратора -->
      <template v-if="isAdmin && !showViewerPreview">
        <!-- min-h-full растягивает до высоты #scroll-root (= весь экран). -->
        <div class="flex min-h-full flex-col">
          <main class="mx-auto flex w-full min-w-0 max-w-4xl flex-1 flex-col px-4 sm:px-6">
            <!-- До onMounted держим тот же узел, что на SSR: иначе pending useFetch на сервере и payload на клиенте дают разный v-if и ломают гидрацию. -->
            <div v-if="!adminClientShellReady || !wizard.stateRestored.value" class="flex flex-1 items-center justify-center gap-3 text-sm text-slate-600 dark:text-slate-400">
              <div
                class="app-loader-ring h-9 w-9 shrink-0 rounded-full border-2 border-slate-300 border-t-emerald-500 dark:border-slate-700 dark:border-t-emerald-400"
                aria-hidden="true"
              />
              <span>Загрузка…</span>
            </div>

            <section v-else class="flex w-full min-w-0 flex-col gap-6 py-5 sm:py-8">
              <!-- Все три крошки всегда: можно вернуться на «Игроки» с «Таблицы» и сразу увидеть «Таблица» на шаге «Команды». -->
              <nav v-if="!isLimitedAdmin" aria-label="Шаги мастера">
                <ol class="flex min-w-0 flex-wrap items-center gap-1">
                  <li
                    v-for="(crumb, idx) in breadcrumbs"
                    :key="crumb.step"
                    class="flex items-center gap-1"
                  >
                    <span
                      v-if="idx > 0"
                      class="select-none text-slate-400 dark:text-slate-700"
                      aria-hidden="true"
                    >/</span>

                    <button
                      v-if="crumb.step !== wizard.step.value"
                      type="button"
                      class="inline-flex items-center rounded-lg px-2 py-1 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50"
                      :class="isBreadcrumbStepEnabled(crumb.step)
                        ? 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/50 hover:text-slate-700 dark:hover:text-slate-200'
                        : 'cursor-not-allowed text-slate-400 opacity-60 dark:text-slate-600'"
                      :disabled="!isBreadcrumbStepEnabled(crumb.step)"
                      :title="breadcrumbDisabledTitle(crumb.step)"
                      @click="navigateBreadcrumb(crumb.step)"
                    >
                      {{ crumb.label }}
                    </button>

                    <span
                      v-else
                      class="inline-flex items-center rounded-lg px-2 py-1 text-sm font-semibold text-slate-800 dark:text-slate-100"
                      aria-current="step"
                    >
                      {{ crumb.label }}
                    </span>
                  </li>
                </ol>
              </nav>

              <template v-if="!isLimitedAdmin && isSetupStep">
                <div class="flex flex-wrap items-center justify-between gap-3">
                  <h1 class="text-2xl font-bold text-slate-800 dark:text-slate-50 sm:text-3xl">
                    {{ wizard.step.value === 0 ? 'Выберите игроков' : 'Команды' }}
                  </h1>
                  <div class="flex flex-wrap items-center gap-2">
                    <AtomsPrimaryButton variant="muted" size="md" class="gap-1.5 !rounded-lg !px-2 !text-sm sm:gap-2 sm:!px-3" @click="setHomeMode(true)">
                      <svg class="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <path d="m3 10 9-7 9 7M5 9v12h14V9M9 21v-7h6v7" />
                      </svg>
                      Главная
                    </AtomsPrimaryButton>
                    <NuxtLink
                      to="/tournaments"
                      class="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-lg border border-slate-300/80 bg-white px-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/40 dark:border-slate-600 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:bg-slate-700 sm:gap-2 sm:px-3"
                    >
                      <svg class="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
                        <path d="M3 7h18M3 12h18M3 17h18" />
                      </svg>
                      Архив турниров
                    </NuxtLink>
                  </div>
                </div>

                <OrganismsTournamentStepVkListStartPanel
                  v-if="wizard.step.value === 0"
                  :clear-tournament-busy="clearTournamentBusy"
                  :clear-tournament-error="vkCancelTournamentError"
                  :list-mode-busy="vkListModeBusy"
                  @list-mode-event-change="vkListModeEventId = $event"
                  @cancel-tournament="handleVkCancelTournament"
                  @match-created="(m) => { wizard.tournamentDate.value = m.dateIso; wizard.venueLabel.value = m.venueLabel; wizard.formatLabel.value = m.formatLabel }"
                />

                <OrganismsTournamentStepTeams
                  v-if="wizard.step.value === 1"
                  :selected-players="wizard.selectedPlayers.value"
                  :team-options="wizard.assignment.teamOptions"
                  :get-team="wizard.assignment.getTeam"
                  :get-team-color="wizard.assignment.getTeamColor"
                  :new-team-name="wizard.assignment.newTeamName"
                  :confirmed-team-names="wizard.assignment.confirmedTeamNames"
                  :confirmed-teams-count="wizard.confirmedTeamsList.value.length"
                  :directory-teams="wizard.teamsFromApi.value"
                  :auto-distributed-names="wizard.assignment.autoDistributedNames"
                  @update:new-team-name="(v) => { wizard.assignment.newTeamName.value = v }"
                  @set-team="wizard.assignment.setTeam"
                  @set-team-color="wizard.assignment.setTeamColor"
                  @add-new-team="wizard.onAddNewTeam"
                  @remove-from-team="wizard.assignment.removeFromTeam"
                  @confirm-team="wizard.assignment.confirmTeam"
                  @unconfirm-team="wizard.assignment.unconfirmTeam"
                  @remove-team="wizard.removeTeamEverywhere"
                  @directory-changed="wizard.refreshTeamDirectory"
                  @back-to-players="wizard.step.value = 0"
                  @go-to-standings="goToStandings"
                  @auto-distribute="(count) => wizard.assignment.autoDistribute(wizard.selectedPlayers.value, count)"
                  @remove-player="wizard.removePlayer"
                >
                  <template #player-library>
                    <OrganismsTournamentStepPlayersLibraryPanel
                      :players="wizard.players.value ?? []"
                      :available-players="wizard.availablePlayers.value"
                      :filtered-available-players="wizard.filteredAvailablePlayers.value"
                      :player-search="wizard.playerSearch.value"
                      @select-player="wizard.selectPlayer"
                      @update:player-search="(v) => { wizard.playerSearch.value = v }"
                      @refresh-players="wizard.refreshPlayers()"
                    />
                  </template>
                </OrganismsTournamentStepTeams>

                <OrganismsTournamentStepPlayers
                  v-else
                  :players="wizard.players.value ?? []"
                  :selected-players="wizard.selectedPlayers.value"
                  :available-players="wizard.availablePlayers.value"
                  :filtered-available-players="wizard.filteredAvailablePlayers.value"
                  :player-search="wizard.playerSearch.value"
                  :venue-label="wizard.venueLabel.value"
                  :format-label="wizard.formatLabel.value"
                  :tournament-date="wizard.tournamentDate.value"
                  @select-player="wizard.selectPlayer"
                  @remove-player="wizard.removePlayer"
                  @update:player-search="(v) => { wizard.playerSearch.value = v }"
                  @update:venue-label="(v) => { wizard.venueLabel.value = v }"
                  @update:format-label="(v) => { wizard.formatLabel.value = v }"
                  @update:tournament-date="(v) => { wizard.tournamentDate.value = v }"
                  @refresh-players="wizard.refreshPlayers()"
                  @go-to-teams="wizard.goToTeams()"
                  @go-to-standings="navigateBreadcrumb(2)"
                  :tournament-sync-busy="tournamentSyncBusy"
                  @sync-tournament-from-server="onTournamentSyncFromRosterPanel"
                  :paid-player-ids="paidPlayerIdsView"
                  :vk-list-tournament="wizard.vkListTournament.value"
                  :vk-tr-tournament="wizard.vkTrTournament.value"
                  :vk-team-label-by-player-id="wizard.vkTeamLabelByPlayerId.value"
                  :vk-team-slots="wizard.vkTeamSlots.value"
                  :vk-team-limits="wizard.vkTeamLimits.value"
                  :vk-list-limit="wizard.vkListLimit.value"
                  :reserves="wizard.vkReserves.value"
                  :update-reserve="updateReserve"
                  :rename-vk-team-slot="renameVkTeamSlot"
                  :queued-players="wizard.queuedPlayers.value"
                  @set-player-vk-team="(id, t) => wizard.setPlayerVkTeam(id, t)"
                  @add-vk-team-slot="(n) => wizard.addVkTeamSlot(n)"
                  @remove-vk-team-slot="(v, l) => wizard.removeVkTeamSlot(l)"
                  @set-vk-team-limit="(name, limit) => wizard.setVkTeamLimit(name, limit)"
                  @set-vk-list-limit="(limit) => wizard.setVkListLimit(limit)"
                  @toggle-player-paid="onTogglePlayerPaid"
                >
                  <template #reserves>
                    <TournamentReserves
                      :reserves="wizard.vkReserves.value"
                      :team-slots="wizard.vkTeamSlots.value"
                      :update-reserve="updateReserve"
                    />
                  </template>
                  <template #list-mode>
                    <TournamentListModeControl
                      v-if="vkListModeEventId && wizard.matchStatus.value === 'upcoming'"
                      :key="vkListModeEventId"
                      :team-mode="wizard.vkListTournament.value"
                      :busy="vkListModeBusy"
                      :disabled="vkListModeBusy || clearTournamentBusy || tournamentSyncBusy"
                      :change-mode="updateVkListMode"
                    />
                  </template>
                </OrganismsTournamentStepPlayers>
              </template>

              <OrganismsTournamentStepStandings
                v-if="isLimitedAdmin || wizard.step.value === 2"
                :key="wizard.tournamentGeneration.value"
                :tournament-generation="wizard.tournamentGeneration.value"
                :tournament-name="wizard.tournamentName.value"
                :tournament-date="wizard.tournamentDate.value"
                :venue-label="wizard.venueLabel.value"
                :format-label="wizard.formatLabel.value"
                :teams="wizard.confirmedTeamsList.value"
                :team-colors="wizard.assignment.teamColors.value"
                :players="wizard.players.value ?? []"
                :assignment-by-player-id="wizard.assignment.assignment.value"
                :initial-snapshot="wizard.standingsSnapshot.value"
                :remote-snapshot="viewerState?.standingsSnapshot ?? null"
                :remote-match-status="viewerState?.matchStatus ?? null"
                :remote-live-home-team="viewerState?.liveHomeTeam ?? null"
                :remote-live-away-team="viewerState?.liveAwayTeam ?? null"
                @update:snapshot="wizard.saveStandingsSnapshot"
                @update:match-status="wizard.updateMatchStatus"
                @remove-player="wizard.removePlayer"
                @tournament-finished="handleTournamentFinished"
                :fetch-remote-standings-snapshot="fetchRemoteStandingsSnapshotForMerge"
                :save-now="wizard.saveCurrentTournamentStateNow"
                :is-match-finished="isMatchFinished"
                :on-go-to-results="() => { showViewerPreview = true }"
              />

              <div
                v-if="wizard.step.value === 0 && adminRole === 'full'"
                ref="clearTournamentBottomAnchor"
                class="flex flex-col gap-2 dark:border-slate-700 sm:items-end"
              >
                <button
                  v-if="!showClearTournamentConfirm || !canClearTournament"
                  :disabled="!canClearTournament || clearTournamentBusy"
                  type="button"
                  class="self-end inline-flex items-center gap-2 rounded-xl border border-red-300/70 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 transition-colors hover:bg-red-100 dark:border-red-800/60 dark:bg-red-950/30 dark:text-red-300 dark:hover:bg-red-950/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400/50 sm:px-4 sm:text-sm disabled:cursor-not-allowed disabled:opacity-50"
                  @click="showClearTournamentConfirm = true"
                >
                  Очистить данные
                </button>
                <MoleculesDangerConfirmInline
                  v-else
                  :open="true"
                  :seconds-left="clearTournamentSeconds"
                  :busy="clearTournamentBusy"
                  title="Сбросить турнир? Игроки в турнире, команды, таблица и статус матча обнулятся. Список игроков в базе не трогаем."
                  :subtitle="clearTournamentError || undefined"
                  cancel-text="Отмена"
                  confirm-text="Очистить всё"
                  busy-text="Очищаем…"
                  aria-label="Подтверждение полного сброса турнира"
                  @cancel="cancelClearTournament"
                  @confirm="confirmClearTournament"
                />
                <p v-if="!canClearTournament" class="text-right text-xs text-slate-600 dark:text-slate-300">
                  Сыгранные матчи сохраняются через «Завершить турнир».
                </p>
              </div>
            </section>
          </main>
        <!-- Модальное окно пожеланий — доступно и администратору. -->
        </div>
      </template>

    <!-- Режим зрителя (и превью итогов для администратора) -->
    <OrganismsViewerTournamentViewer
      v-else
      :state="viewerState"
      :players="allPlayers"
      @refresh-players="refreshViewerPlayers"
    >
      <template v-if="isAdmin && showViewerPreview" #actions>
        <button
          type="button"
          class="group inline-flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-xl border border-brand-200 bg-white/95 px-2.5 text-xs font-semibold text-brand-800 shadow-sm transition-colors hover:border-brand-300 hover:bg-brand-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 dark:border-brand-800 dark:bg-slate-900/95 dark:text-brand-200 dark:hover:bg-brand-950 sm:px-3 sm:text-sm"
          @click="setHomeMode(false)"
        >
          <span class="grid size-6 shrink-0 place-items-center rounded-md bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-300">
            <svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true">
              <path d="M4 7h5m5 0h6M4 17h9m5 0h2" />
              <circle cx="11.5" cy="7" r="2.5" />
              <circle cx="15.5" cy="17" r="2.5" />
            </svg>
          </span>
          Управление
          <svg class="hidden size-4 text-brand-600 transition-colors group-hover:text-brand-800 dark:text-brand-400 dark:group-hover:text-brand-200 sm:block" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M6 12h12m-5-5 5 5-5 5" />
          </svg>
        </button>
      </template>
    </OrganismsViewerTournamentViewer>

</div>
</template>

<script setup lang="ts">
import type { Player } from '~/types/tournament'
import { resolveReservesMessage, type ReserveAction } from '~/utils/tournamentReserves'
import TournamentListModeControl from '~/components/organisms/tournament/TournamentListModeControl.vue'
import TournamentReserves from '~/components/organisms/tournament/TournamentReserves.vue'
import { computed, inject, ref, watch, watchEffect } from 'vue'
import { useAdminAuth } from '~/composables/useAdminAuth'
import { useConfirmCountdown } from '~/composables/useConfirmCountdown'
import { useTournamentWizard } from '~/composables/useTournamentWizard'
import { useTournamentWizardBreadcrumbs } from '~/composables/useTournamentWizardBreadcrumbs'
import type { VkListModeChange } from '~/composables/useTournamentVkListStart'
import { useAdminTournamentPlayerPaidSync } from '~/composables/useAdminTournamentPlayerPaidSync'
import { useIndexPageSeo } from '~/composables/useIndexPageSeo'
import { TOURNAMENT_STATE_NUXT_KEY, tournamentStateKey } from '~/composables/useTournamentState'
import { isTournamentVisuallyCleared } from '~/utils/tournamentClearVerify'

definePageMeta({ layout: 'landing' })

useIndexPageSeo()

const { isAdmin, adminRole, restoreSession } = useAdminAuth()

// Simple10: Ограниченный админ (limited) должен видеть только раздел «Таблица».
const isLimitedAdmin = computed(() => adminRole.value === 'limited')

// Канал между вкладками админки: после «Завершить турнир» / «Очистить данные» остальные вкладки подтягивают state из БД.
const ADMIN_TOURNAMENT_BC = 'football-tournament-admin-sync'
let adminTournamentBc: BroadcastChannel | null = null

// Флаг: клиент прошёл mount — до этого админский main совпадает с SSR (спиннер), чтобы не было hydration mismatch.
const adminClientShellReady = ref(false)

// После гидрации мягко подтверждаем сессию из cookie — это убирает редкие рассинхроны между SSR и клиентом.
onMounted(() => {
  adminClientShellReady.value = true
  restoreSession()
})

const clearTournamentBottomAnchor = useTemplateRef<HTMLDivElement>('clearTournamentBottomAnchor')

const tournamentState = inject(tournamentStateKey)!

// Перед «Завершить матч» / «Следующий матч» подмешиваем отметки из БД с других устройств.
async function fetchRemoteStandingsSnapshotForMerge() {
  await tournamentState.refresh()
  return tournamentState.serverState.value?.standingsSnapshot ?? null
}

const wizard = useTournamentWizard(tournamentState)
const canClearTournament = computed(() => adminRole.value === 'full' &&
  !wizard.standingsSnapshot.value?.playedMatchesList?.length &&
  !tournamentState.serverState.value?.standingsSnapshot?.playedMatchesList?.length,
)
const isSetupStep = computed(() => wizard.step.value === 0 || wizard.step.value === 1)
const showAdminSiteSections = useAdminSiteSections()
watchEffect(() => {
  showAdminSiteSections.value = adminClientShellReady.value && wizard.stateRestored.value && isSetupStep.value
})

async function renameVkTeamSlot(from: string, to: string) {
  await wizard.renameVkTeamSlot(from, to)
  broadcastAdminTournamentStateChanged()
}

const vkListModeEventId = ref<string | null>(null)
const vkListModeBusy = ref(false)

async function updateVkListMode(change: VkListModeChange) {
  const gameEventId = vkListModeEventId.value
  if (!gameEventId || vkListModeBusy.value || clearTournamentBusy.value || tournamentSyncBusy.value) return
  vkListModeBusy.value = true
  try {
    await wizard.saveCurrentTournamentStateNow()
    await $fetch('/api/tournament/vk-list-mode', { method: 'POST', body: { ...change, gameEventId } })
    await syncWizardFromServerAfterExternalChange()
    broadcastAdminTournamentStateChanged()
  } finally {
    vkListModeBusy.value = false
  }
}

let reserveUpdateBusy = false
async function updateReserve(action: ReserveAction) {
  if (reserveUpdateBusy) throw new Error('Reserve update in progress')
  reserveUpdateBusy = true
  try {
    tournamentState.cancelPendingSave()
    await wizard.saveCurrentTournamentStateNow()
    await $fetch('/api/tournament/reserves', { method: 'POST', body: action })
    await syncWizardFromServerAfterExternalChange()
    broadcastAdminTournamentStateChanged()
  } finally {
    reserveUpdateBusy = false
  }
}

/** Пустой мастер: без таймерных GET /api/tournament/state; после появления состава или vkListTournament — поллинг включается. */
const rosterSyncRelevant = computed(
  () => wizard.vkListTournament.value === true || wizard.selectedPlayers.value.length > 0 || wizard.vkReserves.value.length > 0,
)

const viewerState = computed(() => tournamentState.serverState.value)
const { showViewerPreview, setHomeMode } = useTournamentViewerPreview()
const isMatchFinished = computed(() => viewerState.value?.matchStatus === 'finished')

// Один refetch на возврате на вкладку: и зритель, и админ; для админа — ещё reapply (как в syncWizardFromServerAfterExternalChange).
function onTabVisibilitySync() {
  if (document.visibilityState !== 'visible') return
  if (!isAdmin.value || showViewerPreview.value) refreshViewerPlayers()
  tournamentState.cancelPendingSave()
  void (async () => {
    await tournamentState.resyncAfterTabBecameVisible()
    if (isAdmin.value) {
      await nextTick()
      wizard.reapplyFromServer()
    }
  })()
}

// Обновляем кэш Nuxt и перезаливаем refs мастера из serverState — без этого вторая вкладка остаёт со старым UI.
async function syncWizardFromServerAfterExternalChange() {
  if (!isAdmin.value) return
  // Иначе отложенный PUT этой вкладки может перезаписать то, что только что сделала другая.
  tournamentState.cancelPendingSave()
  await tournamentState.refresh()
  await nextTick()
  wizard.reapplyFromServer()
}

const tournamentSyncBusy = ref(false)

async function onTournamentSyncFromRosterPanel() {
  if (!isAdmin.value || tournamentSyncBusy.value) return
  tournamentSyncBusy.value = true
  try {
    await syncWizardFromServerAfterExternalChange()
  } finally {
    tournamentSyncBusy.value = false
  }
}

// Сообщаем всем вкладкам админки: в БД уже новое состояние турнира, перечитайте.
function broadcastAdminTournamentStateChanged() {
  if (!import.meta.client || !isAdmin.value) return
  try {
    adminTournamentBc?.postMessage({ type: 'tournament-state-sync', ts: Date.now() })
  } catch {
    /* BroadcastChannel может быть недоступен — тогда остаётся sync по visibility */
  }
}

const { paidPlayerIdsView, onTogglePlayerPaid } = useAdminTournamentPlayerPaidSync({
  wizard: {
    paidPlayerIds: wizard.paidPlayerIds,
    setPlayerPaid: wizard.setPlayerPaid,
    step: wizard.step,
    rosterSyncRelevant,
  },
  isAdmin,
  isLimitedAdmin,
  syncWizardFromServerAfterExternalChange,
  broadcastAdminTournamentStateChanged,
})

let adminRosterPoll: ReturnType<typeof setInterval> | null = null

onMounted(() => {
  if (!import.meta.client) return
  document.addEventListener('visibilitychange', onTabVisibilitySync)
  const match = document.cookie.match(/(?:^|; )admin_session=([^;]*)/)
  const cookieValue = match ? decodeURIComponent(match[1] ?? '') : ''
  // Simple10: В cookie admin_session теперь роль: full или limited.
  if (cookieValue !== 'full' && cookieValue !== 'limited') return
  if (typeof BroadcastChannel !== 'undefined') {
    adminTournamentBc = new BroadcastChannel(ADMIN_TOURNAMENT_BC)
    adminTournamentBc.onmessage = () => {
      void syncWizardFromServerAfterExternalChange()
    }
  }
})

// Шаг «Игроки»: периодически тянем state только при rosterSyncRelevant; в пустом мастере — только sync по вкладке / BroadcastChannel / после сохранений.
const ADMIN_ROSTER_POLL_MS = 12_000

watch(
  [isAdmin, isLimitedAdmin, () => wizard.step.value, rosterSyncRelevant],
  () => {
    if (adminRosterPoll) {
      clearInterval(adminRosterPoll)
      adminRosterPoll = null
    }
    if (!import.meta.client) return
    if (!isAdmin.value || isLimitedAdmin.value) return
    if (wizard.step.value !== 0) return
    if (!rosterSyncRelevant.value) return
    adminRosterPoll = setInterval(() => {
      void tournamentState.refresh()
    }, ADMIN_ROSTER_POLL_MS)
  },
  { immediate: true },
)


// Панель «Очистить данные» — обратный отсчёт как у очистки пожеланий.
const showClearTournamentConfirm = ref(false)
const clearTournamentBusy = ref(false)
const clearTournamentError = ref<string | null>(null)
const { secondsLeft: clearTournamentSeconds, start: startClearTournamentCountdown, stop: stopClearTournamentCountdown } = useConfirmCountdown()

watch(showClearTournamentConfirm, (open) => {
  if (open) {
    clearTournamentError.value = null
    startClearTournamentCountdown()
  }
  else {
    stopClearTournamentCountdown()
  }
})


watch(
  showClearTournamentConfirm,
  (open) => {
    if (!open || wizard.step.value !== 0) return
    void nextTick(() => {
      clearTournamentBottomAnchor.value?.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' })
    })
  },
  { flush: 'post' },
)

onUnmounted(() => {
  tournamentState.cancelPendingSave()
  showAdminSiteSections.value = false
  if (adminRosterPoll) {
    clearInterval(adminRosterPoll)
    adminRosterPoll = null
  }
  document.removeEventListener('visibilitychange', onTabVisibilitySync)
  adminTournamentBc?.close()
  adminTournamentBc = null
})

function cancelClearTournament() {
  showClearTournamentConfirm.value = false
}

watch(wizard.step, step => {
  if (step !== 0) cancelClearTournament()
})

const vkCancelTournamentError = ref('')
async function handleVkCancelTournament() {
  if (!canClearTournament.value) {
    if (adminRole.value === 'full') {
      vkCancelTournamentError.value = 'Есть сыгранные матчи. Сохраните протокол через «Завершить турнир».'
    }
    return
  }
  if (wizard.vkReserves.value.length) {
    vkCancelTournamentError.value = resolveReservesMessage
    return
  }
  clearTournamentBusy.value = true
  vkCancelTournamentError.value = ''
  try {
    tournamentState.cancelPendingSave()
    await $fetch('/api/tournament/vk-unlink-and-reset', {
      method: 'POST',
      credentials: 'include',
    })
    await refreshNuxtData(TOURNAMENT_STATE_NUXT_KEY)
    await tournamentState.refresh()
    await nextTick()
    wizard.reapplyFromServer()
    broadcastAdminTournamentStateChanged()
    if (import.meta.client) {
      window.dispatchEvent(new CustomEvent('football-vk-status-schedule-followup'))
    }
  } catch (e) {
    if (import.meta.dev) console.error('[vk-unlink-and-reset]', e)
    vkCancelTournamentError.value =
      (e as { data?: { data?: { message?: string } } })?.data?.data?.message
      ?? (e as { data?: { statusMessage?: string }; statusMessage?: string })?.data?.statusMessage
      ?? (e as { statusMessage?: string })?.statusMessage
      ?? 'Не удалось отменить матч. Попробуйте ещё раз.'
  } finally {
    clearTournamentBusy.value = false
  }
}

async function confirmClearTournament() {
  if (!canClearTournament.value || wizard.step.value !== 0 || clearTournamentBusy.value) return
  if (wizard.vkReserves.value.length) {
    clearTournamentError.value = resolveReservesMessage
    return
  }
  clearTournamentBusy.value = true
  clearTournamentError.value = null
  const maxAttempts = 5
  let lastError: unknown
  try {
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        tournamentState.cancelPendingSave()
        await wizard.resetWizard()
        await refreshNuxtData(TOURNAMENT_STATE_NUXT_KEY)
        await tournamentState.refresh()
        await nextTick()
        if (!isTournamentVisuallyCleared(tournamentState.serverState.value)) {
          throw new Error('clear-verify: server state not empty after reset')
        }
        broadcastAdminTournamentStateChanged()
        showClearTournamentConfirm.value = false
        lastError = undefined
        break
      } catch (e) {
        lastError = e
        if (import.meta.dev) console.error(`[clear-tournament] attempt ${attempt}/${maxAttempts}:`, e)
        if (attempt < maxAttempts) await new Promise((r) => setTimeout(r, 180 * attempt))
      }
    }
    if (lastError != null) {
      clearTournamentError.value = 'Не удалось очистить данные. Попробуйте ещё раз.'
    }
  } finally {
    clearTournamentBusy.value = false
  }
}

const { data: allPlayers, error: playersFetchError, refresh: refreshPlayers } = useFetch<Player[]>('/api/players', {
  default: () => [],
})

function refreshViewerPlayers() {
  void refreshPlayers({ dedupe: 'defer' })
}

async function goToStandings() {
  wizard.step.value = 2
  // Принудительно инвалидируем кэш state — следующий опрос зрителя вернёт свежие данные.
  await refreshNuxtData(TOURNAMENT_STATE_NUXT_KEY)
}

const { breadcrumbs, isBreadcrumbStepEnabled, breadcrumbDisabledTitle, navigateBreadcrumb } =
  useTournamentWizardBreadcrumbs(wizard, goToStandings)

async function handleTournamentFinished() {
  tournamentState.cancelPendingSave()
  await tournamentState.refresh()
  wizard.reapplyFromServer()
  await Promise.all([refreshPlayers(), refreshNuxtData('team-directory')])
  broadcastAdminTournamentStateChanged()
}
</script>
