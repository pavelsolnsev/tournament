<template>
  <div v-if="venueLabel || formatLabel || headerDateLabel" class="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm font-medium text-slate-700 dark:text-slate-200">
    <span v-if="venueLabel" class="inline-flex items-center gap-1.5">
      <AtomsRankingStatIcon icon="pitch" class="size-4 text-emerald-700 dark:text-emerald-300" />
      {{ venueLabel }}
    </span>
    <span v-if="formatLabel" class="inline-flex items-center gap-1.5">
      <AtomsRankingStatIcon icon="ball" class="size-4 text-emerald-700 dark:text-emerald-300" />
      {{ formatLabel }}
    </span>
    <time v-if="headerDateLabel" :datetime="tournamentDateIso" class="inline-flex items-center gap-1.5">
      <AtomsRankingStatIcon icon="calendar" class="size-4 text-emerald-700 dark:text-emerald-300" />
      {{ headerDateLabel }}
    </time>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  venueLabel?: string
  formatLabel?: string
  headerDateLabel: string
  tournamentDateIso?: string
}>()
</script>
