<template>
  <MoleculesSectionPanel id="summary-rating" title="Рейтинг за турнир" icon="chart">
    <p class="mb-3 text-sm text-slate-600 dark:text-slate-300">
      {{ ratingChanges.withTournamentBonus ? 'С бонусами за явку и звания' : 'Изменение за матчи, без бонусов за турнир' }}
    </p>
    <div class="grid items-start gap-3 sm:grid-cols-2">
      <div v-for="col in columns" :key="col.key" class="min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800/40">
        <h3 class="px-3 py-2 text-sm font-bold" :class="col.labelClass">{{ col.title }}</h3>
        <p v-if="!col.rows.length" class="p-3 text-sm text-slate-600 dark:text-slate-300">{{ col.empty }}</p>
        <div v-for="row in col.rows" :key="row.playerId" class="flex items-center gap-2 border-t border-slate-200 px-3 py-2 dark:border-slate-700">
          <AtomsPlayerAvatar :photo="row.photo" :fallback-name="row.name" size="sm" />
          <span class="min-w-0 flex-1 text-sm font-semibold leading-tight [overflow-wrap:anywhere]">{{ row.name }}</span>
          <AtomsTeamMarkerOrLogo :team-name="row.teamName" :marker="row.teamMarker" size="sm" :title="row.teamName" />
          <span class="min-w-12 rounded-lg px-1.5 py-1 text-center text-sm font-bold tabular-nums" :class="col.labelClass">{{ formatDelta(row.value) }}</span>
        </div>
      </div>
    </div>
  </MoleculesSectionPanel>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { RatingChanges } from '~/composables/tournament-summary/ratingAndGoalPlusAssist'

const props = defineProps<{
  ratingChanges: RatingChanges
}>()

// Две колонки одинаковой разметки: рост зелёным, падение красным.
const columns = computed(() => [
  {
    key: 'up',
    title: 'Больше всех прибавили',
    empty: 'Никто не прибавил',
    rows: props.ratingChanges.up,
    labelClass: 'bg-emerald-500/10 text-emerald-800 dark:text-emerald-300',
  },
  {
    key: 'down',
    title: 'Больше всех потеряли',
    empty: 'Никто не потерял',
    rows: props.ratingChanges.down,
    labelClass: 'bg-red-500/10 text-red-800 dark:text-red-300',
  },
])

// +2.5 / −1.0 — один знак после запятой, настоящий минус для читаемости.
function formatDelta(v: number): string {
  const abs = Math.abs(v).toFixed(1)
  return v > 0 ? `+${abs}` : `−${abs}`
}
</script>
