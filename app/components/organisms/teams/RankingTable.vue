<template>
  <div class="-mx-2 min-w-0 overflow-hidden min-[480px]:mx-0 rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900/70">
    <MoleculesRankingToolbar
      v-model:query="query"
      v-model:ascending="ascending"
      placeholder="Поиск команды"
      :sort-key="sortKey"
      :sort-options="sortOptions"
      @sort="chooseSort"
    />

    <div v-if="visibleRows.length" class="overflow-x-auto overscroll-x-contain touch-manipulation">
      <table class="ranking-table w-full text-xs tabular-nums min-[360px]:text-[13px] md:text-sm">
        <caption class="sr-only">Турнирная статистика команд РФОИ</caption>
        <thead class="border-y border-slate-200 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-950/50 dark:text-slate-300">
          <tr>
            <th
              v-for="column in visibleColumns"
              :key="column.key"
              scope="col"
              :aria-sort="sortKey === column.key ? (ascending ? 'ascending' : 'descending') : undefined"
              :class="[sortKey === column.key && 'bg-emerald-500/10 text-emerald-800 dark:text-emerald-300', !isSeason2025 && columnVisibility[column.key]]"
            >
              <button
                type="button"
                :title="column.title"
                :aria-label="column.title"
                :disabled="unavailableColumns.has(column.key)"
                class="flex min-h-11 w-full items-center rounded-md text-xs font-bold transition-colors hover:text-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-500 disabled:cursor-default disabled:opacity-60 dark:hover:text-brand-200 md:gap-1 md:text-xs"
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
        <tbody class="divide-y divide-slate-200 dark:divide-slate-700/65">
          <tr
            v-for="{ team, rank } in visibleRows"
            :key="team.id"
            class="cursor-pointer transition-colors even:bg-slate-50/70 hover:bg-emerald-50 dark:even:bg-slate-800/40 dark:hover:bg-emerald-400/10"
            @click="emit('openTeam', team.id)"
          >
            <td class="text-center text-xs font-bold md:text-sm">
              <span class="inline-flex min-h-6 min-w-5 max-w-full items-center justify-center rounded-md md:min-w-6" :class="rank <= 3 ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-400/15 dark:text-emerald-300' : 'text-slate-600 dark:text-slate-300'">
                {{ rank }}
              </span>
            </td>
            <th scope="row" class="max-w-0 text-left">
              <button
                type="button"
                aria-haspopup="dialog"
                :aria-label="`Статистика и состав команды ${team.name}`"
                :title="team.name"
                class="flex min-h-12 w-full min-w-0 items-center gap-1.5 rounded-md py-2 text-left font-semibold text-slate-900 hover:text-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-500 dark:text-slate-100 dark:hover:text-brand-200 md:gap-2 md:px-2"
                @click.stop="emit('openTeam', team.id)"
              >
                <AtomsTeamMarkerOrLogo :team-name="team.name" :avatar="team.avatar" size="sm" class="md:!size-7" aria-hidden="true" />
                <span class="line-clamp-2 min-w-0 text-[13px] leading-tight [overflow-wrap:anywhere] min-[375px]:text-sm">{{ team.name }}</span>
              </button>
            </th>
            <td
              v-for="stat in visibleStats"
              :key="stat.key"
              class="whitespace-nowrap text-center"
              :class="[
                team[stat.key] == null ? 'font-semibold text-slate-600 dark:text-slate-400' : rankingTableStatClass(stat.key),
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
