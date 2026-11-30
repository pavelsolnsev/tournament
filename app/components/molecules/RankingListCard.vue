<template>
  <section class="ranking-list-card mx-auto w-full max-w-xl rounded-2xl border border-slate-200 bg-white/90 px-4 py-3 dark:border-slate-700 dark:bg-slate-900/90 sm:px-6" :aria-labelledby="headingId">
    <div class="mb-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
      <h2 :id="headingId" class="text-base font-bold leading-tight text-slate-900 dark:text-white">{{ heading }}</h2>
      <NuxtLink :to="to" :aria-label="linkLabel" class="inline-flex items-center gap-1 rounded-md px-2 py-1 text-sm font-semibold text-brand-700 transition-colors duration-200 hover:bg-brand-100/70 hover:text-brand-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 motion-reduce:transition-none dark:text-brand-300 dark:hover:bg-brand-400/15 dark:hover:text-brand-100">
        Вся таблица <span aria-hidden="true">→</span>
      </NuxtLink>
    </div>
    <ol class="divide-y divide-slate-200 dark:divide-slate-700/60">
      <slot />
    </ol>
    <slot name="dialog" />
  </section>
</template>

<script setup lang="ts">
defineProps<{ headingId: string, heading: string, to: string, linkLabel: string }>()
</script>

<style>
.ranking-list-card .ranking-list-row {
  @apply flex min-h-9 w-full min-w-0 items-center gap-2 rounded-md px-1 py-1 text-left text-sm transition-colors duration-200 hover:bg-brand-100/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-500 motion-reduce:transition-none dark:hover:bg-brand-400/15;
}

.ranking-list-card .ranking-list-position {
  @apply w-5 shrink-0 text-right font-bold tabular-nums text-slate-500 dark:text-slate-400;
}

.ranking-list-card li:nth-child(-n+3) .ranking-list-position {
  @apply text-amber-700 dark:text-amber-400;
}
</style>
