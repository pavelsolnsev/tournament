<template>
  <div class="flex items-center gap-3 rounded-xl border border-dashed border-slate-300 p-3 text-sm text-slate-600 dark:border-slate-700 dark:text-slate-300">
    <AtomsRankingStatIcon :icon="icon" class="size-5 shrink-0" />
    {{ text }}
  </div>
</template>

<script setup lang="ts">
import type { RankingStatIcon } from '~/utils/rankingStats'

defineProps<{
  icon: RankingStatIcon
  text: string
}>()
</script>
