<template>
  <MoleculesTournamentStandingsCollapsibleSection
    v-model="isOpen"
    title="Текст итогов"
    icon="table"
    :toggle-id="toggleId"
    :panel-id="panelId"
    class="mt-4 print:hidden"
  >
    <div class="mb-3 flex flex-wrap items-center gap-2">
      <button
        type="button"
        class="inline-flex h-11 items-center gap-2 rounded-xl px-4 text-sm font-semibold text-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50"
        :class="copied ? 'bg-emerald-700' : 'bg-emerald-600 hover:bg-emerald-700'"
        @click="copyText"
      >
        <svg aria-hidden="true" class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path :d="copied ? 'M4 12l5 5L20 6' : 'M8 8h12v13H8zM4 16V4h12'" />
        </svg>
        {{ copied ? 'Скопировано' : 'Скопировать текст' }}
      </button>
      <span class="text-xs text-slate-500 dark:text-slate-300">
        {{ summaryText.length }} символов
      </span>
    </div>

    <!-- Текст в textarea: легко выделить целиком и вставить куда угодно. -->
    <textarea
      ref="textareaRef"
      class="h-80 w-full resize-y rounded-xl border border-slate-300 bg-white p-3 font-mono text-sm leading-normal text-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 dark:border-slate-700 dark:bg-slate-950/60 dark:text-slate-200"
      readonly
      spellcheck="false"
      aria-label="Итоги турнира текстом"
      :value="summaryText"
      @focus="selectAll"
    />
  </MoleculesTournamentStandingsCollapsibleSection>
</template>

<script setup lang="ts">
import type { Player } from '~/types/tournament'
import type { TournamentSummary } from '~/composables/useTournamentSummary'
import type { PlayedMatch, PlayerMatchStats } from '~/composables/tournament-standings/types'
import { useTeamColors } from '~/composables/useTeamColors'
import { buildEffectiveTeamColors, normalizeTeamName, resolveTeamColorIndex } from '~/utils/teamNames'
import { buildTournamentSummaryText } from '~/utils/tournamentSummaryText'

const props = defineProps<{
  tournamentName: string
  tournamentDate?: string
  venueLabel?: string
  formatLabel?: string
  pageUrl?: string
  summary: TournamentSummary
  players: Player[]
  assignmentByPlayerId: Record<number, string>
  aggregatePlayerStats: Record<number, PlayerMatchStats>
  playerRatingDeltas: Record<number, number>
  playedMatchesList: PlayedMatch[]
  teamColors?: Record<string, number>
}>()

const sectionUid = useId?.() ?? Math.random().toString(36).slice(2)
const toggleId = `tournament-text-export-${sectionUid}`
const panelId = `tournament-text-export-panel-${sectionUid}`
const isOpen = ref(false)

// Цвета команд считаем тем же хелпером, что и остальные секции итогов — маркеры совпадут с UI.
const effectiveTeamColors = computed(() =>
  buildEffectiveTeamColors(props.teamColors, props.summary.standingsRows, props.playedMatchesList),
)

function teamMarker(teamName: string): string {
  const { getMarkerByIndex } = useTeamColors()
  const idx = props.summary.standingsRows.findIndex(r => normalizeTeamName(r.teamName) === normalizeTeamName(teamName))
  return getMarkerByIndex(resolveTeamColorIndex(teamName, effectiveTeamColors.value, idx >= 0 ? idx : 0))
}

// Сам текст — пересобирается автоматически, если данные турнира изменились.
const summaryText = computed(() =>
  buildTournamentSummaryText({
    tournamentName: props.tournamentName,
    tournamentDate: props.tournamentDate,
    venueLabel: props.venueLabel,
    formatLabel: props.formatLabel,
    pageUrl: props.pageUrl,
    summary: props.summary,
    players: props.players,
    assignmentByPlayerId: props.assignmentByPlayerId,
    aggregatePlayerStats: props.aggregatePlayerStats,
    playerRatingDeltas: props.playerRatingDeltas,
    playedMatchesList: props.playedMatchesList,
    teamMarker,
  }),
)

// Копирование: сначала пробуем буфер обмена, при отказе — выделяем текст, чтобы скопировать вручную.
const copied = ref(false)
const textareaRef = ref<HTMLTextAreaElement | null>(null)

async function copyText() {
  try {
    await navigator.clipboard.writeText(summaryText.value)
    copied.value = true
    setTimeout(() => { copied.value = false }, 2000)
  } catch {
    textareaRef.value?.select()
  }
}

// Клик по полю сразу выделяет весь текст — удобно копировать вручную на телефоне.
function selectAll() {
  textareaRef.value?.select()
}
</script>
