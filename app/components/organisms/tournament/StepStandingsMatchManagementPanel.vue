<template>
  <div class="divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:divide-slate-700 dark:border-slate-700 dark:bg-slate-800/70">
    <div class="grid gap-2 p-2 sm:p-3" :class="canFinishTournament && (isTimerCollapsed ? 'sm:grid-cols-3' : 'sm:grid-cols-2')">
      <button type="button" class="control secondary" @click="setHomeMode(true)">
        <svg class="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="m3 10 9-7 9 7M5 9v12h14V9M9 21v-7h6v7" />
        </svg>
        Главная
      </button>
      <NuxtLink v-if="canFinishTournament" to="/tournaments" class="control secondary">
        <svg class="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
          <path d="M3 7h18M3 12h18M3 17h18" />
        </svg>
        Архив турниров
      </NuxtLink>
      <button
        v-if="canFinishTournament && isTimerCollapsed"
        type="button"
        class="control secondary"
        @click="showTimer()"
      >
        <svg class="h-3.5 w-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 2" />
        </svg>
        Открыть таймер
      </button>
    </div>

    <div v-if="(canFinishMatchShowResults || canFinishMatchSilent) && canFinishMatch" class="grid gap-2 p-2 sm:p-3" aria-label="Матч">
      <h4 class="section-title">Текущий матч</h4>
      <button
        v-if="canFinishMatchShowResults"
        type="button"
        class="control primary"
        @click="openActionConfirm('finish')"
      >
        <svg
          class="h-3.5 w-3.5 shrink-0"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
          <path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
        Показать итоги
      </button>
      <div v-if="canFinishMatchShowResults && isActionConfirmOpen && pendingAction === 'finish'">
        <MoleculesDangerConfirmInline
          :open="isActionConfirmOpen && pendingAction === 'finish'"
          :seconds-left="finishMatchSecondsLeft"
          :busy="false"
          tone="success"
          aria-label="Подтверждение показа итогов матча зрителю"
          title="Показать итоги зрителям? Матч будет записан в историю, на сайте откроется экран итогов."
          cancel-text="Отмена"
          confirm-text="Да, показать"
          @cancel="closeActionConfirm"
          @confirm="confirmPendingAction"
        />
      </div>
      <button
        v-if="canFinishMatchSilent"
        type="button"
        class="control primary"
        @click="openActionConfirm('finishSilent')"
      >
        <svg
          class="h-3.5 w-3.5 shrink-0"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        Завершить матч
      </button>
      <div v-if="canFinishMatchSilent && isActionConfirmOpen && pendingAction === 'finishSilent'">
        <MoleculesConfirmInline
          class="mt-0"
          :open="isActionConfirmOpen && pendingAction === 'finishSilent'"
          :busy="false"
          tone="neutral"
          aria-label="Подтверждение фиксации матча без показа итогов"
          title="Зафиксировать матч в истории? Отметки сохранятся, зрителю не покажем экран итогов этого матча."
          cancel-text="Отмена"
          confirm-text="Зафиксировать"
          @cancel="closeActionConfirm"
          @confirm="confirmPendingAction"
        />
      </div>
      <button
        type="button"
        class="control border border-amber-400/60 bg-amber-50 text-amber-800 hover:bg-amber-100 dark:bg-amber-400/10 dark:text-amber-200 dark:hover:bg-amber-400/20"
        @click="openActionConfirm('technical')"
      >
        <svg class="h-3.5 w-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
        </svg>
        Техническое 3:0
      </button>

      <!-- Выбор команды, которой засчитать техническое поражение 3:0 -->
      <div v-if="isActionConfirmOpen && pendingAction === 'technical'" class="space-y-1.5">
        <p class="text-sm font-medium leading-snug text-slate-600 dark:text-slate-400">
          Кому засчитать техническое поражение 3:0?
        </p>
        <div class="grid gap-2 sm:grid-cols-2">
          <button
            v-for="team in [homeTeam, awayTeam]"
            :key="team"
            type="button"
            class="control border border-red-400/50 bg-red-50 text-red-800 hover:bg-red-100 dark:bg-red-400/10 dark:text-red-200 dark:hover:bg-red-400/20"
            @click="confirmTechnicalDefeat(team)"
          >
            <AtomsTeamMarkerOrLogo aria-hidden="true" :team-name="team" :marker="teamMarker(team)" size="sm" />
            <span class="min-w-0 [overflow-wrap:anywhere]">{{ teamDisplayNameByMarker(team, teamMarker(team)) }} — 0:3</span>
          </button>
          <button type="button" class="control secondary sm:col-span-2" @click="closeActionConfirm">Отмена</button>
        </div>
      </div>
    </div>
    <p v-else-if="!canFinishTournament" class="p-3 text-center text-sm text-slate-600 dark:text-slate-300">Выберите пару команд для начала матча</p>

    <div v-if="canFinishTournament" class="grid gap-2 bg-slate-50 p-2 dark:bg-slate-900/40 sm:p-3" aria-label="Турнир">
      <h4 class="section-title">Турнир</h4>
      <div
        v-if="finishTournamentStatus === 'success'"
        class="flex items-center gap-1.5 rounded-md bg-emerald-500/15 px-2 py-1 text-sm text-emerald-800 dark:text-emerald-300"
      >
        <span aria-hidden="true">✅</span>
        <span>Сохранено</span>
      </div>
      <div
        v-else-if="finishTournamentStatus === 'error' && finishTournamentError"
        class="rounded-md bg-red-500/10 px-2 py-1 text-sm leading-snug text-red-700 dark:text-red-300"
      >
        {{ finishTournamentError }}
      </div>
      <button
        type="button"
        class="control border"
        :class="finishTournamentStatus === 'success'
          ? 'border-emerald-600/40 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400'
          : finishTournamentStatus === 'loading'
            ? 'border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
            : 'border-red-300 bg-red-50 text-red-800 hover:bg-red-100 dark:border-red-400/40 dark:bg-red-400/10 dark:text-red-200 dark:hover:bg-red-400/20'"
        :disabled="!canFinishTournament || !hasPlayedMatches || finishTournamentStatus === 'loading' || finishTournamentStatus === 'success' || showFinishTournamentConfirm"
        @click="openFinishTournamentConfirm"
      >
        <span
          v-if="finishTournamentStatus === 'loading'"
          class="h-3.5 w-3.5 animate-spin rounded-full border-2 border-slate-400 dark:border-slate-500 border-t-slate-700 dark:border-t-slate-200"
          aria-hidden="true"
        />
        <svg
          v-else-if="finishTournamentStatus === 'success'"
          class="h-3.5 w-3.5 shrink-0"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <svg
          v-else
          class="h-3.5 w-3.5 shrink-0"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.874a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z" />
        </svg>
        <span>{{
          finishTournamentStatus === 'loading' ? 'Сохранение...'
          : finishTournamentStatus === 'success' ? 'Турнир завершён'
          : 'Завершить турнир'
        }}</span>
      </button>
      <div v-if="showFinishTournamentConfirm">
        <MoleculesDangerConfirmInline
          :open="showFinishTournamentConfirm && canFinishTournament"
          :seconds-left="finishTournamentConfirmSecondsLeft"
          :busy="finishTournamentStatus === 'loading'"
          aria-label="Подтверждение завершения турнира"
          title="Завершить турнир? Статистика игроков и команд будет сохранена в базу."
          cancel-text="Отмена"
          confirm-text="Сохранить и завершить"
          busy-text="Сохранение…"
          @cancel="closeFinishTournamentConfirm"
          @confirm="confirmFinishTournament"
        />
      </div>
      <button
        v-if="isMatchFinished"
        type="button"
        class="control secondary"
        @click="onGoToResults"
      >
        <svg class="h-3.5 w-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
          <path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
        Перейти к итогам
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { StepStandingsMatchManagementProps } from '~/composables/useStepStandingsMatchManagement'
import { useTournamentViewerPreview } from '~/composables/useTournamentViewerPreview'
import { teamDisplayNameByMarker } from '~/utils/teamDisplayName'

const { isCollapsed: isTimerCollapsed, showTimer } = useMatchTimerVisibility()
const { setHomeMode } = useTournamentViewerPreview()

type Pending = 'next' | 'finish' | 'finishSilent' | 'technical' | null

defineProps<{
  canFinishMatchShowResults: boolean
  canFinishMatchSilent: boolean
  canFinishMatch: boolean
  canFinishTournament: boolean
  isLimitedAdmin: boolean
  hasPlayedMatches: boolean
  finishTournamentStatus: StepStandingsMatchManagementProps['finishTournamentStatus']
  finishTournamentError: StepStandingsMatchManagementProps['finishTournamentError']
  isActionConfirmOpen: boolean
  pendingAction: Pending
  finishMatchSecondsLeft: number
  showFinishTournamentConfirm: boolean
  finishTournamentConfirmSecondsLeft: number
  openActionConfirm: (a: 'next' | 'finish' | 'finishSilent' | 'technical') => void
  closeActionConfirm: () => void
  confirmPendingAction: () => void
  openFinishTournamentConfirm: () => void
  closeFinishTournamentConfirm: () => void
  confirmFinishTournament: () => void
  isMatchFinished: boolean
  onGoToResults: () => void
  // Техническое поражение: текущая пара и обработчик выбора команды-нарушителя.
  homeTeam: string
  awayTeam: string
  teamMarker: StepStandingsMatchManagementProps['teamMarker']
  confirmTechnicalDefeat: (losingTeam: string) => void
}>()
</script>

<style scoped>
.section-title {
  @apply px-1 text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300;
}

.control {
  @apply inline-flex min-h-11 min-w-0 items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 disabled:cursor-not-allowed disabled:opacity-50;
}

.secondary {
  @apply border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700;
}

.primary {
  @apply bg-emerald-700 text-white hover:bg-emerald-800 dark:bg-emerald-400 dark:text-slate-950 dark:hover:bg-emerald-300;
}
</style>
