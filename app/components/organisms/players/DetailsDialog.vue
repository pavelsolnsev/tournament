<template>
  <Teleport to="body">
    <dialog
      ref="playerDialog"
      aria-labelledby="ranking-player-title"
      aria-modal="true"
      class="ranking-dialog app-modal-viewport app-modal-layout z-50 border-0 bg-transparent shadow-none"
      :class="sharedVeil ? 'backdrop:bg-transparent' : 'backdrop:bg-slate-950/65 backdrop:backdrop-blur-sm'"
      @keydown.escape.prevent="close"
      @cancel.prevent="close"
      @click.self="close"
    >
      <MoleculesDirectoryCardFrame v-if="selectedRow" class="flex max-h-full w-full max-w-[30rem] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white font-sans text-slate-900 shadow-2xl dark:border-white/15 dark:bg-[#172333] dark:text-slate-50">
        <header class="relative isolate shrink-0 overflow-hidden border-b border-slate-200 bg-gradient-to-br from-emerald-50 to-slate-50 px-4 py-4 dark:border-white/10 dark:from-[#203b40] dark:to-[#1b293c] min-[400px]:p-5">
          <AtomsRankingStatIcon icon="pitch" class="pointer-events-none absolute -right-16 top-1/2 -z-10 h-48 w-48 -translate-y-1/2 -rotate-12 text-emerald-900/10 opacity-60 dark:text-emerald-100/10 min-[400px]:-right-8 min-[400px]:opacity-100 [&_path]:[vector-effect:non-scaling-stroke]" />
          <div class="grid min-w-0 grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 min-[400px]:gap-x-4">
            <AtomsPlayerAvatar :photo="selectedRow.player.photo" :fallback-name="selectedRow.player.name || selectedRow.label" size="lg" aria-hidden="true" class="!bg-[#cee5df] !text-[#235249] !ring-black/10 dark:!bg-[#294b4c] dark:!text-emerald-100 dark:!ring-white/20" />
            <div class="min-w-0">
              <h2 id="ranking-player-title" class="line-clamp-2 break-words pr-8 text-xl font-semibold leading-tight tracking-tight min-[400px]:text-2xl min-[400px]:leading-tight" :title="selectedRow.label">{{ selectedRow.label }}</h2>
              <p v-if="selectedRow.player.name && selectedRow.player.name !== selectedRow.label" class="mt-1 truncate pr-8 text-sm leading-tight text-slate-600 dark:text-slate-300" :title="selectedRow.player.name">{{ selectedRow.player.name }}</p>
            <div v-if="selectedRow.hasProfile" class="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium leading-5 tabular-nums text-slate-600 dark:text-slate-300">
                <span v-if="selectedRow.rank" class="whitespace-nowrap">{{ selectedRow.rank }}-е место</span>
                <span class="inline-flex items-center gap-1 whitespace-nowrap text-cyan-800 dark:text-cyan-300">
                  Рейтинг
                  <AtomsPlayerRatingBadge :rating="formatPlayerRatingLabel(selectedRow.player.rating) ?? '—'">
                    <AtomsRatingTrend :trend="selectedRow.player.ratingTrend" />
                  </AtomsPlayerRatingBadge>
                </span>
              </div>
            </div>
            <button type="button" aria-label="Закрыть карточку игрока" class="absolute right-2 top-2 flex h-11 w-11 items-center justify-center rounded-full text-slate-600 transition-colors hover:text-slate-950 focus:outline-none dark:text-slate-300 dark:hover:text-white min-[400px]:right-4 min-[400px]:top-4" @click="close">
              <span class="flex h-7 w-7 items-center justify-center rounded-full bg-white/75 ring-1 ring-black/10 dark:bg-[#263846] dark:ring-white/15" aria-hidden="true">
                <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"><path d="m7 7 10 10M17 7 7 17" /></svg>
              </span>
            </button>
          </div>
        </header>
        <div class="min-h-0 overflow-y-auto overscroll-contain">
          <div v-if="playerTeams.length" class="flex flex-col gap-2 bg-gradient-to-br from-emerald-50 to-slate-50 px-4 py-3 dark:from-[#203b40] dark:to-[#1b293c] min-[400px]:px-5">
            <NuxtLink
              v-for="team in playerTeams"
              :key="team.id"
              :to="teamTarget(team.id)"
              class="group flex min-h-11 min-w-0 items-center gap-3 rounded-xl bg-white/80 py-1.5 pl-1.5 pr-3 ring-1 ring-black/10 transition-colors hover:bg-white focus:outline-none dark:bg-[#263846] dark:ring-white/10 dark:hover:bg-[#314556]"
              @click.capture="openDirectoryCard($event, teamTarget(team.id))"
            >
              <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white ring-1 ring-black/5 dark:bg-[#1b293c] dark:ring-white/10">
                <AtomsTeamMarkerOrLogo :team-name="team.name" :avatar="team.avatar" size="md" aria-hidden="true" />
              </span>
              <span class="min-w-0 flex-1">
                <span class="block text-[11px] font-medium leading-none text-slate-500 dark:text-slate-400">Команда</span>
                <span class="mt-0.5 block truncate text-sm font-semibold leading-tight text-slate-900 dark:text-white">{{ team.name }}</span>
              </span>
              <svg class="h-4 w-4 shrink-0 text-slate-400 transition-colors group-hover:text-slate-700 dark:text-slate-500 dark:group-hover:text-slate-200" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6" /></svg>
            </NuxtLink>
          </div>
          <MoleculesRankingStatsGrid v-if="selectedRow.hasProfile" :stats="selectedStats" aria-label="Статистика игрока" class="px-3 py-2 min-[400px]:px-6" />
          <p v-else class="px-4 py-3 text-sm text-slate-600 dark:text-slate-300 min-[400px]:px-6">Статистика игрока недоступна.</p>
          <footer v-if="canManagePlayers" class="flex justify-end border-t border-slate-200 px-4 py-3 dark:border-white/10 min-[400px]:px-6">
            <AtomsPrimaryButton variant="muted" size="md" aria-haspopup="dialog" @click="editing = true">
              Редактировать
            </AtomsPrimaryButton>
          </footer>
        </div>
      </MoleculesDirectoryCardFrame>
    </dialog>
  </Teleport>
  <OrganismsPlayerEditDialog
    v-if="showEditor && selectedRow"
    :key="selectedRow.player.id"
    :player="selectedRow.player"
    @close="closeEditor"
    @saved="emit('refresh')"
  />
</template>

<script setup lang="ts">
import { formatPlayerRatingLabel, getPlayerDisplayName } from '~/composables/usePlayerDisplay'
import type { RankingSeasonData } from '~/types/rankingSeason'
import type { Player } from '~/types/tournament'
import { rankingSeasonQuery } from '~/utils/rankingSeasons'

const popupStats = [
  { key: 'wins', title: 'Победы' },
  { key: 'draws', title: 'Ничьи' },
  { key: 'losses', title: 'Поражения' },
  { key: 'gamesPlayed', title: 'Игры' },
  { key: 'goals', title: 'Голы' },
  { key: 'assists', title: 'Передачи' },
  { key: 'saves', title: 'Сейвы' },
  { key: 'mvp', title: 'MVP' },
] as const

const props = withDefaults(defineProps<{
  playerId: number | null
  players: Player[]
  fallbackPlayer?: Pick<Player, 'id' | 'name' | 'photo'>
  sharedVeil?: boolean
  archive?: RankingSeasonData
}>(), {
  sharedVeil: false,
  archive: undefined,
  fallbackPlayer: undefined,
})

const emit = defineEmits<{ close: [], refresh: [] }>()
const { openDirectoryCard } = useDirectoryCardTransition()
const { adminRole } = useAdminAuth()
const editing = ref(false)
const getCurrentPlayerTeams = props.archive ? null : usePlayerTeams()
const collator = new Intl.Collator('ru', { sensitivity: 'base', numeric: true })
const playerDialog = useTemplateRef<HTMLDialogElement>('playerDialog')

function numericValue(value: unknown): number {
  const number = Number(value)
  return Number.isFinite(number) ? number : 0
}

const selectedRow = computed<{ player: Player; label: string; rank: number | null; hasProfile: boolean } | null>(() => {
  const id = props.playerId
  if (id == null) return null
  const player = props.players.find(item => item.id === id)
  if (!player) {
    const fallback = props.fallbackPlayer
    if (fallback?.id !== id) return null
    const { name, photo } = fallback
    return { player: { id, name, photo, username: null }, label: name || '—', rank: null, hasProfile: false }
  }
  const ranked = props.players
    .filter(player => numericValue(player.rating) !== 0 || popupStats.some(({ key }) => numericValue(player[key]) !== 0))
    .map(player => ({ player, label: getPlayerDisplayName(player) || '—' }))
    .sort((a, b) =>
      numericValue(b.player.rating) - numericValue(a.player.rating) ||
      collator.compare(a.label, b.label) ||
      a.player.id - b.player.id,
    )
    .findIndex(row => row.player.id === id)
  return { player, label: getPlayerDisplayName(player) || '—', rank: ranked < 0 ? null : ranked + 1, hasProfile: true }
})

const canManagePlayers = computed(() => selectedRow.value?.hasProfile && !props.archive && adminRole.value === 'full')
const showEditor = computed(() => canManagePlayers.value && editing.value)

const playerTeams = computed(() => {
  const id = selectedRow.value?.player.id
  if (id == null) return []
  if (props.archive) return props.archive.teams.filter(team => team.roster.some(member => member.playerId === id))
  return getCurrentPlayerTeams?.(id) ?? []
})

const selectedStats = computed(() => {
  const player = selectedRow.value?.player
  if (!player) return []
  return popupStats
    .map(({ key, title }) => ({
      key,
      label: key === 'assists' ? 'Ассисты' : title,
      value: props.archive ? player[key] ?? null : numericValue(player[key]),
    }))
    .filter(({ value }) => props.archive?.season !== '2025' || value != null)
})

function teamTarget(id: number) {
  return { path: '/teams', query: { ...rankingSeasonQuery(props.archive?.season), team: String(id) } }
}

function close() {
  editing.value = false
  emit('close')
}

async function closeEditor() {
  editing.value = false
  await nextTick()
  playerDialog.value?.querySelector<HTMLButtonElement>('footer button')?.focus()
}

function syncPlayerDialog(visible: boolean) {
  const dialog = playerDialog.value
  if (!dialog || dialog.open === visible) return
  if (visible) {
    if (typeof dialog.showModal === 'function') dialog.showModal()
    else dialog.setAttribute('open', '')
    return
  }
  if (typeof dialog.close === 'function') dialog.close()
  else dialog.removeAttribute('open')
}

watch(selectedRow, row => {
  if (!row && props.playerId != null && props.players.length) close()
})

watch(() => Boolean(selectedRow.value) && !showEditor.value, syncPlayerDialog, { flush: 'post', immediate: true })
onMounted(() => syncPlayerDialog(Boolean(selectedRow.value) && !showEditor.value))
</script>

<style scoped>
.ranking-dialog:not([open]) {
  display: none;
}
</style>
