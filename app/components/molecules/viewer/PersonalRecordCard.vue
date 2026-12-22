<template>
  <li class="flex min-w-0 items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 dark:border-emerald-400/20 dark:bg-emerald-400/5">
    <slot name="avatar" />
    <div class="min-w-0">
      <div class="flex flex-wrap items-center gap-x-2 gap-y-1">
        <h4 class="min-w-0 text-sm font-bold leading-tight [overflow-wrap:anywhere]">{{ name }}</h4>
        <span class="inline-flex rounded-md bg-emerald-100 px-1.5 py-0.5 text-xs font-semibold text-emerald-800 dark:bg-emerald-400/15 dark:text-emerald-300">
          {{ improvements.length === 1 ? 'Новый рекорд' : 'Новые рекорды' }}
        </span>
      </div>
      <dl class="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs leading-normal text-slate-600 dark:text-slate-300 sm:text-sm">
        <div v-for="record in improvements" :key="record.label" class="inline-flex flex-wrap gap-x-1.5">
          <dt>{{ record.label }}</dt>
          <dd class="whitespace-nowrap tabular-nums">
            <span class="sr-only">Было </span>{{ record.previous }}
            <span aria-hidden="true"> → </span>
            <span class="sr-only">Стало </span>
            <strong class="text-emerald-800 dark:text-emerald-300">{{ record.value }}</strong>
          </dd>
        </div>
      </dl>
    </div>
  </li>
</template>

<script setup lang="ts">
import type { RecordImprovement } from '~/types/tournamentRecords'

defineProps<{ name: string; improvements: RecordImprovement[] }>()
</script>
