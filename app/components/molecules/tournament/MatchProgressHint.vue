<template>
  <div class="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2">
    <h3 class="mr-auto text-base font-bold leading-tight text-slate-900 dark:text-white">Управление матчем</h3>
    <template v-if="progress && progress.phase !== 'done'">
      <span class="rounded-lg bg-sky-100 px-2 py-1 text-xs font-bold tabular-nums text-sky-900 dark:bg-sky-400/15 dark:text-sky-200">
        Матч {{ progress.current }} из {{ progress.total }}
      </span>
      <div class="flex w-full gap-1" aria-hidden="true">
        <span
          v-for="number in progress.total"
          :key="number"
          class="h-1 flex-1 rounded-full"
          :class="number < progress.current ? 'bg-emerald-500' : number === progress.current ? 'bg-sky-500 dark:bg-sky-400' : 'bg-slate-200 dark:bg-slate-700'"
        />
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import type { MatchProgress } from '~/composables/tournament-standings/plannedMatches'

defineProps<{ progress: MatchProgress | null }>()
</script>
