<template>
  <section class="management flex min-w-0 flex-col gap-4 pt-2">
    <MoleculesTournamentMatchProgressHint :progress="matchProgress" />

    <OrganismsTournamentStepStandingsMatchTeamPickersAccordion
      ref="teamPickersAccordionRef"
      :teams="teams"
      :home-team="homeTeam"
      :away-team="awayTeam"
      :team-marker="teamMarker"
      @update:home-team="$emit('update:homeTeam', $event)"
      @update:away-team="$emit('update:awayTeam', $event)"
    />

    <div
      v-if="homeTeam && awayTeam"
      ref="matchCardRef"
      class="min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm [container-name:match-details] [container-type:inline-size] dark:border-slate-700 dark:bg-slate-800/70"
    >
      <div ref="matchScoreBoardRef" class="scroll-mt-[calc(theme(spacing.14)+env(safe-area-inset-top)+0.5rem)]">
        <MoleculesTournamentMatchScoreboard
          live
          :match="{ homeTeam, awayTeam, homeGoals, awayGoals }"
          :team-marker="teamMarker"
          :score-class="boardScorePillClass"
        />
      </div>

      <div class="lineups grid grid-cols-1 divide-y divide-slate-200 border-t border-slate-200 dark:divide-slate-700 dark:border-slate-700">
        <OrganismsTournamentStepStandingsTeamRosterColumn
          v-for="team in [{ side: 'home', name: homeTeam }, { side: 'away', name: awayTeam }] as const"
          :key="team.side"
          :side="team.side"
          :team-name="team.name"
          :players="playersByTeam(team.name)"
          :team-marker="teamMarker"
          :is-active-player="isActivePlayer"
          :select-player-for-mark="selectPlayerForMark"
          :player-stat="playerStat"
          :add-player-event="addPlayerEvent"
          :remove-player-event="removePlayerEvent"
        />
      </div>

      <div class="flex flex-wrap gap-2 border-t border-slate-200 bg-slate-50 p-2 dark:border-slate-700 dark:bg-slate-900/40 sm:p-3">
        <button
          type="button"
          class="next-action gap-2 bg-sky-700 text-white hover:bg-sky-800 dark:bg-sky-400 dark:text-slate-950 dark:hover:bg-sky-300"
          :disabled="!hasNextMatch"
          @click="openActionConfirm('next')"
        >
          Следующий матч
          <svg class="size-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M4 12h16m-6-6 6 6-6 6" />
          </svg>
        </button>
        <!-- Показать итоги: только в последнем матче, со своим подтверждением прямо в карточке. -->
        <button
          v-if="canFinishMatchShowResults && canFinishMatch && isLastMatch"
          type="button"
          class="next-action bg-emerald-700 text-white hover:bg-emerald-800 dark:bg-emerald-400 dark:text-slate-950 dark:hover:bg-emerald-300"
          @click="openFinishFromCard"
        >
          Показать итоги
        </button>
      </div>

      <!-- Подтверждение для "Следующий матч" — обёртка для scrollIntoView к кнопкам подтверждения -->
      <div ref="nextConfirmAnchor" class="scroll-mb-28">
        <MoleculesConfirmInline
          class="m-2 sm:m-3"
          :open="isActionConfirmOpen && pendingAction === 'next'"
          :busy="false"
          tone="neutral"
          aria-label="Подтверждение следующего матча"
          title="Перейти к следующему матчу?"
          :subtitle="nextMatchConfirmSubtitle"
          cancel-text="Отмена"
          confirm-text="Да, следующий"
          @cancel="closeActionConfirm"
          @confirm="confirmPendingAction"
        />
      </div>

      <!-- Подтверждение «Показать итоги» из карточки — то же действие, что и в «Управлении». -->
      <div v-if="cardFinishOpen" class="px-2 pb-2 sm:px-3 sm:pb-3">
        <MoleculesDangerConfirmInline
          :open="true"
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

      <!-- Подсказка когда все пары сыграли -->
      <p
        v-if="!hasNextMatch"
        class="px-4 py-3 text-sm text-slate-600 dark:text-slate-300"
      >
        Все пары команд уже сыграли между собой.
      </p>
    </div>

    <MoleculesTournamentStandingsCollapsibleSection
      v-model="isMgmtOpen"
      title="Управление"
      icon="controls"
      :toggle-id="mgmtToggleId"
      :panel-id="mgmtPanelId"
    >
      <OrganismsTournamentStepStandingsMatchManagementPanel
        :can-finish-match-show-results="canFinishMatchShowResults"
        :can-finish-match-silent="canFinishMatchSilent"
        :can-finish-match="canFinishMatch"
        :can-finish-tournament="canFinishTournament"
        :is-limited-admin="isLimitedAdmin"
        :has-played-matches="hasPlayedMatches"
        :finish-tournament-status="finishTournamentStatus"
        :finish-tournament-error="finishTournamentError"
        :is-action-confirm-open="isActionConfirmOpen && !cardFinishOpen"
        :pending-action="pendingAction"
        :finish-match-seconds-left="finishMatchSecondsLeft"
        :show-finish-tournament-confirm="showFinishTournamentConfirm"
        :finish-tournament-confirm-seconds-left="finishTournamentConfirmSecondsLeft"
        :open-action-confirm="openActionConfirmFromPanel"
        :close-action-confirm="closeActionConfirm"
        :confirm-pending-action="confirmPendingAction"
        :open-finish-tournament-confirm="openFinishTournamentConfirm"
        :close-finish-tournament-confirm="closeFinishTournamentConfirm"
        :confirm-finish-tournament="confirmFinishTournament"
        :is-match-finished="props.isMatchFinished"
        :on-go-to-results="props.onGoToResults"
        :home-team="homeTeam"
        :away-team="awayTeam"
        :team-marker="teamMarker"
        :confirm-technical-defeat="confirmTechnicalDefeat"
      />
    </MoleculesTournamentStandingsCollapsibleSection>
  </section>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { getMatchProgress } from '~/composables/tournament-standings/plannedMatches'
import {
  useStepStandingsMatchManagement,
  type StepStandingsMatchManagementProps,
} from '~/composables/useStepStandingsMatchManagement'

const props = defineProps<StepStandingsMatchManagementProps & {
  isMatchFinished: boolean
  onGoToResults: () => void
}>()
defineEmits<{
  'update:homeTeam': [value: string]
  'update:awayTeam': [value: string]
}>()

const {
  canFinishTournament,
  canFinishMatchShowResults,
  canFinishMatchSilent,
  isLimitedAdmin,
  boardScorePillClass,
  nextMatchConfirmSubtitle,
  teamPickersAccordionRef,
  mgmtToggleId,
  mgmtPanelId,
  isMgmtOpen,
  pendingAction,
  isActionConfirmOpen,
  finishMatchSecondsLeft,
  showFinishTournamentConfirm,
  finishTournamentConfirmSecondsLeft,
  openFinishTournamentConfirm,
  closeFinishTournamentConfirm,
  confirmFinishTournament,
  nextConfirmAnchor,
  matchCardRef,
  matchScoreBoardRef,
  closeActionConfirm,
  openActionConfirm,
  confirmPendingAction,
  confirmTechnicalDefeat,
} = useStepStandingsMatchManagement(props)

// Подтверждение «Показать итоги» можно открыть из карточки матча или из «Управления».
// cardFinishOpen — открыто именно из карточки: тогда показываем его там, а в панели прячем (без дубля).
const finishFromCard = ref(false)
const cardFinishOpen = computed(() => finishFromCard.value && isActionConfirmOpen.value && pendingAction.value === 'finish')

// Кнопка в карточке — только в последнем матче по плану (4 команды — 18, 3 команды — 12).
// Если решили играть дальше и нажали «Следующий матч», кнопка сама пропадёт.
const matchProgress = computed(() => getMatchProgress(props.teams.length, props.playedMatchesCount))
const isLastMatch = computed(() => matchProgress.value?.phase === 'last')

function openFinishFromCard() {
  finishFromCard.value = true
  pendingAction.value = 'finish'
}

// Из «Управления» подтверждение открывается внутри панели — сбрасываем признак «из карточки».
function openActionConfirmFromPanel(action: 'next' | 'finish' | 'finishSilent' | 'technical') {
  finishFromCard.value = false
  openActionConfirm(action)
}

</script>

<style scoped>
.management :deep([role="region"][aria-label] > p) {
  @apply text-sm leading-normal;
}

.management :deep([role="region"][aria-label] button) {
  @apply min-h-10;
}

.next-action {
  @apply inline-flex min-h-11 flex-1 basis-48 items-center justify-center rounded-lg px-3 py-2 text-sm font-bold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 disabled:cursor-not-allowed disabled:opacity-40;
}

@container (min-width: 38rem) {
  .lineups {
    @apply grid-cols-2 divide-x divide-y-0;
  }
}
</style>
