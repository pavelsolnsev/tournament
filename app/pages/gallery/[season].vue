<template>
  <main class="mx-auto w-full max-w-4xl px-4 pb-8 pt-4 sm:px-6" aria-labelledby="gallery-title">
    <NuxtLink
      :to="{ path: backPath, query: { season } }"
      class="mb-2 inline-flex min-h-11 items-center gap-2 rounded-lg text-sm font-semibold text-brand-700 hover:underline focus-visible:outline-brand-500 dark:text-brand-200"
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="size-4"><path d="M20 12H4m7-7-7 7 7 7" /></svg>
      {{ backLabel }}
    </NuxtLink>
    <MoleculesSeasonAwardsCover v-if="season === '2026'" :season="season" />
    <AtomsSeasonGalleryCover v-else :season="season">
      <h1 id="gallery-title" class="max-w-[65%] text-2xl font-extrabold leading-tight tracking-tight min-[360px]:text-3xl sm:text-4xl">
        Галерея номинантов
      </h1>
    </AtomsSeasonGalleryCover>

    <div v-if="status === 'error'" role="alert" class="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-white p-4 dark:bg-slate-800">
      <p>Не удалось загрузить галерею.</p>
      <AtomsPrimaryButton variant="muted" @click="refresh()">Повторить</AtomsPrimaryButton>
    </div>
    <div v-else class="mt-4 grid grid-cols-1 gap-4 min-[540px]:grid-cols-2" :class="season === '2026' && 'min-[840px]:grid-cols-3'">
      <template v-if="status === 'pending'">
        <span class="sr-only" role="status">Загрузка галереи…</span>
        <div v-for="i in (season === '2025' ? 4 : 6)" :key="i" class="rounded-2xl bg-slate-200 pb-28 dark:bg-slate-800">
          <div :class="season === '2025' ? 'aspect-[4/3]' : 'aspect-[10/11]'" />
        </div>
      </template>
      <MoleculesNomineeCard
        v-for="(nominee, index) in nominees"
        :key="nominee.key"
        :nominee="nominee"
        @click="selected = index"
      />
    </div>
    <OrganismsGalleryPhotoViewer
      v-if="selected !== null && nominees?.length"
      v-model:index="selected"
      :nominees="nominees"
      @close="selected = null"
      @saved="updatePhoto"
    />
  </main>
</template>

<script setup lang="ts">
import type { SeasonNominee } from '~/utils/seasonNominees'
import { findRankingArchiveSeason } from '~/utils/rankingSeasons'

definePageMeta({ layout: 'landing' })

const route = useRoute()
const season = findRankingArchiveSeason(route.params.season)
if (!season) throw createError({ statusCode: 404, statusMessage: 'Gallery not found' })
usePublicPageSeo(`Галерея номинантов РФОИ ${season}`, `Фотографии и достижения лидеров футбольного сезона РФОИ ${season}.`, `/gallery/${season}`)

const backPath = computed(() => {
  const from = route.query.from
  return from === '/teams' || from === '/tournaments' ? from : '/players'
})
const backLabel = computed(() => ({
  '/teams': 'К таблице команд',
  '/tournaments': 'К архиву турниров',
  '/players': 'К таблице игроков',
})[backPath.value])
const selected = ref<number | null>(null)
const { data: nominees, status, refresh } = useLazyFetch<SeasonNominee[]>(`/api/gallery/${season}`)

function updatePhoto(key: string, photo: string | null) {
  nominees.value = nominees.value?.map(nominee => nominee.key === key ? { ...nominee, photo } : nominee) ?? []
}
</script>
