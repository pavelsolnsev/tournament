<template>
  <section class="team min-w-0" :class="compactSide && ['compact', compactSide]" :style="{ '--team-rgb': teamMarkerRgb(marker) }">
    <h4
      class="team-title flex min-h-10 min-w-0 items-center gap-2 px-3 py-2 text-sm font-bold leading-tight text-slate-800 dark:text-white"
      :class="{ 'embedded-title': embedded }"
    >
      <AtomsTeamMarkerOrLogo :team-name="name" :marker="marker" size="sm" aria-hidden="true" />
      <span class="min-w-0 [overflow-wrap:anywhere]">{{ teamDisplayNameByMarker(name, marker) }}</span>
    </h4>
    <ul class="divide-y divide-slate-100 dark:divide-slate-700/70" role="list">
      <li v-for="player in rows" :key="player.id" class="relative">
        <component
          :is="editable ? 'button' : 'div'"
          :type="editable ? 'button' : undefined"
          :aria-expanded="editable ? activeId === player.id : undefined"
          class="player flex w-full min-w-0 items-center gap-2 px-3 py-2 text-left transition-colors duration-200 hover:bg-slate-50 dark:hover:bg-slate-700/40"
          @keydown.esc="activeId === player.id && emit('select', player.id)"
          @click="editable && emit('select', player.id)"
        >
          <AtomsPlayerAvatar class="portrait" :photo="player.photo" :fallback-name="player.name" :size="compactSide ? 'xs' : 'roster'" aria-hidden="true" />
          <span class="info flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-1">
            <span class="player-name min-w-0 flex-auto text-sm font-semibold leading-tight text-slate-900 [overflow-wrap:anywhere] dark:text-slate-50">
              {{ player.name }}
              <AtomsPlayerMatchCards :cards="player.cards" />
            </span>
            <span v-if="player.metrics.length" class="metrics flex min-w-0 max-w-full flex-wrap items-center gap-1 text-xs font-bold tabular-nums">
              <span
                v-for="stat in player.metrics"
                :key="stat.key"
                class="metric inline-flex min-w-9 items-center justify-center gap-1 rounded-md px-1.5 py-0.5"
                :class="stat.background"
                :title="stat.label"
              >
                <AtomsRankingStatIcon :icon="stat.icon" :class="stat.iconColor" />
                <span class="sr-only">{{ stat.label }}</span>
                {{ stat.count }}
              </span>
            </span>
          </span>
          <svg v-if="editable" class="size-4 shrink-0 text-slate-500 transition-transform duration-200 dark:text-slate-300" :class="{ 'rotate-180': activeId === player.id }" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="m5 8 5 5 5-5" />
          </svg>
        </component>
        <slot v-if="activeId === player.id" name="controls" :player-id="player.id" />
      </li>
    </ul>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { PlayerMatchStats, Side } from '~/composables/tournament-standings/types'
import { teamMarkerRgb } from '~/composables/useTeamColors'
import { teamDisplayNameByMarker } from '~/utils/teamDisplayName'
import AtomsPlayerMatchCards from '~/components/atoms/PlayerMatchCards.vue'
import { rosterFields, playerMatchCards } from '~/utils/rosterStats'

const props = defineProps<{
  name: string
  marker: string
  players: { id: number; name: string; photo?: string | null }[]
  stats: Record<number, PlayerMatchStats>
  editable?: boolean
  embedded?: boolean
  compactSide?: Side
  activeId?: number
}>()

const emit = defineEmits<{ select: [playerId: number] }>()

const rows = computed(() => props.players.map(player => {
  const stats = props.stats[player.id]
  return {
    ...player,
    metrics: rosterFields.filter(field => stats?.[field.key]).map(field => ({ ...field, count: stats?.[field.key] })),
    cards: playerMatchCards(stats),
  }
}))
</script>

<style scoped>
.team {
  container-type: inline-size;
}

.team-title {
  background: linear-gradient(100deg, rgba(var(--team-rgb), 0.16), rgba(var(--team-rgb), 0.04));
}

@container match-details (min-width: 38rem) {
  .embedded-title {
    @apply sr-only;
  }
}

.player[aria-expanded="true"] {
  background: linear-gradient(100deg, rgba(var(--team-rgb), .18), rgba(var(--team-rgb), .06));
  box-shadow: inset 3px 0 rgb(var(--team-rgb));
}

.player:focus-visible {
  @apply outline-none ring-2 ring-inset ring-brand-500;
}

.portrait {
  @apply size-9 text-slate-800 dark:text-white;
  background: linear-gradient(140deg, rgba(var(--team-rgb), 0.26), rgba(var(--team-rgb), 0.08));
  --tw-ring-color: rgba(var(--team-rgb), 0.42);
}

.compact .team-title {
  @apply sr-only;
}

.compact .player {
  @apply gap-1.5 px-2 py-1.5;
}

.compact.away .player {
  @apply flex-row-reverse text-right;
}

.compact .portrait {
  @apply size-6;
}

.compact .player-name {
  @apply text-xs;
}

.compact.away .info {
  @apply flex-row-reverse;
}

.compact .metric {
  @apply min-w-0 gap-0.5 px-1;
}

.compact .metric svg {
  @apply size-3.5;
}

@container (max-width: 19rem) {
  .player {
    @apply px-2;
  }

  .info {
    @apply flex-col items-start;
  }

  .compact.away .info {
    @apply flex-col items-end;
  }

  .metrics {
    @apply gap-0.5;
  }

  .metric {
    @apply min-w-8 gap-0.5 px-1;
  }

  .metric svg {
    @apply size-3.5;
  }
}
</style>
