<template>
  <section class="min-w-0 overflow-hidden rounded-2xl border border-slate-300 bg-slate-50 shadow-sm dark:border-slate-700 dark:bg-slate-900/60">
    <h2 class="flex min-h-14 items-center gap-3 border-b border-slate-200 bg-white px-3 py-2.5 text-base font-bold leading-tight text-slate-900 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-50 sm:px-4">
      <span class="grid size-8 shrink-0 place-items-center rounded-lg bg-emerald-100 text-emerald-800 dark:bg-emerald-400/15 dark:text-emerald-300">
        <slot name="icon">
          <AtomsRankingStatIcon :icon="icon" class="size-5" />
        </slot>
      </span>
      {{ title }}
    </h2>
    <div class="p-3 sm:p-4">
      <slot />
    </div>
  </section>
</template>

<script setup lang="ts">
import type { RankingStatIcon } from '~/utils/rankingStats'

defineProps<{ title: string, icon: RankingStatIcon }>()
</script>
