<template>
  <section class="rosters min-w-0" aria-label="Составы команд">
    <div v-if="showStats" class="roster-legend mb-3 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-xs font-semibold text-slate-600 dark:text-slate-200">
      <span class="font-bold text-slate-700 dark:text-slate-100">За турнир</span>
      <span v-for="field in fields" :key="field.key" class="inline-flex items-center gap-1">
        <AtomsRankingStatIcon :icon="field.icon" :class="field.iconColor" />
        {{ field.label }}
      </span>
    </div>
    <div class="grid min-w-0 grid-cols-1 items-start gap-4" :class="{ 'before-kickoff': !showStats }">
      <section
        v-for="team in squads"
        :key="team.name"
        class="squad min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800/70"
        :class="{ 'with-actions': canRemove }"
        :style="{ '--team-rgb': team.color }"
      >
        <header class="squad-header relative isolate flex min-h-14 items-center gap-2 overflow-hidden border-b border-slate-200 px-3 py-2.5 dark:border-slate-700">
          <svg aria-hidden="true" class="pitch absolute -right-6 top-1/2 -z-10 h-32 w-56 -translate-y-1/2 -rotate-12" viewBox="0 0 224 128" fill="none" stroke="currentColor" stroke-width="1.5">
            <path d="M4 4H220V124H4ZM112 4V124M4 28H36V100H4M4 46H17V82H4M220 28H188V100H220M220 46H207V82H220M36 49A18 18 0 0 1 36 79M188 49A18 18 0 0 0 188 79" />
            <circle cx="112" cy="64" r="20" />
            <circle cx="112" cy="64" r="2" fill="currentColor" />
          </svg>
          <span class="grid size-9 shrink-0 place-items-center rounded-full bg-white/90 text-xl shadow-sm ring-1 ring-black/10 dark:bg-slate-950/60 dark:ring-white/20" aria-hidden="true">
            <AtomsTeamMarkerOrLogo :team-name="team.name" :marker="team.marker" size="lg" />
          </span>
          <h3 class="min-w-0 flex-1 text-base font-bold leading-tight text-slate-950 [overflow-wrap:anywhere] dark:text-white">
            {{ team.label }}
          </h3>
          <span v-if="team.playing" class="inline-flex shrink-0 items-center gap-1.5 rounded-md bg-emerald-100 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300">
            <span class="size-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400" />
            В игре
          </span>
          <span class="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-white/70 px-2 py-1 text-xs font-bold tabular-nums text-slate-700 dark:bg-slate-950/50 dark:text-slate-100">
            <svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
              <circle cx="9" cy="8" r="3.5" />
              <path d="M2.5 20v-1a5 5 0 0 1 5-5h3a5 5 0 0 1 5 5v1M16 5a3.5 3.5 0 0 1 0 6.5M18 14.5a5 5 0 0 1 3.5 4.8v.7" />
            </svg>
            <span class="sr-only">Игроков в составе</span>
            {{ team.players.length }}
          </span>
        </header>
        <p v-if="!team.players.length" class="p-4 text-sm text-slate-500 dark:text-slate-300">В составе нет игроков.</p>
        <template v-else>
          <div v-if="showStats" class="roster-line labels bg-slate-50 text-xs font-semibold text-slate-600 dark:bg-slate-900/70 dark:text-slate-300" aria-hidden="true">
            <span class="col-span-2">За турнир</span>
            <div class="stats">
              <span v-for="field in fields" :key="field.key">{{ field.label }}</span>
              <span v-if="hasCards" class="cards">Карточки</span>
            </div>
            <span class="text-center">± Рейтинг</span>
          </div>
          <ul class="divide-y divide-slate-100 dark:divide-slate-700/70" role="list">
            <li v-for="row in team.players" :key="row.id" class="transition-colors duration-200 hover:bg-slate-50 dark:hover:bg-slate-700/40">
              <div class="roster-line player" :class="{ 'with-stats': showStats }">
                <AtomsPlayerAvatar class="portrait" :photo="row.photo" :fallback-name="row.name" size="lg" aria-hidden="true" />
                <span class="player-name min-w-0 text-sm font-semibold leading-tight text-slate-900 [overflow-wrap:anywhere] dark:text-slate-50">{{ row.name }}</span>
                <div v-if="showStats" class="stats text-sm font-bold tabular-nums">
                  <span v-for="field in fields" :key="field.key" :title="field.label">
                    <span
                      class="metric"
                      :class="row.stats?.[field.key] ? field.background : 'text-slate-500 dark:text-slate-400'"
                    >
                      <AtomsRankingStatIcon :icon="field.icon" :class="row.stats?.[field.key] && field.iconColor" />
                      <span class="sr-only">{{ field.label }}</span>
                      {{ row.stats?.[field.key] ?? 0 }}
                    </span>
                  </span>
                  <span v-if="hasCards" class="cards flex items-center justify-center gap-2">
                    <span v-for="card in row.cards" :key="card.key" :title="card.label" class="inline-flex items-center gap-1 text-xs font-bold text-slate-800 dark:text-slate-100">
                      <span class="h-3.5 w-2.5 -rotate-6 rounded-sm ring-1 ring-inset ring-black/10" :class="card.color" />
                      <span class="sr-only">{{ card.label }}</span>
                      {{ card.count }}
                    </span>
                  </span>
                </div>
                <div class="rating flex justify-center">
                  <AtomsPlayerRatingBadge v-if="!showStats" :rating="row.rating" variant="roster" />
                  <span
                    v-else
                    class="min-w-12 rounded-lg px-1.5 py-0.5 text-center text-sm font-bold tabular-nums"
                    :class="{
                      'bg-emerald-100 text-emerald-800 dark:bg-emerald-400/10 dark:text-emerald-300': row.delta > 0,
                      'bg-red-100 text-red-800 dark:bg-red-400/10 dark:text-red-300': row.delta < 0,
                      'bg-slate-100 text-slate-600 dark:bg-slate-700/50 dark:text-slate-300': row.delta === 0,
                    }"
                    title="Изменение рейтинга за завершённые матчи"
                  >
                    <span class="sr-only">Изменение рейтинга за завершённые матчи</span>
                    {{ row.delta > 0 ? '+' : row.delta < 0 ? '−' : '' }}{{ Math.abs(row.delta).toFixed(1) }}
                  </span>
                </div>
                <button
                  v-if="canRemove"
                  type="button"
                  class="remove grid h-11 w-9 place-items-center rounded-lg text-slate-500 transition-colors duration-200 hover:bg-red-50 hover:text-red-600 focus-visible:ring-2 focus-visible:ring-red-400 dark:text-slate-400 dark:hover:bg-red-500/10 dark:hover:text-red-300"
                  :title="`Убрать из состава: ${row.name}`"
                  :aria-label="`Убрать из состава: ${row.name}`"
                  :aria-expanded="confirmingId === row.id"
                  @click="confirmingId = confirmingId === row.id ? null : row.id"
                >
                  <svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M3 6h18M9 6V3h6v3M5 6l1 13a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-13M10 10v7m4-7v7" />
                  </svg>
                </button>
              </div>
              <div v-if="canRemove && confirmingId === row.id" class="flex flex-wrap justify-end gap-2 px-3 pb-3">
                <button type="button" class="min-h-10 rounded-lg border border-slate-300 px-3 text-sm font-semibold text-slate-700 dark:border-slate-600 dark:text-slate-100" @click="confirmingId = null">Отмена</button>
                <button type="button" class="min-h-10 rounded-lg bg-red-600 px-3 text-sm font-semibold text-white hover:bg-red-700" @click="confirmRemove(row.id)">Убрать</button>
              </div>
            </li>
          </ul>
        </template>
      </section>
    </div>
  </section>
</template>

<script setup lang="ts">
import type { Player } from '~/types/tournament'
import type { PlayerMatchStats } from '~/composables/tournament-standings/types'
import { displayPlayerLabelWithoutRating, formatPlayerRatingLabel } from '~/composables/usePlayerDisplay'
import { round1 } from '~/composables/tournament-standings/ratingCalc'
import { rankingStatAppearance } from '~/utils/rankingStats'
import { teamDisplayNameByMarker } from '~/utils/teamDisplayName'

const props = defineProps<{
  teams: string[]
  playersByTeam: (teamName: string) => Player[]
  teamMarker: (teamName: string) => string
  aggregatePlayerStats?: Record<number, PlayerMatchStats>
  playerRatingDeltas?: Record<number, number>
  playingTeams?: string[]
  showStats?: boolean
  canRemove?: boolean
}>()

const emit = defineEmits<{ 'remove-player': [playerId: number] }>()
const confirmingId = ref<number | null>(null)
const fields = [
  { key: 'goals', label: 'Голы', background: 'bg-violet-100 text-violet-900 dark:bg-violet-400/15 dark:text-violet-100', ...rankingStatAppearance('goals') },
  { key: 'assists', label: 'Ассисты', background: 'bg-blue-100 text-blue-900 dark:bg-blue-400/15 dark:text-blue-100', ...rankingStatAppearance('assists') },
  { key: 'saves', label: 'Сейвы', background: 'bg-pink-100 text-pink-900 dark:bg-pink-400/15 dark:text-pink-100', ...rankingStatAppearance('saves') },
] as const
const cards = [
  { key: 'yellows', label: 'Жёлтые карточки', color: 'bg-yellow-400' },
  { key: 'reds', label: 'Красные карточки', color: 'bg-red-500' },
] as const
const teamColors: Record<string, string> = {
  '🔴': '244, 63, 94', '🔵': '59, 130, 246', '🟢': '16, 185, 129', '🟡': '245, 158, 11',
  '⚪': '148, 163, 184', '⚫': '100, 116, 139', '🟠': '249, 115, 22',
}

const squads = computed(() => props.teams.map(name => {
  const marker = props.teamMarker(name)
  const players = props.playersByTeam(name).map(player => {
    const stats = props.aggregatePlayerStats?.[player.id]
    return {
      id: player.id,
      name: displayPlayerLabelWithoutRating(player),
      photo: player.photo,
      rating: formatPlayerRatingLabel(player.rating),
      delta: round1(props.playerRatingDeltas?.[player.id] ?? 0),
      stats,
      cards: cards.flatMap(card => {
        const count = stats?.[card.key] ?? 0
        return count > 0 ? [{ ...card, count }] : []
      }),
    }
  })
  return {
    name, marker, players,
    label: teamDisplayNameByMarker(name, marker),
    color: teamColors[marker] ?? teamColors['🔵'],
    playing: props.playingTeams?.includes(name),
  }
}))
const hasCards = computed(() => squads.value.some(team => team.players.some(player => player.cards.length > 0)))

function confirmRemove(playerId: number) {
  emit('remove-player', playerId)
  confirmingId.value = null
}
</script>

<style scoped>
.rosters {
  container-type: inline-size;
}

.squad-header {
  background: linear-gradient(105deg, rgba(var(--team-rgb), 0.22), rgba(var(--team-rgb), 0.04) 68%, rgba(var(--team-rgb), 0.14));
  box-shadow: inset 3px 0 rgb(var(--team-rgb));
}

.pitch {
  color: rgba(var(--team-rgb), 0.32);
}

.roster-line {
  @apply grid min-w-0 items-center gap-x-2 px-2;
  grid-template-columns: 2.5rem minmax(0, 1fr) auto;
}

.with-actions .roster-line {
  @apply pr-1;
  grid-template-columns: 2.5rem minmax(0, 1fr) auto 2.25rem;
}

.player {
  @apply min-h-14 gap-y-1 py-2;
}

.with-stats .player-name {
  align-self: end;
}

.portrait {
  @apply size-10 text-sm font-bold text-slate-800 ring-1 dark:text-white;
  background: linear-gradient(140deg, rgba(var(--team-rgb), 0.26), rgba(var(--team-rgb), 0.08));
  --tw-ring-color: rgba(var(--team-rgb), 0.42);
}

.with-stats .portrait, .with-stats .rating, .with-stats .remove {
  grid-row: 1 / 3;
}

.rating {
  grid-column: 3;
}

.remove {
  grid-column: 4;
}

.stats {
  @apply flex min-w-0 flex-wrap items-center gap-1 self-start;
  grid-area: 2 / 2;
}

.stats > span {
  @apply flex justify-center;
}

.metric {
  @apply flex min-w-10 items-center justify-center gap-1 rounded-md px-1 py-0.5 text-xs;
}

.stats .cards:empty, .labels {
  display: none;
}

@container (max-width: 19rem) {
  .roster-legend {
    @apply gap-x-2;
  }

  .roster-line {
    @apply gap-x-1.5;
    grid-template-columns: 2.25rem minmax(0, 1fr) auto;
  }

  .with-actions .roster-line {
    grid-template-columns: 2.25rem minmax(0, 1fr) auto 2rem;
  }

  .remove {
    @apply w-8;
  }

  .portrait {
    @apply size-9;
  }

  .metric {
    @apply min-w-8 gap-0.5 px-0.5;
  }

  .metric svg {
    @apply size-3.5;
  }
}

@container (min-width: 38rem) {
  .roster-legend {
    display: none;
  }

  .roster-line {
    @apply px-4;
  }

  .player-name {
    @apply text-base leading-tight;
  }

  .with-stats .player-name {
    align-self: center;
  }

  .labels {
    @apply grid py-2;
  }

  .with-stats, .labels {
    grid-template-columns: 2.5rem minmax(0, 1fr) auto 5rem;
  }

  .with-actions .with-stats, .with-actions .labels {
    grid-template-columns: 2.5rem minmax(0, 1fr) auto 5rem 2.25rem;
  }

  .with-stats .portrait, .with-stats .rating, .with-stats .remove {
    grid-area: auto;
  }

  .stats {
    @apply flex-nowrap self-center;
    grid-area: auto;
  }

  .stats > span {
    @apply min-w-16;
  }

  .metric {
    @apply min-w-12 gap-1.5 px-2 py-1 text-sm;
  }

  .stats .cards, .stats .cards:empty {
    @apply flex min-w-20;
  }
}

@container (min-width: 46rem) {
  .before-kickoff {
    @apply grid-cols-2;
  }

  .before-kickoff > :only-child {
    grid-column: 1 / -1;
  }
}
</style>
