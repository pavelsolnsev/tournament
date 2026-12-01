<template>
  <div class="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-950">
    <div class="flex flex-wrap items-center gap-3 p-3 sm:p-4">
      <label class="flex min-w-0 flex-1 basis-full items-center gap-2 rounded-xl border border-slate-300 px-3 text-slate-500 focus-within:border-brand-500 dark:border-slate-700 dark:text-slate-400 sm:basis-auto">
        <svg class="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
          <circle cx="11" cy="11" r="6" /><path d="m16 16 4 4" />
        </svg>
        <span class="sr-only">Поиск игрока</span>
        <input v-model="query" type="search" placeholder="Поиск игрока" class="min-h-11 w-full min-w-0 bg-transparent text-sm text-slate-900 focus:outline-none dark:text-slate-100" />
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
        <caption class="sr-only">Рейтинг и статистика игроков РФОИ</caption>
        <thead class="border-y border-slate-200 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
          <tr>
            <th
              v-for="column in visibleColumns"
              :key="column.key"
              scope="col"
              :aria-sort="sortKey === column.key ? (ascending ? 'ascending' : 'descending') : undefined"
              :class="[columnClass(column.key), !isSeason2025 && extraStats.has(column.key) && wideRankingColumnClass]"
            >
              <button
                type="button"
                :title="column.title"
                :aria-label="column.title"
                :disabled="unavailableColumns.has(column.key)"
                class="flex min-h-11 w-full items-center gap-px rounded-md text-[11px] font-semibold transition-colors hover:text-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-500 disabled:cursor-default disabled:opacity-60 dark:hover:text-brand-200 md:gap-1 md:text-xs"
                :class="column.key === 'name' ? 'justify-start pl-1' : 'justify-center'"
                @click="sortBy(column.key)"
              >
                <span class="min-[431px]:!text-inherit md:hidden" :class="!isSeason2025 && compactStatAccents[column.key]">{{ column.compactLabel }}</span>
                <span class="hidden md:inline">{{ column.label }}</span>
                <span v-if="sortKey === column.key" class="hidden text-[9px] md:inline md:text-xs" aria-hidden="true">{{ ascending ? '↑' : '↓' }}</span>
              </button>
            </th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-200 dark:divide-slate-800">
          <tr
            v-for="row in visibleRows"
            :key="row.player.id"
            class="cursor-pointer transition-colors even:bg-slate-50/60 hover:bg-brand-50 dark:even:bg-slate-900/50 dark:hover:bg-slate-800/70"
            @click="openPlayer(row.player.id)"
          >
            <td class="pl-2 text-center text-[10px] font-bold tabular-nums md:pl-0 md:text-xs">
              <span class="inline-flex min-h-6 min-w-4 max-w-full items-center justify-center rounded-md md:min-w-6" :class="row.rank <= 3 ? 'bg-brand-100 text-brand-800 dark:bg-brand-950 dark:text-brand-200' : 'text-slate-500 dark:text-slate-400'">
                <span class="whitespace-nowrap">{{ row.rank }}</span>
              </span>
            </td>
            <th scope="row" class="min-w-0 text-left">
              <button
                type="button"
                class="flex min-h-12 w-full min-w-0 items-center gap-1 rounded-md px-0.5 text-left font-semibold text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-500 dark:text-slate-100 md:gap-2 md:px-1"
                :title="row.label"
                aria-haspopup="dialog"
                @click.stop="openPlayer(row.player.id)"
              >
                <AtomsPlayerAvatar
                  :photo="row.player.photo"
                  :fallback-name="row.player.name"
                  size="sm"
                  aria-hidden="true"
                  class="!h-4 !w-4 shrink-0 md:!h-7 md:!w-7"
                />
                <span class="min-w-0 truncate">{{ row.label }}</span>
              </button>
            </th>
            <td
              v-for="stat in visibleStats"
              :key="stat.key"
              class="whitespace-nowrap px-0.5 text-center text-[10px] tabular-nums md:px-px md:text-sm"
              :class="[rankingTableStatClass(stat.key), !isSeason2025 && extraStats.has(stat.key) && wideRankingColumnClass]"
            >
              <span
                :class="!isSeason2025 && (!archive || row.player[stat.key] != null) && compactStatAccents[stat.key] && [compactStatAccents[stat.key], 'font-semibold min-[431px]:font-normal min-[431px]:!text-inherit']"
              >{{ archive && row.player[stat.key] == null ? '—' : numericValue(row.player[stat.key]) }}</span>
            </td>
            <td class="pr-1.5 text-right text-[10px] tabular-nums md:pr-2 md:text-sm" :class="rankingTableStatClass('rating')">
              <span class="inline-grid grid-cols-[auto_0.85em] items-center gap-1 whitespace-nowrap">
                <span>{{ ratingCellText(row.player.rating) }}</span>
                <AtomsRatingTrend :trend="row.player.ratingTrend" />
              </span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <p v-else role="status" class="p-6 text-center text-sm text-slate-600 dark:text-slate-300">
      {{ rankedRows.length ? 'Игроки не найдены.' : 'Пока нет игроков со статистикой.' }}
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
import { formatPlayerRatingDisplay, getPlayerDisplayName } from '~/composables/usePlayerDisplay'
import type { RankingSeasonData } from '~/types/rankingSeason'
import type { Player } from '~/types/tournament'
import { rankingSeasonQuery } from '~/utils/rankingSeasons'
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

function columnClass(key: SortKey): string {
  if (key === 'rank') return 'w-7 pl-2 md:w-12 md:pl-0'
  if (key === 'name') return ''
  if (key === 'rating') return 'w-12 pr-2 md:w-24 md:pr-0'
  return 'w-6 md:w-14'
}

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
    .map(player => ({ player, label: getPlayerDisplayName(player) || '—' }))
    .sort((a, b) =>
      numericValue(b.player.rating) - numericValue(a.player.rating) ||
      collator.compare(a.label, b.label) ||
      a.player.id - b.player.id,
    )
    .map((row, index) => ({ ...row, rank: index + 1 })),
)

const visibleRows = computed(() => {
  const search = query.value.trim().toLowerCase()
  const key = sortKey.value
  const direction = ascending.value ? 1 : -1
  return rankedRows.value
    .filter(({ player, label }) => [label, player.name, player.username].some(value => value?.toLowerCase().includes(search)))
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
