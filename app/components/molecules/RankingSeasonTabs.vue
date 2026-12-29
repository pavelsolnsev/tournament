<template>
  <div>
    <nav aria-label="Сезоны" class="section-tabs grid-flow-col auto-cols-fr grid-cols-[2fr] sm:w-fit sm:auto-cols-auto sm:grid-cols-none">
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
    <NuxtLink
      v-if="gallerySeason"
      :to="{ path: `/gallery/${gallerySeason}`, query: { from: route.path } }"
      class="group mt-4 block rounded-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
    >
      <AtomsSeasonGalleryCover :season="gallerySeason" compact>
        <span class="flex max-w-[65%] items-center gap-2 text-lg font-bold leading-tight sm:text-xl">
          Галерея номинантов
          <svg aria-hidden="true" class="size-5 shrink-0 text-brand-200 transition-colors group-hover:text-white" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M4 12h16m-7-7 7 7-7 7" /></svg>
        </span>
      </AtomsSeasonGalleryCover>
    </NuxtLink>
  </div>
</template>

<script setup lang="ts">
import { findRankingArchiveSeason, rankingArchiveSeasons, rankingSeasonQuery } from '~/utils/rankingSeasons'

const props = withDefaults(defineProps<{
  season: string | null
  seasons?: readonly string[]
}>(), {
  seasons: () => rankingArchiveSeasons,
})
const route = useRoute()
const gallerySeason = computed(() => findRankingArchiveSeason(props.season))
const tabs = computed(() => [
  { label: 'Текущий сезон', season: null },
  ...props.seasons.map(season => ({ label: season, season })),
])
</script>
