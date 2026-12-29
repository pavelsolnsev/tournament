<template>
  <div class="-mx-2 min-w-0 overflow-hidden min-[480px]:mx-0 rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900/70">
    <MoleculesRankingToolbar
      v-model:query="query"
      v-model:ascending="ascending"
      placeholder="Поиск игрока"
      :sort-key="sortKey"
      :sort-options="sortOptions"
      @sort="chooseSort"
    />

    <div v-if="visibleRows.length" class="overflow-x-auto overscroll-x-contain touch-manipulation">
      <table class="ranking-table w-full text-xs tabular-nums min-[360px]:text-[13px] md:text-sm">
        <caption class="sr-only">Рейтинг и статистика игроков РФОИ</caption>
        <thead class="border-y border-slate-200 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-950/50 dark:text-slate-300">
          <tr>
            <th
              v-for="column in visibleColumns"
              :key="column.key"
              scope="col"
              :aria-sort="sortKey === column.key ? (ascending ? 'ascending' : 'descending') : undefined"
              :class="[sortKey === column.key && 'bg-emerald-500/10 text-emerald-800 dark:text-emerald-300', !isSeason2025 && extraStats.has(column.key) && wideRankingColumnClass]"
            >
              <button
                type="button"
                :title="column.title"
                :aria-label="column.title"
                :disabled="unavailableColumns.has(column.key)"
                class="flex min-h-11 w-full items-center gap-px rounded-md text-xs font-bold transition-colors hover:text-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-500 disabled:cursor-default disabled:opacity-60 dark:hover:text-brand-200 md:gap-1 md:text-xs"
                :class="column.key === 'name' ? 'justify-start pl-1' : 'justify-center'"
                @click="sortBy(column.key)"
              >
                <span class="min-[501px]:!text-inherit md:hidden" :class="!isSeason2025 && compactStatAccents[column.key]">{{ column.compactLabel }}</span>
                <span class="hidden md:inline">{{ column.label }}</span>
                <span v-if="sortKey === column.key" class="hidden md:inline" aria-hidden="true">{{ ascending ? '↑' : '↓' }}</span>
              </button>
            </th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-200 dark:divide-slate-700/65">
          <tr
            v-for="row in visibleRows"
            :key="row.player.id"
            class="cursor-pointer transition-colors even:bg-slate-50/70 hover:bg-emerald-50 dark:even:bg-slate-800/40 dark:hover:bg-emerald-400/10"
            @click="openPlayer(row.player.id)"
          >
            <td class="text-center text-xs font-bold md:text-sm">
              <span class="inline-flex min-h-6 min-w-5 max-w-full items-center justify-center rounded-md md:min-w-6" :class="row.rank <= 3 ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-400/15 dark:text-emerald-300' : 'text-slate-600 dark:text-slate-300'">
                <span class="whitespace-nowrap">{{ row.rank }}</span>
              </span>
            </td>
            <th scope="row" class="max-w-0 text-left">
              <button
                type="button"
                class="flex min-h-12 w-full min-w-0 items-center gap-1.5 rounded-md py-2 text-left font-semibold text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-500 dark:text-slate-100 md:gap-2 md:px-1"
                :title="row.label"
                aria-haspopup="dialog"
                @click.stop="openPlayer(row.player.id)"
              >
                <AtomsPlayerAvatar
                  :photo="row.player.photo"
                  :fallback-name="row.label"
                  size="sm"
                  aria-hidden="true"
                  class="!size-5 min-[375px]:!size-6 md:!size-7 max-[374px]:[&>span]:!text-[8px]"
                />
                <span class="min-w-0 truncate text-[13px] leading-tight min-[375px]:text-sm">{{ row.label }}</span>
              </button>
            </th>
            <td
              v-for="stat in visibleStats"
              :key="stat.key"
              class="whitespace-nowrap text-center"
              :class="[rankingTableStatClass(stat.key), !isSeason2025 && extraStats.has(stat.key) && wideRankingColumnClass]"
            >
              <span
                :class="!isSeason2025 && (!archive || row.player[stat.key] != null) && compactStatAccents[stat.key] && [compactStatAccents[stat.key], 'font-semibold min-[501px]:font-normal min-[501px]:!text-inherit']"
              >{{ archive && row.player[stat.key] == null ? '—' : numericValue(row.player[stat.key]) }}</span>
            </td>
            <td class="text-center" :class="rankingTableStatClass('rating')">
              <span class="inline-grid items-center whitespace-nowrap" :class="!archive && 'grid-cols-[0.85em_auto_0.85em] gap-0.5'">
                <span :class="!archive && 'col-start-2'">{{ ratingCellText(row.player.rating) }}</span>
                <AtomsRatingTrend v-if="!archive" :trend="row.player.ratingTrend" class="col-start-3" />
              </span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <p v-else role="status" class="p-6 text-center text-sm text-slate-600 dark:text-slate-300">
      {{ rankedRows.length ? 'Игроки не найдены.' : archive ? 'Пока нет игроков со статистикой.' : `Старт сезона — ${currentSeasonStartLabel}` }}
    </p>
  </div>

  <OrganismsPlayersDetailsDialog
    :player-id="selectedPlayerId"
    :players="players"
    :archive="archive"
    shared-veil
    @close="closePlayer"
    @refresh="emit('refreshPlayers')"
  />
</template>

<script setup lang="ts">
import { displayPlayerLabelWithoutRating, formatPlayerRatingDisplay, matchesPlayerSearch } from '~/composables/usePlayerDisplay'
import type { RankingSeasonData } from '~/types/rankingSeason'
import type { Player } from '~/types/tournament'
import { currentSeasonStartLabel, rankingSeasonQuery } from '~/utils/rankingSeasons'
import { rankingStatAppearance, rankingTableStatClass, wideRankingColumnClass } from '~/utils/rankingStats'

const stats = [
  { key: 'gamesPlayed', label: 'Игры', compactLabel: 'И', title: 'Игры' },
  { key: 'wins', label: 'Поб', compactLabel: 'В', title: 'Победы' },
  { key: 'draws', label: 'Нич', compactLabel: 'Н', title: 'Ничьи' },
  { key: 'losses', label: 'Пор', compactLabel: 'П', title: 'Поражения' },
  { key: 'goals', label: 'Голы', compactLabel: 'Г', title: 'Голы' },
  { key: 'assists', label: 'Асс', compactLabel: 'А', title: 'Передачи' },
  { key: 'saves', label: 'Сейвы', compactLabel: 'С', title: 'Сейвы' },
  { key: 'mvp', label: 'MVP', compactLabel: 'M', title: 'MVP' },
] as const

const columns = [
  { key: 'rank', label: '№', compactLabel: '№', title: 'Место' },
  { key: 'name', label: 'Игрок', compactLabel: 'Игрок', title: 'Игрок' },
  ...stats,
  { key: 'rating', label: 'Рейтинг', compactLabel: 'Р', title: 'Рейтинг' },
] as const

type SortKey = (typeof columns)[number]['key']
const extraStats = new Set<SortKey>(['gamesPlayed', 'wins', 'draws', 'losses'])
const compactStatAccents: Partial<Record<SortKey, string>> = {
  goals: rankingStatAppearance('goals').iconColor,
  assists: rankingStatAppearance('assists').iconColor,
  saves: rankingStatAppearance('saves').iconColor,
}

const props = withDefaults(defineProps<{ players: Player[], archive?: RankingSeasonData }>(), { archive: undefined })
const emit = defineEmits<{ refreshPlayers: [] }>()
const route = useRoute()
const isSeason2025 = computed(() => props.archive?.season === '2025')
const query = ref('')
const sortKey = ref<SortKey>('rating')
const ascending = ref(false)
const selectedPlayerId = ref<number | null>(null)
const collator = new Intl.Collator('ru', { sensitivity: 'base', numeric: true })
const unavailableColumns = computed(() => new Set<SortKey>(props.archive
  ? stats.filter(({ key }) => props.players.every(player => player[key] == null)).map(({ key }) => key)
  : []))
const visibleColumns = computed(() => isSeason2025.value ? columns.filter(({ key }) => !unavailableColumns.value.has(key)) : columns)
const visibleStats = computed(() => isSeason2025.value ? stats.filter(({ key }) => !unavailableColumns.value.has(key)) : stats)
const sortOptions = computed(() => columns
  .filter(({ key }) => !unavailableColumns.value.has(key))
  .map(column => ({ value: column.key, label: column.title })))

function numericValue(value: unknown): number {
  const number = Number(value)
  return Number.isFinite(number) ? number : 0
}

function ratingCellText(rating: Player['rating']): string {
  if (rating == null || !Number.isFinite(Number(rating))) return '—'
  return formatPlayerRatingDisplay(Number(rating))
}

const rankedRows = computed(() =>
  props.players
    .filter(player => numericValue(player.rating) !== 0 || stats.some(({ key }) => numericValue(player[key]) !== 0))
    .map(player => ({ player, label: displayPlayerLabelWithoutRating(player) }))
    .sort((a, b) =>
      numericValue(b.player.rating) - numericValue(a.player.rating) ||
      collator.compare(a.label, b.label) ||
      a.player.id - b.player.id,
    )
    .map((row, index) => ({ ...row, rank: index + 1 })),
)

const visibleRows = computed(() => {
  const key = sortKey.value
  const direction = ascending.value ? 1 : -1
  return rankedRows.value
    .filter(({ player }) => matchesPlayerSearch(player, query.value))
    .sort((a, b) => {
      if (key === 'rank') return (a.rank - b.rank) * direction
      const result = key === 'name'
        ? collator.compare(a.label, b.label)
        : numericValue(a.player[key]) - numericValue(b.player[key])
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

function openPlayer(id: number) {
  navigateTo({ path: '/players', query: { ...rankingSeasonQuery(props.archive?.season), player: String(id) } })
}

function closePlayer() {
  selectedPlayerId.value = null
  if (route.query.player != null) navigateTo({ path: '/players', query: rankingSeasonQuery(props.archive?.season) }, { replace: true })
}

watch(() => route.query.player, value => {
  selectedPlayerId.value = routeQueryId(value)
}, { immediate: true })
</script>
