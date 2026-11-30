<template>
  <nav aria-label="Сезоны" class="flex flex-wrap gap-2">
    <NuxtLink
      v-for="entry in tabs"
      :key="entry.label"
      :to="{ path: route.path, query: rankingSeasonQuery(entry.season) }"
      :aria-current="season === entry.season ? 'page' : undefined"
      class="inline-flex min-h-11 items-center justify-center rounded-xl border px-3 text-sm font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
      :class="season === entry.season
        ? 'border-brand-700 bg-brand-700 text-white dark:border-brand-400 dark:bg-brand-950 dark:text-brand-100'
        : 'border-slate-200 bg-white text-slate-700 hover:border-brand-400 hover:bg-brand-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-brand-400 dark:hover:bg-slate-700'"
    >
      {{ entry.label }}
    </NuxtLink>
  </nav>
</template>

<script setup lang="ts">
import { rankingArchiveSeasons, rankingSeasonQuery, type RankingArchiveSeason } from '~/utils/rankingSeasons'

defineProps<{ season: RankingArchiveSeason | null }>()
const route = useRoute()
const tabs = [
  { label: 'Текущий сезон', season: null },
  ...rankingArchiveSeasons.map(season => ({ label: season, season })),
]
</script>
