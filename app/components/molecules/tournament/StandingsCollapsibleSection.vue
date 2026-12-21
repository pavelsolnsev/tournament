<template>
  <section
    class="min-w-0 overflow-hidden rounded-2xl border bg-slate-50 shadow-sm transition-colors duration-200 dark:bg-slate-900/60"
    :class="open ? 'border-slate-300 dark:border-slate-700' : 'border-slate-200 hover:border-slate-400 dark:border-slate-700 dark:hover:border-slate-500'"
  >
    <button
      :id="toggleId"
      type="button"
      class="flex min-h-14 w-full items-center gap-3 px-3 py-2.5 text-left transition-colors duration-200 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-500 dark:hover:bg-slate-700/60 sm:px-4"
      :class="open ? 'bg-white dark:bg-slate-800/80' : 'dark:bg-slate-800/40'"
      :aria-expanded="open"
      :aria-controls="panelId"
      @click="open = !open"
    >
      <span
        class="grid size-8 shrink-0 place-items-center rounded-lg transition-colors duration-200"
        :class="open ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-400/15 dark:text-emerald-300' : 'bg-slate-200/70 text-slate-600 dark:bg-slate-700/70 dark:text-slate-200'"
      >
        <svg class="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path :d="icons[icon]" />
        </svg>
      </span>
      <span class="min-w-0 flex-1">
        <span class="block text-base font-bold leading-tight text-slate-900 dark:text-white">{{ title }}</span>
        <span v-if="subtitle" class="mt-0.5 block text-xs font-medium text-slate-600 [overflow-wrap:anywhere] dark:text-slate-300">{{ subtitle }}</span>
      </span>
      <span
        v-if="countBadge"
        class="rounded-lg bg-slate-200/70 px-2 py-1 text-xs font-bold tabular-nums text-slate-700 dark:bg-slate-950/50 dark:text-slate-200"
      >{{ countBadge }}</span>
      <svg class="size-5 shrink-0 text-slate-500 transition-transform duration-200 dark:text-slate-300" :class="{ 'rotate-180': open }" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="m5 8 5 5 5-5" />
      </svg>
    </button>
    <Transition enter-active-class="transition-opacity duration-150" enter-from-class="opacity-0" @after-enter="scrollExpandedPanelIntoView">
      <div
        v-if="open"
        :id="panelId"
        role="region"
        :aria-labelledby="toggleId"
        class="min-w-0 border-t border-slate-200 px-1.5 py-3 dark:border-slate-700 sm:px-4 sm:py-4"
      >
        <slot />
      </div>
    </Transition>
  </section>
</template>

<script setup lang="ts">
import { scrollExpandedPanelIntoView } from '~/utils/scrollExpandedPanelIntoView'

const icons = {
  calendar: 'M7 3v4m10-4v4M4 10h16M6 5h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM8 14h2m4 0h2m-8 3h2',
  table: 'M4 5h16v14H4zM4 10h16M4 14.5h16M10 10v9',
  players: 'M12 8a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0ZM2 20v-1a5 5 0 0 1 5-5h3a5 5 0 0 1 5 5v1M16 5a3.5 3.5 0 0 1 0 6.5M18 14.5a5 5 0 0 1 3.5 4.8v.7',
  results: 'M4 5h16v14H4zM8 10v4m8-4v4m-4-3h.01M12 13h.01M8 3v2m8-2v2',
  teams: 'M4 7h16l-3-3m3 13H4l3 3M4 7l3 3m13 7-3-3',
  controls: 'M3 7h4m5 0h9M3 17h9m5 0h4M12 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0ZM17 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Z',
}

defineProps<{
  title: string
  icon: keyof typeof icons
  subtitle?: string
  toggleId: string
  panelId: string
  countBadge?: number
}>()
const open = defineModel<boolean>({ required: true })
</script>
