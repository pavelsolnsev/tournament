<template>
  <MoleculesSectionPanel v-if="frame" id="summary-race" title="Борьба за чемпионство" icon="chart">
    <div class="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-800/50 sm:p-4">
      <div class="flex items-center justify-between gap-2">
        <button
          type="button"
          class="grid size-10 shrink-0 place-items-center rounded-lg border border-slate-200 text-slate-700 transition-colors duration-200 hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-emerald-500 disabled:opacity-30 dark:border-slate-600 dark:text-slate-100 dark:hover:bg-slate-700 print:hidden"
          aria-label="Предыдущий матч"
          :disabled="selected === 0"
          @click="selected--"
        >
          <svg viewBox="0 0 24 24" class="size-5" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m15 6-6 6 6 6" /></svg>
        </button>
        <div class="min-w-0 flex-1 text-center" aria-live="polite">
          <p class="text-xs font-medium text-slate-600 dark:text-slate-300">После матча № {{ frame.match.matchNumber }}</p>
          <div class="mt-1 flex flex-wrap items-center justify-center gap-x-2 text-sm font-bold leading-tight [overflow-wrap:anywhere] sm:text-base">
            <span>{{ label(frame.match.homeTeam) }}</span>
            <span class="rounded-md bg-slate-100 px-2 py-1 tabular-nums dark:bg-slate-700">{{ frame.match.homeGoals }}:{{ frame.match.awayGoals }}</span>
            <span>{{ label(frame.match.awayTeam) }}</span>
          </div>
        </div>
        <button
          type="button"
          class="grid size-10 shrink-0 place-items-center rounded-lg border border-slate-200 text-slate-700 transition-colors duration-200 hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-emerald-500 disabled:opacity-30 dark:border-slate-600 dark:text-slate-100 dark:hover:bg-slate-700 print:hidden"
          aria-label="Следующий матч"
          :disabled="selected === race.length - 1"
          @click="selected++"
        >
          <svg viewBox="0 0 24 24" class="size-5" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m9 6 6 6-6 6" /></svg>
        </button>
      </div>

      <div class="mt-4 flex justify-between text-xs text-slate-500 dark:text-slate-400">
        <span>Место</span>
        <span>№ матча</span>
      </div>
      <div
        class="relative mb-8 ml-6 mr-2 mt-4 select-none text-xs tabular-nums text-slate-600 dark:text-slate-300"
        :style="{ height: Math.max(120, (lines.length - 1) * 36) + 'px' }"
      >
        <div
          v-for="place in lines.length"
          :key="place"
          class="absolute inset-x-0 border-t border-dashed border-slate-200 dark:border-slate-600"
          :style="{ top: y(place) + '%' }"
        >
          <span class="absolute -left-6 -translate-y-1/2 font-semibold">{{ place }}</span>
        </div>
        <span
          v-for="index in ticks"
          :key="index"
          class="absolute top-full mt-3 -translate-x-1/2"
          :class="!mobileTicks.includes(index) && 'hidden sm:inline'"
          :style="{ left: x(index) + '%' }"
        >{{ race[index]!.match.matchNumber }}</span>
        <div class="absolute inset-y-0 border-l border-slate-400 dark:border-slate-300" :style="{ left: x(selected) + '%' }" />
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" class="absolute inset-0 size-full overflow-visible" aria-hidden="true">
          <polyline
            v-for="line in lines"
            :key="line.teamName"
            :points="line.points"
            :stroke="line.color"
            :opacity="dimmed(line.teamName) ? 0.15 : 1"
            :stroke-width="highlight === line.teamName ? 4 : 2.5"
            stroke-linejoin="round"
            stroke-linecap="round"
            vector-effect="non-scaling-stroke"
            fill="none"
          />
        </svg>
        <span
          v-for="row in frame.table"
          :key="row.teamName"
          class="absolute size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white dark:border-slate-900"
          :class="dimmed(row.teamName) && 'opacity-25'"
          :style="{ left: x(selected) + '%', top: y(row.place) + '%', backgroundColor: color(row.teamName) }"
        />
        <input
          v-if="race.length > 1"
          v-model.number="selected"
          type="range"
          min="0"
          :max="race.length - 1"
          aria-label="Положение команд после матча"
          :aria-valuetext="`Матч № ${frame.match.matchNumber}`"
          class="race-slider absolute -inset-2 cursor-ew-resize appearance-none rounded bg-transparent focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-500 print:hidden"
        />
      </div>
    </div>

    <p class="my-3 text-xs leading-normal text-slate-600 dark:text-slate-300 print:hidden">
      Выберите матч на графике или нажмите на команду, чтобы выделить её линию.
    </p>
    <div class="overflow-hidden rounded-xl border border-slate-200 bg-white text-xs tabular-nums dark:border-slate-700 dark:bg-slate-800/50 sm:text-sm print:mt-3">
      <div class="flex items-center gap-2 px-2 py-2 font-medium text-slate-600 dark:text-slate-300 sm:px-3">
        <span class="flex-1">Команда</span>
        <span class="w-8 text-center">Очки</span>
        <span class="w-24 text-center sm:w-32">Форма</span>
      </div>
      <button
        v-for="row in frame.table"
        :key="row.teamName"
        type="button"
        class="flex min-h-11 w-full items-center gap-2 border-t border-slate-200 px-2 py-2 text-left transition-colors duration-200 hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-500 dark:border-slate-700 dark:hover:bg-slate-700 sm:px-3"
        :class="highlight === row.teamName && 'bg-emerald-500/10'"
        :aria-pressed="highlight === row.teamName"
        @click="highlight = highlight === row.teamName ? '' : row.teamName"
      >
        <span class="w-3 text-center font-bold">{{ row.place }}</span>
        <span class="size-2.5 shrink-0 rounded-full" :style="{ backgroundColor: color(row.teamName) }" />
        <span class="min-w-0 flex-1 font-semibold [overflow-wrap:anywhere]">{{ label(row.teamName) }}</span>
        <span class="w-8 text-center font-bold">{{ row.points }}</span>
        <span class="flex w-24 justify-end gap-1 sm:w-32 sm:justify-center">
          <span
            v-for="(result, index) in row.form" :key="index"
            class="grid size-4 place-items-center rounded text-[10px] font-bold sm:size-5 sm:text-xs"
            :class="formStyle[result]!.color"
            :title="formStyle[result]!.label"
            :aria-label="formStyle[result]!.label"
          >{{ result }}</span>
        </span>
      </button>
    </div>
    <p class="mt-2 text-xs text-slate-600 dark:text-slate-300">Последние 5 игр команды. Самая свежая справа.</p>
  </MoleculesSectionPanel>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { TitleRace } from '~/composables/tournament-summary/titleRace'
import { teamMarkerRgb } from '~/composables/useTeamColors'
import { teamDisplayNameByMarker } from '~/utils/teamDisplayName'

const props = defineProps<{ race: TitleRace, teamMarkerForRow: (name: string) => string }>()
const selected = ref(props.race.length - 1)
const highlight = ref('')
const frame = computed(() => props.race[selected.value])

watch(() => props.race.length, size => {
  selected.value = size - 1
  highlight.value = ''
})

const formStyle: Record<string, { color: string, label: string }> = {
  В: { label: 'Победа', color: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-400/20 dark:text-emerald-300' },
  Н: { label: 'Ничья', color: 'bg-amber-100 text-amber-900 dark:bg-amber-400/20 dark:text-amber-300' },
  П: { label: 'Поражение', color: 'bg-rose-100 text-rose-800 dark:bg-rose-400/20 dark:text-rose-300' },
}

function color(name: string) {
  return `rgb(${teamMarkerRgb(props.teamMarkerForRow(name))})`
}

function label(name: string) {
  return teamDisplayNameByMarker(name, props.teamMarkerForRow(name))
}

function x(index: number) {
  return props.race.length > 1 ? index * 100 / (props.race.length - 1) : 50
}

function y(place: number) {
  return (place - 1) * 100 / (props.race[0]!.table.length - 1)
}

function dimmed(team: string) {
  return highlight.value && team !== highlight.value
}

function axisTicks(size: number, limit: number) {
  const count = Math.min(size, limit)
  return Array.from({ length: count }, (_, i) => Math.round(i * (size - 1) / Math.max(1, count - 1)))
}

const ticks = computed(() => axisTicks(props.race.length, 15))
const mobileTicks = computed(() => axisTicks(ticks.value.length, 8).map(i => ticks.value[i]!))

const lines = computed(() => (props.race[0]?.table ?? []).map(({ teamName }) => ({
  teamName,
  color: color(teamName),
  points: props.race.map((step, index) => `${x(index)},${y(step.table.find(row => row.teamName === teamName)!.place)}`).join(' '),
})))
</script>

<style scoped>
.race-slider {
  width: calc(100% + 16px);
  height: calc(100% + 16px);
  margin: 0;
  touch-action: pan-y;
}
.race-slider::-webkit-slider-thumb {
  appearance: none;
  width: 16px;
  height: 16px;
  background: transparent;
}
.race-slider::-moz-range-thumb {
  width: 16px;
  height: 16px;
  background: transparent;
  border: 0;
}
</style>
