<template>
  <div class="flex flex-col items-center gap-2 rounded-xl border border-dashed border-slate-300 px-4 py-5 text-center dark:border-slate-700">
    <AtomsRankingStatIcon :icon="icon" class="size-7 text-slate-500 dark:text-slate-400" />
    <p class="text-sm font-medium text-slate-600 dark:text-slate-300"><slot /></p>
  </div>
</template>

<script setup lang="ts">
import type { RankingStatIcon } from '~/utils/rankingStats'

defineProps<{ icon: RankingStatIcon }>()
</script>
