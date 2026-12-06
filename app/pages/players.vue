<template>
  <main class="mx-auto w-full min-w-0 max-w-4xl flex-1 px-4 pb-8 pt-4 sm:px-6" aria-labelledby="players-title">
    <MoleculesSiteBreadcrumbs class="mb-5" />
    <h1 id="players-title" class="mb-6 text-3xl font-extrabold leading-tight tracking-tight text-slate-950 dark:text-white sm:text-4xl">Таблица игроков</h1>
    <MoleculesRankingSeasonTabs :season="season" class="mb-4" />

    <div v-if="!players.length && (status === 'pending' || status === 'idle')" role="status" class="rounded-2xl border border-slate-200 bg-white p-6 text-sm dark:border-slate-700 dark:bg-slate-800">
      Загрузка таблицы игроков…
    </div>
    <div v-else-if="status === 'error'" role="alert" class="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-red-300 bg-white p-6 text-sm dark:border-red-800 dark:bg-slate-800">
      <p>Не удалось загрузить таблицу игроков.</p>
      <AtomsPrimaryButton @click="refresh()">Повторить</AtomsPrimaryButton>
    </div>
    <OrganismsPlayersRankingTable
      v-else-if="players.length"
      :key="season ?? 'current'"
      :players="players"
      :archive="season ? archive ?? undefined : undefined"
      @refresh-players="refresh()"
    />
    <AtomsEmptyStateBox v-else size="sm" root-class="border border-dashed border-slate-300 py-12 dark:border-slate-700 dark:text-slate-300">
      Список игроков пока пуст.
    </AtomsEmptyStateBox>
  </main>
</template>

<script setup lang="ts">
import type { Player } from '~/types/tournament'

definePageMeta({ layout: 'landing' })

const pageTitle = 'Таблица игроков РФОИ'
const description = 'Рейтинг, матчи, голы, передачи и другая статистика игроков футбольных турниров РФОИ в Раменском.'
const { season, archive, archiveStatus, refreshArchive } = useRankingSeason()
usePublicPageSeo(pageTitle, description, () => season.value ? `/players?season=${season.value}` : '/players')

const current = useLazyFetch<Player[]>('/api/players', { immediate: !season.value })
const players = computed(() => (season.value ? archive.value?.players : current.data.value) ?? [])
const status = computed(() => season.value ? archiveStatus.value : current.status.value)

watch(season, value => {
  if (!value && current.status.value === 'idle') void current.execute()
})

function refresh() {
  return season.value ? refreshArchive() : current.refresh()
}
</script>
