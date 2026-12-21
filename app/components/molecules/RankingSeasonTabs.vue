<template>
  <nav aria-label="Сезоны" class="section-tabs grid-cols-[2fr_1fr] sm:w-fit sm:grid-cols-[auto_auto]">
    <NuxtLink
      v-for="entry in tabs"
      :key="entry.label"
      :to="{ path: route.path, query: rankingSeasonQuery(entry.season) }"
      :aria-current="season === entry.season ? 'page' : undefined"
      class="section-tab sm:px-5"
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
