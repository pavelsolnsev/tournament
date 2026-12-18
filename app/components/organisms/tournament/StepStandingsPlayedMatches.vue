<!-- Список завершённых матчей с просмотром деталей и inline-редактированием. -->
<template>
  <div class="space-y-3 [container-type:inline-size]">

    <!-- Заголовок секции -->
    <div v-if="showHeading" class="flex items-center justify-between gap-3">
      <h3 class="text-xs font-semibold uppercase tracking-widest text-slate-600 dark:text-slate-400">
        Сыгранные матчи
      </h3>
      <span
        v-if="playedMatchesList.length > 0"
        class="rounded-full bg-slate-200 dark:bg-slate-800 px-2.5 py-0.5 text-xs font-semibold tabular-nums text-slate-600 dark:text-slate-400"
      >
        {{ playedMatchesList.length }}
      </span>
    </div>

    <div
      v-if="!playedMatchesList.length"
      class="flex flex-col items-center gap-2 rounded-xl border border-dashed border-slate-300 px-4 py-6 text-center dark:border-slate-700"
    >
      <AtomsRankingStatIcon icon="pitch" class="size-8 text-slate-500 dark:text-slate-400" />
      <p class="text-sm font-medium text-slate-600 dark:text-slate-300">Результаты появятся после первого матча.</p>
    </div>

    <ul v-else class="space-y-3" role="list">
      <li
        v-for="m in playedMatchesList"
        :key="m.matchNumber"
        class="min-w-0 overflow-hidden rounded-xl border bg-white shadow-sm transition-colors duration-200 dark:bg-slate-800/70"
        :class="openMatch === m.matchNumber || editMatch === m.matchNumber
          ? 'border-brand-400 dark:border-brand-500'
          : 'border-slate-200 hover:border-slate-400 dark:border-slate-700 dark:hover:border-slate-500'"
      >
        <MoleculesTournamentMatchScoreboard
          :match="m"
          :team-marker="teamMarker"
          :score-class="scorePillClass(m)"
          :expanded="openMatch === m.matchNumber"
          :with-actions="canEdit"
          @click="toggleDetails(m.matchNumber)"
        />

        <div v-if="canEdit" class="flex flex-wrap items-center gap-1 border-t border-slate-200 px-1 dark:border-slate-700 sm:px-2">
          <button
            type="button"
            class="action mr-auto"
            :aria-expanded="openMatch === m.matchNumber"
            @click="toggleDetails(m.matchNumber)"
          >
            <svg class="size-4 transition-transform duration-200" :class="{ 'rotate-180': openMatch === m.matchNumber }" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="m5 8 5 5 5-5" />
            </svg>
            Детали
          </button>
          <button
            type="button"
            class="action"
            :aria-expanded="editMatch === m.matchNumber"
            @click="toggleEdit(m)"
          >
            <svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="m15 5 4 4M4 20l4.5-1L21 6.5a2.83 2.83 0 0 0-4-4L4.5 15Z" />
            </svg>
            {{ editMatch === m.matchNumber ? 'Редактируется' : 'Редактировать' }}
          </button>
          <button
            v-if="!props.readonly"
            type="button"
            class="action delete w-10"
            title="Удалить матч"
            :aria-label="`Удалить матч ${m.matchNumber}`"
            :aria-expanded="confirmDeleteMatch === m.matchNumber"
            @click="requestDelete(m.matchNumber)"
          >
            <svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
              <path d="M3 6h18M9 6V3h6v3M5 6l1 13a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-13M10 10v7m4-7v7" />
            </svg>
          </button>
        </div>

        <!-- Подтверждение удаления — отдельная строка, не конкурирует с другими кнопками за ширину -->
        <div
          v-if="!props.readonly && confirmDeleteMatch === m.matchNumber"
          :ref="(el) => { if (el) confirmRowEl = el as HTMLElement }"
          class="confirm-delete grid grid-cols-2 items-center gap-2 border-t border-red-200 bg-red-50 px-3 py-2 dark:border-red-900/30 dark:bg-red-950/20"
        >
          <span class="col-span-full text-center text-sm font-medium text-red-800 dark:text-red-200">Удалить матч {{ m.matchNumber }}?</span>
          <button
            type="button"
            class="h-10 rounded-lg bg-red-600 px-3 text-xs font-semibold text-white transition-colors duration-200 hover:bg-red-700 focus-visible:ring-2 focus-visible:ring-red-500"
            @click="confirmDelete(m.matchNumber)"
          >
            Удалить
          </button>
          <button
            type="button"
            class="h-10 rounded-lg bg-white px-3 text-xs font-semibold text-slate-700 transition-colors duration-200 hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-brand-500 dark:bg-slate-700 dark:text-slate-100 dark:hover:bg-slate-600"
            @click="cancelDelete"
          >
            Отмена
          </button>
        </div>

        <Transition name="reveal" @after-enter="scrollExpandedPanelIntoView">
          <OrganismsTournamentPlayedMatchesPlayedMatchDetails
            v-if="openMatch === m.matchNumber && editMatch !== m.matchNumber"
            :match="m"
            :team-marker="teamMarker"
            :player-avatars-by-id="playerAvatarsById"
          />
        </Transition>

        <Transition name="reveal" @after-enter="scrollExpandedPanelIntoView">
          <OrganismsTournamentPlayedMatchesPlayedMatchEditor
            v-if="canEdit && editMatch === m.matchNumber"
            :match="m"
            :team-marker="teamMarker"
            :team-color-by-name="props.teamColorByName"
            :players-by-team="playersByTeam"
            :display-player-label="displayPlayerLabel"
            :update-played-match="updatePlayedMatch"
            :update-archive-match="props.updateArchiveMatch"
            @cancel="cancelEdit"
          />
        </Transition>

      </li>
    </ul>

  </div>
</template>

<script setup lang="ts">
import type { Player } from '~/types/tournament'
import type { PlayedMatch, PlayerMatchStats } from '~/composables/tournament-standings/types'
import type { UpdateArchiveMatch } from '~/utils/archiveMatchStats'
import { computed, nextTick, ref } from 'vue'
import { useTeamColors } from '~/composables/useTeamColors'
import OrganismsTournamentPlayedMatchesPlayedMatchDetails from '~/components/organisms/tournament/played-matches/PlayedMatchDetails.vue'
import OrganismsTournamentPlayedMatchesPlayedMatchEditor from '~/components/organisms/tournament/played-matches/PlayedMatchEditor.vue'
import { scrollExpandedPanelIntoView } from '~/utils/scrollExpandedPanelIntoView'
import { resolveTeamColorIndex } from '~/utils/teamNames'
import MoleculesTournamentMatchScoreboard from '~/components/molecules/tournament/MatchScoreboard.vue'

const props = withDefaults(
  defineProps<{
  playedMatchesList: PlayedMatch[]
  teamMarker: (teamName: string) => string
  /** Индекс цвета команды — как в мастере; нужен для тона плашки счёта. */
  teamColorByName?: Record<string, number>
  playersByTeam: (teamName: string) => Player[]
  displayPlayerLabel: (player: Player) => string
  /** id игрока → фото и имя для аватаров в блоке «Детали». */
  playerAvatarsById?: Record<number, { photo: string | null; name: string }>
  updatePlayedMatch: (
    matchNumber: number,
    homeGoals: number,
    awayGoals: number,
    homeStats: Record<number, PlayerMatchStats>,
    awayStats: Record<number, PlayerMatchStats>,
  ) => void
  deletePlayedMatch: (matchNumber: number) => void
  /** Если false — заголовок скрыт (например, когда он вынесен в родительский аккордеон). */
  showHeading?: boolean
  /** true — режим только просмотра, без редактирования и удаления. */
  readonly?: boolean
  updateArchiveMatch?: UpdateArchiveMatch
}>(),
  {
    teamColorByName: () => ({}),
    playerAvatarsById: () => ({}),
    updateArchiveMatch: undefined,
  },
)

const { getMatchScorePillClass } = useTeamColors()
const canEdit = computed(() => !props.readonly || Boolean(props.updateArchiveMatch))

// По умолчанию заголовок показывается.
const showHeading = computed(() => props.showHeading ?? true)

// Какой матч раскрыт для деталей.
const openMatch = ref<number | null>(null)

// Какой матч редактируется.
const editMatch = ref<number | null>(null)

// Матч, ожидающий подтверждения удаления (двухшаговая защита от случайного нажатия).
const confirmDeleteMatch = ref<number | null>(null)
// Ссылка на строку подтверждения — обновляется через :ref в v-for после рендера.
const confirmRowEl = ref<HTMLElement | null>(null)

function requestDelete(matchNumber: number) {
  if (props.readonly) return
  confirmDeleteMatch.value = matchNumber
  // Ждём, пока Vue отрисует строку подтверждения, затем скроллим к ней.
  void nextTick(() => {
    requestAnimationFrame(() => {
      confirmRowEl.value?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
    })
  })
}

function confirmDelete(matchNumber: number) {
  // В режиме просмотра удаление отключено.
  if (props.readonly) return
  // Второй клик — удаляем и сбрасываем все раскрытые состояния этого матча.
  props.deletePlayedMatch(matchNumber)
  if (openMatch.value === matchNumber) openMatch.value = null
  if (editMatch.value === matchNumber) cancelEdit()
  confirmDeleteMatch.value = null
}

function cancelDelete() {
  confirmDeleteMatch.value = null
}

// Переключение детальной панели матча.
function toggleDetails(matchNumber: number) {
  cancelDelete()
  if (editMatch.value === matchNumber) cancelEdit()
  openMatch.value = openMatch.value === matchNumber ? null : matchNumber
}

function toggleEdit(m: PlayedMatch) {
  // В режиме просмотра редактирование отключено.
  if (!canEdit.value) return
  cancelDelete()
  if (editMatch.value === m.matchNumber) {
    cancelEdit()
    return
  }
  editMatch.value = m.matchNumber
  openMatch.value = null
}

function cancelEdit() {
  editMatch.value = null
}

// Плашка счёта: ничья — серая; победа — цвет победителя из teamColorByName.
function scorePillClass(m: PlayedMatch): string {
  return getMatchScorePillClass(
    m.homeGoals,
    m.awayGoals,
    m.homeTeam,
    m.awayTeam,
    (name) => resolveTeamColorIndex(name, props.teamColorByName, 0),
  )
}
</script>

<style scoped>
.action {
  @apply inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg px-2 text-xs font-semibold text-slate-600 transition-colors duration-200 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-500 dark:text-slate-300 dark:hover:bg-slate-700;
}

.action[aria-expanded="true"] {
  @apply text-brand-700 dark:text-brand-300;
}

.action.delete[aria-expanded="true"], .action.delete:hover {
  @apply bg-red-50 text-red-700 dark:bg-red-400/10 dark:text-red-300;
}

@container (min-width: 23rem) {
  .confirm-delete {
    @apply flex;
  }

  .confirm-delete span {
    @apply mr-auto;
  }
}

.reveal-enter-active {
  transition: opacity 150ms ease-out;
}

.reveal-enter-from {
  opacity: 0;
}
</style>
