<template>
  <span class="inline-flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-1 tabular-nums [overflow-wrap:anywhere]">
    <span class="inline-flex min-w-0 items-center gap-1 text-slate-500 dark:text-slate-400">
      <span class="sr-only">Было </span>
      <span v-if="record.previousHolders?.length" class="min-w-0">{{ record.previousHolders.join(', ') }}</span>
      <span class="shrink-0">{{ record.previous }}</span>
    </span>
    <span class="inline-flex min-w-0 items-center gap-1.5">
      <span aria-hidden="true" class="text-slate-500 dark:text-slate-400">→</span>
      <span class="sr-only">Стало </span>
      <span v-if="holders?.length" class="min-w-0 font-semibold text-slate-900 dark:text-slate-50">{{ holders.join(', ') }}</span>
      <strong class="shrink-0 rounded-md bg-emerald-100 px-1.5 py-0.5 text-sm font-bold leading-tight text-emerald-900 dark:bg-emerald-400/15 dark:text-emerald-300">{{ record.value }}</strong>
    </span>
  </span>
</template>

<script setup lang="ts">
import type { RecordImprovement } from '~/types/tournamentRecords'

defineProps<{ record: RecordImprovement; holders?: string[] }>()
</script>
