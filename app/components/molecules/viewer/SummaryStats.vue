<template>
  <div v-if="fields.length || mvpRatingBonus" class="flex flex-wrap items-center gap-1.5">
    <span
      v-for="field in fields"
      :key="field.key"
      :title="field.label"
      class="inline-flex min-h-7 items-center gap-1.5 rounded-lg px-2 text-sm font-bold tabular-nums"
      :class="field.background"
    >
      <AtomsRankingStatIcon :icon="field.icon" class="size-4" :class="field.iconColor" />
      <span :class="showLabels ? 'text-xs font-semibold' : 'sr-only'">{{ field.label }}</span>
      {{ stats?.[field.key] }}
    </span>
    <span
      v-if="mvpRatingBonus"
      title="Бонус за MVP"
      class="inline-flex min-h-7 items-center gap-1.5 rounded-lg bg-emerald-100 px-2 text-sm font-bold tabular-nums text-emerald-900 dark:bg-emerald-400/15 dark:text-emerald-100"
    >
      <AtomsRankingStatIcon icon="chart" class="size-4" />
      +{{ mvpRatingBonus }} к рейтингу
    </span>
  </div>
</template>

<script setup lang="ts">
import { rosterFields } from '~/utils/rosterStats'

const props = defineProps<{
  stats?: Record<typeof rosterFields[number]['key'], number>
  mvpRatingBonus?: number
  showLabels?: boolean
}>()
const fields = computed(() => rosterFields.filter(field => (props.stats?.[field.key] ?? 0) > 0))
</script>
