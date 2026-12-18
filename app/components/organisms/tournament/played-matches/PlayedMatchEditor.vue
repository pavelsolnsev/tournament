<template>
  <div class="border-t border-slate-200 dark:border-slate-700">
    <div class="flex items-center justify-center gap-3 bg-slate-50 px-2 py-2 dark:bg-slate-900/50">
      <span class="text-xs font-semibold text-slate-600 dark:text-slate-300">Новый счёт</span>
      <span class="rounded-lg px-3 py-1 text-lg font-bold tabular-nums ring-1 ring-inset" :class="draftScorePillClass" aria-live="polite">
        {{ draftHomeGoals }} : {{ draftAwayGoals }}
      </span>
    </div>
    <div class="lineups grid grid-cols-1 divide-y divide-slate-200 dark:divide-slate-700">
      <MoleculesTournamentMatchTeamPlayers
        v-for="team in teams"
        :key="team.side"
        :name="team.name"
        :marker="teamMarker(team.name)"
        :players="team.players"
        :stats="team.stats"
        :active-id="activePlayer?.side === team.side ? activePlayer.id : undefined"
        editable
        @select="toggleEditPlayer(team.side, $event)"
      >
        <template #controls="{ playerId }">
          <div class="grid gap-1 bg-slate-50 px-2 pb-2 dark:bg-slate-700/40">
            <div
              v-for="field in fields"
              :key="field.key"
              class="flex min-w-0 items-center gap-2 rounded-lg bg-white px-1 text-sm font-semibold text-slate-800 dark:bg-slate-900/60 dark:text-slate-100"
            >
              <span class="ml-1 flex min-w-0 flex-1 items-center gap-2 text-xs">
                <AtomsRankingStatIcon v-if="'icon' in field" :icon="field.icon" :class="field.iconColor" />
                <span v-else class="mx-0.5 h-3.5 w-2.5 shrink-0 -rotate-6 rounded-sm ring-1 ring-inset ring-black/10" :class="field.color" />
                {{ field.label }}
              </span>
              <button
                type="button"
                class="counter"
                :aria-label="`Уменьшить — ${field.label}`"
                :disabled="saving || !team.stats[playerId]?.[field.key]"
                @click="changeStat(team.stats, playerId, field.key, -1)"
              >−</button>
              <span class="min-w-5 text-center tabular-nums">{{ team.stats[playerId]?.[field.key] ?? 0 }}</span>
              <button
                type="button"
                class="counter"
                :aria-label="`Увеличить — ${field.label}`"
                :disabled="saving"
                @click="changeStat(team.stats, playerId, field.key, 1)"
              >+</button>
            </div>
          </div>
        </template>
      </MoleculesTournamentMatchTeamPlayers>
    </div>

    <p v-if="props.updateArchiveMatch" class="px-3 py-2 text-xs text-slate-600 dark:text-slate-300">Правка обновит протокол и итоги этого турнира. В общем рейтинге используются уже начисленные баллы.</p>
    <p v-if="saveError" role="alert" class="px-3 py-2 text-sm text-red-700 dark:text-red-300">{{ saveError }}</p>
    <!-- Сохранить / Отмена — h-11 = единая высота с основными кнопками сайта -->
    <div class="flex items-center gap-2 border-t border-slate-200 px-3 py-2.5 dark:border-slate-800/60">
      <button
        type="button"
        class="inline-flex h-11 items-center rounded-xl bg-emerald-500 px-3 text-sm sm:px-5 font-semibold text-white
               transition-colors md:hover:bg-emerald-600 active:bg-emerald-700
               focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50
               dark:text-slate-900 dark:md:hover:bg-emerald-400 dark:active:bg-emerald-600"
        :disabled="saving"
        @click="save"
      >
        {{ saving ? 'Сохраняем…' : 'Сохранить' }}
      </button>
      <button
        type="button"
        class="inline-flex h-11 items-center rounded-xl bg-slate-200 px-3 text-sm sm:px-5 font-medium text-slate-700
               transition-colors md:hover:bg-slate-300
               focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400/40
               dark:bg-slate-700 dark:text-slate-300 dark:md:hover:bg-slate-600 dark:focus-visible:ring-slate-500/40"
        :disabled="saving"
        @click="emit('cancel')"
      >
        Отмена
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Player } from '~/types/tournament'
import type { PlayedMatch, PlayerMatchStats, Side, StatKey } from '~/composables/tournament-standings/types'
import { useTeamColors } from '~/composables/useTeamColors'
import { resolveTeamColorIndex } from '~/utils/teamNames'
import { rosterCards, rosterFields } from '~/utils/rosterStats'
import { stripRatingFromDisplayLabel } from '~/composables/usePlayerDisplay'
import MoleculesTournamentMatchTeamPlayers from '~/components/molecules/tournament/MatchTeamPlayers.vue'
import { archiveMatchScore, archiveSideStats, type UpdateArchiveMatch } from '~/utils/archiveMatchStats'
import { computed, ref } from 'vue'

type DraftState = {
  homeStats: Record<number, PlayerMatchStats>
  awayStats: Record<number, PlayerMatchStats>
}
// Это черновик матча без явных голов — они считаются из stats игроков.

const props = withDefaults(
  defineProps<{
    match: PlayedMatch
    teamMarker: (teamName: string) => string
    teamColorByName?: Record<string, number>
    playersByTeam: (teamName: string) => Player[]
    displayPlayerLabel: (player: Player) => string
    updateArchiveMatch?: UpdateArchiveMatch
    updatePlayedMatch: (
      matchNumber: number,
      homeGoals: number,
      awayGoals: number,
      homeStats: Record<number, PlayerMatchStats>,
      awayStats: Record<number, PlayerMatchStats>,
    ) => void
  }>(),
  { teamColorByName: () => ({}), updateArchiveMatch: undefined },
)

const emit = defineEmits<{
  cancel: []
}>()

const fields = [...rosterFields, ...rosterCards]
const activePlayer = ref<{ side: Side; id: number } | null>(null)

// Черновик матча — глубокая копия stats.
const draft = ref<DraftState>({
  homeStats: props.updateArchiveMatch ? archiveSideStats(props.match.homeStats, props.match.homePlayers) : deepCopyStats(props.match.homeStats),
  awayStats: props.updateArchiveMatch ? archiveSideStats(props.match.awayStats, props.match.awayPlayers) : deepCopyStats(props.match.awayStats),
})

// Голы команд считаются автоматически из голов игроков — не нужно вводить вручную.
const draftHomeGoals = computed(() =>
  props.updateArchiveMatch
    ? archiveMatchScore(props.match.homeGoals, archiveSideStats(props.match.homeStats, props.match.homePlayers), draft.value.homeStats)
    : Object.values(draft.value.homeStats).reduce((s, st) => s + st.goals, 0),
)
const draftAwayGoals = computed(() =>
  props.updateArchiveMatch
    ? archiveMatchScore(props.match.awayGoals, archiveSideStats(props.match.awayStats, props.match.awayPlayers), draft.value.awayStats)
    : Object.values(draft.value.awayStats).reduce((s, st) => s + st.goals, 0),
)

const { getMatchScorePillClass } = useTeamColors()

// Черновой счёт подкрашиваем так же, как зафиксированный — видно, кто ведёт.
const draftScorePillClass = computed(() =>
  getMatchScorePillClass(
    draftHomeGoals.value,
    draftAwayGoals.value,
    props.match.homeTeam,
    props.match.awayTeam,
    (name) => resolveTeamColorIndex(name, props.teamColorByName, 0),
  ),
)

function editablePlayers(side: Side) {
  const match = props.match
  const team = props.playersByTeam(match[`${side}Team`])
  if (!props.updateArchiveMatch) return team
  const opposite = side === 'home' ? 'away' : 'home'
  const own = archiveSideStats(match[`${side}Stats`], match[`${side}Players`])
  const opponents = archiveSideStats(match[`${opposite}Stats`], match[`${opposite}Players`])
  const result = new Map(team.filter(player => !Object.hasOwn(opponents, player.id) || Object.hasOwn(own, player.id))
    .map(player => [player.id, player]))
  for (const id of Object.keys(own).map(Number)) {
    const marked = match[`${side}Players`]?.find(player => player.playerId === id)
    if (!result.has(id)) result.set(id, { id, name: marked?.name ?? `Игрок #${id}`, username: null })
  }
  return [...result.values()]
}

const teams = computed(() => (['home', 'away'] as const).map(side => ({
  side,
  name: props.match[`${side}Team`],
  stats: draft.value[`${side}Stats`],
  players: editablePlayers(side).map(player => ({
    id: player.id,
    name: stripRatingFromDisplayLabel(props.displayPlayerLabel(player)),
    photo: player.photo,
  })),
})))
const saving = ref(false)
const saveError = ref('')

function toggleEditPlayer(side: Side, id: number) {
  activePlayer.value = activePlayer.value?.side === side && activePlayer.value.id === id ? null : { side, id }
}

function deepCopyStats(stats: Record<number, PlayerMatchStats>): Record<number, PlayerMatchStats> {
  const copy: Record<number, PlayerMatchStats> = {}
  for (const [id, s] of Object.entries(stats)) {
    copy[Number(id)] = { ...s }
  }
  return copy
}
// Это копирует stats, чтобы черновик не трогал оригинал.

function changeStat(statsRecord: Record<number, PlayerMatchStats>, playerId: number, key: StatKey, delta: number) {
  if (saving.value) return
  const current = statsRecord[playerId] ?? { goals: 0, assists: 0, saves: 0, yellows: 0, reds: 0 }
  statsRecord[playerId] = { ...current, [key]: Math.max(0, (current[key] ?? 0) + delta) }
}
// Это меняет счётчик и не даёт уйти ниже 0.

async function save() {
  if (saving.value) return
  if (props.updateArchiveMatch) {
    saving.value = true
    saveError.value = ''
    try {
      await props.updateArchiveMatch(props.match, draft.value.homeStats, draft.value.awayStats)
      emit('cancel')
    } catch (error) {
      saveError.value = (error as { data?: { data?: { message?: string } } }).data?.data?.message
        ?? 'Не удалось сохранить статистику. Попробуйте ещё раз.'
    } finally {
      saving.value = false
    }
    return
  }
  props.updatePlayedMatch(
    props.match.matchNumber,
    draftHomeGoals.value,
    draftAwayGoals.value,
    draft.value.homeStats,
    draft.value.awayStats,
  )
  emit('cancel')
}
// Это сохраняет изменения и закрывает редактор.
</script>

<style scoped>
.counter {
  @apply grid size-10 shrink-0 place-items-center rounded-lg text-lg text-brand-700 transition-colors duration-200 hover:bg-brand-50 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-500 disabled:opacity-40 dark:text-brand-300 dark:hover:bg-slate-700;
}

@container (min-width: 38rem) {
  .lineups {
    @apply grid-cols-2 divide-x divide-y-0;
  }
}
</style>

