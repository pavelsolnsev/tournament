<template>
  <div class="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-950">
    <div class="flex flex-wrap items-center gap-3 p-3 sm:p-4">
      <label class="flex min-w-0 flex-1 basis-full items-center gap-2 rounded-xl border border-slate-300 px-3 text-slate-500 focus-within:border-brand-500 dark:border-slate-700 dark:text-slate-400 sm:basis-auto">
        <svg class="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
          <circle cx="11" cy="11" r="6" /><path d="m16 16 4 4" />
        </svg>
        <span class="sr-only">Поиск команды</span>
        <input v-model="query" type="search" placeholder="Поиск команды" class="min-h-11 w-full min-w-0 bg-transparent text-sm text-slate-900 focus:outline-none dark:text-slate-100" />
      </label>
      <div class="flex min-w-0 flex-1 items-center gap-2 md:hidden">
        <MoleculesDropdownSelect
          class="min-w-0 flex-1"
          :model-value="sortKey"
          variant="field"
          title="Сортировать по"
          :options="sortOptions"
          @update:model-value="chooseSort"
        />
        <button
          type="button"
          class="h-11 w-11 shrink-0 rounded-xl border border-slate-300 text-base font-bold text-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 dark:border-slate-700 dark:text-brand-200"
          :aria-label="ascending ? 'Сортировать по убыванию' : 'Сортировать по возрастанию'"
          @click="ascending = !ascending"
        >{{ ascending ? '↑' : '↓' }}</button>
      </div>
    </div>

    <div v-if="visibleRows.length" class="overflow-x-auto overscroll-x-contain touch-manipulation">
      <table class="w-full table-fixed text-[11px] md:min-w-[22rem] md:text-sm">
        <caption class="sr-only">Турнирная статистика команд РФОИ</caption>
        <thead class="border-y border-slate-200 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
          <tr>
            <th
              v-for="column in visibleColumns"
              :key="column.key"
              scope="col"
              :aria-sort="sortKey === column.key ? (ascending ? 'ascending' : 'descending') : undefined"
              :class="[columnWidth[column.key] ?? 'w-6 md:w-14', !isSeason2025 && columnVisibility[column.key]]"
            >
              <button
                type="button"
                :title="column.title"
                :aria-label="column.title"
                :disabled="unavailableColumns.has(column.key)"
                class="flex min-h-11 w-full items-center rounded-md text-[11px] font-semibold transition-colors hover:text-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-500 disabled:cursor-default disabled:opacity-60 dark:hover:text-brand-200 md:gap-1 md:text-xs"
                :class="column.key === 'name' ? 'justify-start pl-1 md:pl-2' : 'justify-center'"
                @click="sortBy(column.key)"
              >
                <span class="min-[431px]:!text-inherit md:hidden" :class="!isSeason2025 && compactStatAccents[column.key]">{{ column.compact }}</span>
                <span class="hidden md:inline">{{ column.label }}</span>
                <span v-if="sortKey === column.key" class="hidden md:inline" aria-hidden="true">{{ ascending ? '↑' : '↓' }}</span>
              </button>
            </th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-200 dark:divide-slate-800">
          <tr
            v-for="{ team, rank } in visibleRows"
            :key="team.id"
            class="cursor-pointer transition-colors even:bg-slate-50/60 hover:bg-brand-50 dark:even:bg-slate-900/50 dark:hover:bg-slate-800/70"
            @click="emit('openTeam', team.id)"
          >
            <td class="pl-2 text-center text-[10px] font-bold tabular-nums md:pl-0 md:text-xs">
              <span class="inline-flex min-h-6 min-w-4 max-w-full items-center justify-center rounded-md md:min-w-6" :class="rank <= 3 ? 'bg-brand-100 text-brand-800 dark:bg-brand-950 dark:text-brand-200' : 'text-slate-500 dark:text-slate-400'">
                {{ rank }}
              </span>
            </td>
            <th scope="row" class="min-w-0 text-left">
              <button
                type="button"
                aria-haspopup="dialog"
                :aria-label="`Статистика и состав команды ${team.name}`"
                :title="team.name"
                class="flex min-h-12 w-full min-w-0 items-center gap-1 rounded-md px-0.5 py-2 text-left font-semibold text-slate-900 hover:text-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-500 dark:text-slate-100 dark:hover:text-brand-200 md:gap-2 md:px-2"
                @click.stop="emit('openTeam', team.id)"
              >
                <AtomsTeamMarkerOrLogo :team-name="team.name" :avatar="team.avatar" size="xs" class="md:!h-6 md:!w-6" aria-hidden="true" />
                <span class="min-w-0 truncate underline decoration-brand-500/50 underline-offset-2">{{ team.name }}</span>
              </button>
            </th>
            <td
              v-for="stat in visibleStats"
              :key="stat.key"
              class="whitespace-nowrap px-0.5 text-center text-[10px] tabular-nums md:px-px md:text-sm"
              :class="[
                team[stat.key] == null ? 'font-semibold text-slate-600 dark:text-slate-400' : rankingTableStatClass(stat.key),
                stat.key === 'points' && 'pr-2 md:pr-0',
                !isSeason2025 && columnVisibility[stat.key],
              ]"
              :title="team[stat.key] == null ? 'Нет данных за сезон' : undefined"
            >
              <span
                :class="!isSeason2025 && stat.key === 'tournament_count' && team[stat.key] != null && [compactStatAccents.tournament_count, 'font-semibold min-[431px]:font-normal min-[431px]:!text-inherit']"
              >{{ team[stat.key] ?? '—' }}</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <p v-else role="status" class="p-6 text-center text-sm text-slate-600 dark:text-slate-300">
      Команды не найдены.
    </p>
  </div>
</template>

<script setup lang="ts">
import type { TeamRankingRow } from '~/types/rankingSeason'
import type { RankingArchiveSeason } from '~/utils/rankingSeasons'
import { teamStatFields as stats } from '~/utils/teamStatFields'
import { rankingStatAppearance, rankingTableStatClass, wideRankingColumnClass } from '~/utils/rankingStats'
import { compareTeamNames, rankTeamsByTrophies } from '~/utils/teamRankings'

const columns = [
  { key: 'rank', label: '№', compact: '№', title: 'Место' },
  { key: 'name', label: 'Команда', compact: 'Команда', title: 'Команда' },
  ...stats,
] as const
type SortKey = (typeof columns)[number]['key']
const columnVisibility: Partial<Record<SortKey, string>> = {
  wins: wideRankingColumnClass,
  draws: wideRankingColumnClass,
  losses: wideRankingColumnClass,
  goal_difference: wideRankingColumnClass,
}
const compactStatAccents: Partial<Record<SortKey, string>> = {
  trophies: rankingStatAppearance('trophies').iconColor,
  tournament_count: rankingStatAppearance('tournament_count').iconColor,
  points: rankingStatAppearance('points').iconColor,
}

const columnWidth: Partial<Record<SortKey, string>> = {
  rank: 'w-7 pl-2 md:w-12 md:pl-0',
  name: 'w-auto',
  goal_difference: 'w-8 md:w-14',
  points: 'w-9 pr-2 md:w-20 md:pr-0',
}

const props = defineProps<{ teams: TeamRankingRow[], season: RankingArchiveSeason | null }>()
const emit = defineEmits<{ openTeam: [id: number] }>()
const isSeason2025 = computed(() => props.season === '2025')
const query = ref('')
const sortKey = ref<SortKey>('trophies')
const ascending = ref(false)
const unavailableColumns = computed(() => new Set<SortKey>(stats
  .filter(({ key }) => props.teams.every(team => team[key] == null))
  .map(({ key }) => key)))
const visibleColumns = computed(() => isSeason2025.value ? columns.filter(({ key }) => !unavailableColumns.value.has(key)) : columns)
const visibleStats = computed(() => isSeason2025.value ? stats.filter(({ key }) => !unavailableColumns.value.has(key)) : stats)
const sortOptions = computed(() => columns
  .filter(({ key }) => !unavailableColumns.value.has(key))
  .map(column => ({ value: column.key, label: column.title })))

const rankedRows = computed(() =>
  rankTeamsByTrophies(props.teams).map((team, index) => ({ team, rank: index + 1 })),
)

const visibleRows = computed(() => {
  const search = query.value.trim().toLowerCase()
  const key = sortKey.value
  const direction = ascending.value ? 1 : -1
  return rankedRows.value
    .filter(({ team }) => team.name.toLowerCase().includes(search))
    .sort((a, b) => {
      if (key === 'rank') return (a.rank - b.rank) * direction
      const result = key === 'name'
        ? compareTeamNames(a.team.name, b.team.name)
        : (a.team[key] ?? 0) - (b.team[key] ?? 0)
      return result * direction || a.rank - b.rank
    })
})

function sortBy(key: SortKey) {
  if (sortKey.value === key) {
    ascending.value = !ascending.value
    return
  }
  sortKey.value = key
  ascending.value = key === 'name' || key === 'rank'
}

function chooseSort(value: string | number) {
  const key = String(value) as SortKey
  if (key === sortKey.value) return
  sortBy(key)
}
</script>
