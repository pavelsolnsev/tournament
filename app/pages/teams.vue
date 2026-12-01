<template>
  <main class="mx-auto w-full min-w-0 max-w-4xl flex-1 px-4 pb-8 pt-4 sm:px-6" aria-labelledby="teams-title">
    <MoleculesSiteBreadcrumbs class="mb-5" />
    <div class="mb-6 flex flex-wrap items-center justify-between gap-3">
      <h1 id="teams-title" class="text-3xl font-extrabold leading-tight tracking-tight text-slate-950 dark:text-white sm:text-4xl">Таблица команд</h1>
      <AtomsPrimaryButton v-if="canManage && status === 'success'" size="md" aria-haspopup="dialog" @click="creating = true">
        Добавить команду
      </AtomsPrimaryButton>
    </div>
    <MoleculesRankingSeasonTabs :season="season" class="mb-4" />

    <div v-if="status === 'pending' || status === 'idle'" role="status" class="rounded-2xl border border-slate-200 bg-white p-6 text-sm dark:border-slate-700 dark:bg-slate-800">
      Загрузка таблицы команд…
    </div>
    <div v-else-if="status === 'error'" role="alert" class="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-red-300 bg-white p-6 text-sm dark:border-red-800 dark:bg-slate-800">
      <p>Не удалось загрузить таблицу команд.</p>
      <AtomsPrimaryButton @click="refresh()">Повторить</AtomsPrimaryButton>
    </div>
    <OrganismsTeamsRankingTable v-else-if="teams.length" :key="season ?? 'current'" :teams="teams" :season="season" @open-team="openTeam" />
    <AtomsEmptyStateBox v-else size="sm" root-class="border border-dashed border-slate-300 py-12 dark:border-slate-700 dark:text-slate-300">
      Список команд пока пуст.
    </AtomsEmptyStateBox>
    <OrganismsTeamsDetailsDialog
      v-if="activeTeam || (canManage && creating)"
      :key="`${season ?? 'current'}:${activeTeam?.id ?? 'create'}`"
      :team="activeTeam"
      :teams="current.data.value"
      :archive="season ? archive ?? undefined : undefined"
      :can-manage="canManage"
      :shared-veil="!creating"
      @close="closeDialog"
      @saved="reloadDirectory(creating ? $event : undefined)"
      @deleted="reloadDirectory()"
    />
  </main>
</template>

<script setup lang="ts">
import { rankingSeasonQuery } from '~/utils/rankingSeasons'

definePageMeta({ layout: 'landing' })

const pageTitle = 'Таблица команд РФОИ'
const description = 'Трофеи, турниры, очки и статистика команд футбольных турниров РФОИ в Раменском.'
useSeoMeta({ title: pageTitle, ogTitle: pageTitle, description, ogDescription: description })

const route = useRoute()
const { adminRole } = useAdminAuth()
const { season, archive, archiveStatus, refreshArchive } = useRankingSeason()
const canManage = computed(() => !season.value && adminRole.value === 'full')
const current = useTeamDirectory()
const teams = computed(() => season.value ? archive.value?.teams ?? [] : current.data.value)
const status = computed(() => season.value ? archiveStatus.value : current.status.value)
const activeTeamId = ref<number | null>(null)
const creating = ref(false)
const activeTeam = computed(() => teams.value.find(team => team.id === activeTeamId.value) ?? null)

function openTeam(id: number) {
  navigateTo({ path: '/teams', query: { ...rankingSeasonQuery(season.value), team: String(id) } })
}

function closeDialog() {
  activeTeamId.value = null
  creating.value = false
  if (route.query.team != null) navigateTo({ path: '/teams', query: rankingSeasonQuery(season.value) }, { replace: true })
}

function refresh() {
  return season.value ? refreshArchive() : current.refresh()
}

watch([() => route.query.team, status, teams], () => {
  const id = routeQueryId(route.query.team)
  if (!id) {
    if (!creating.value) activeTeamId.value = null
    return
  }
  if (status.value === 'success' && !teams.value.some(team => team.id === id)) {
    closeDialog()
    return
  }
  creating.value = false
  activeTeamId.value = id
}, { immediate: true })

async function reloadDirectory(id?: number) {
  await current.refresh()
  creating.value = false
  if (id) {
    activeTeamId.value = id
    await navigateTo({ path: '/teams', query: { team: String(id) } }, { replace: true })
    return
  }
  activeTeamId.value = null
  await navigateTo({ path: '/teams' }, { replace: true })
}
</script>
