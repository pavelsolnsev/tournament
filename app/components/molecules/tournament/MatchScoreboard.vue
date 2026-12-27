<template>
  <component
    :is="live ? 'div' : 'button'"
    :type="live ? undefined : 'button'"
    class="scoreboard relative isolate grid w-full items-center gap-2 px-2 py-3 text-center text-slate-900 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-500 dark:text-white"
    :class="{ 'hover:bg-slate-50 dark:hover:bg-slate-700/40': !live, compact, featured }"
    :style="{ '--home': sides[0].rgb, '--away': sides[1].rgb }"
    :aria-expanded="live ? undefined : expanded"
    :aria-live="live ? 'polite' : undefined"
    :aria-label="live ? undefined : `Детали матча ${match.matchNumber}. ${sides[0].label} ${match.homeGoals} : ${match.awayGoals} ${sides[1].label}`"
  >
    <span
      v-for="side in sides"
      :key="side.key"
      :class="side.key"
      class="team flex min-w-0 flex-col items-center justify-center gap-1.5"
    >
      <span class="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <AtomsPitchDecoration class="pitch absolute top-1/2 h-28 w-48 -translate-y-1/2" />
      </span>
      <AtomsTeamMarkerOrLogo :team-name="side.name" :marker="side.marker" :size="featured ? 'xl' : compact ? 'md' : 'lg'" aria-hidden="true" />
      <span class="max-w-full text-sm font-bold leading-tight [overflow-wrap:anywhere]">{{ side.label }}</span>
    </span>
    <span class="col-start-2 row-span-2 row-start-1 grid grid-rows-subgrid items-center justify-items-center gap-1">
      <span
        class="score grid min-w-16 items-center gap-1 rounded-lg px-2 py-1 text-xl font-extrabold leading-tight tabular-nums ring-1 ring-inset"
        :class="[scoreClass, { 'score-draw': match.homeGoals === match.awayGoals }]"
      >
        <span>{{ match.homeGoals }}</span>
        <span class="-mt-0.5 text-base opacity-60">:</span>
        <span>{{ match.awayGoals }}</span>
      </span>
      <span v-if="live" class="inline-flex items-center gap-1.5 text-[11px] font-bold leading-4 text-emerald-700 dark:text-emerald-300">
        <span class="size-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400" />
        В игре
      </span>
      <span v-else class="match-label inline-flex items-center gap-1 text-[11px] font-semibold leading-4 text-slate-600 dark:text-slate-300">
        Матч {{ match.matchNumber }}
        <svg v-if="!withActions" class="size-3.5 transition-transform duration-200" :class="{ 'rotate-180': expanded }" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="m5 8 5 5 5-5" />
        </svg>
      </span>
    </span>
  </component>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { PlayedMatch, Side } from '~/composables/tournament-standings/types'
import { teamMarkerRgb } from '~/composables/useTeamColors'
import { teamDisplayNameByMarker } from '~/utils/teamDisplayName'

const props = defineProps<{
  match: Pick<PlayedMatch, 'homeTeam' | 'awayTeam' | 'homeGoals' | 'awayGoals'> & { matchNumber?: number }
  live?: boolean
  compact?: boolean
  featured?: boolean
  teamMarker: (teamName: string) => string
  scoreClass: string
  expanded?: boolean
  withActions?: boolean
}>()

function sideInfo(key: Side) {
  const name = props.match[`${key}Team`]
  const marker = props.teamMarker(name)
  return { key, name, marker, label: teamDisplayNameByMarker(name, marker), rgb: teamMarkerRgb(marker) }
}

const sides = computed(() => [sideInfo('home'), sideInfo('away')] as const)
</script>

<style scoped>
.scoreboard {
  grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
  background-image: linear-gradient(90deg, rgba(var(--home), .2), rgba(var(--home), .035) 40%, rgba(var(--away), .035) 60%, rgba(var(--away), .2));
  box-shadow: inset 3px 0 rgb(var(--home)), inset -3px 0 rgb(var(--away));
}

.team {
  grid-row: 1 / span 2;
}

.home {
  grid-column: 1;
}

.away {
  grid-column: 3;
}

.home .pitch {
  left: -8rem;
  color: rgba(var(--home), .25);
  --tw-rotate: 12deg;
}

.away .pitch {
  right: -8rem;
  color: rgba(var(--away), .25);
  --tw-rotate: -12deg;
}

.score {
  grid-template-columns: 1fr auto 1fr;
}

div.scoreboard .score {
  @apply text-2xl leading-tight dark:text-white;
}

@container (min-width: 29rem) {
  .scoreboard {
    @apply gap-x-5 gap-y-1 px-4;
  }

  .team {
    grid-row: 1;
    @apply flex-row justify-start gap-3 text-left;
  }

  .home {
    @apply flex-row-reverse text-right;
  }

  .team > span:last-child {
    @apply min-w-0 text-base leading-tight;
  }

  .score {
    @apply min-w-20 gap-2 text-2xl leading-tight;
  }

  .home .pitch { left: -4rem; }
  .away .pitch { right: -4rem; }
}

.compact.scoreboard {
  @apply gap-x-2 gap-y-1 p-2;
}

.compact .team {
  grid-row: 1;
  @apply gap-1.5;
}

.compact .home {
  @apply flex-row justify-end text-right;
}

.compact .away {
  @apply flex-row-reverse justify-end text-left;
}

.compact .team > span:last-child {
  @apply text-xs leading-4 sm:text-sm sm:leading-5;
}

.compact.scoreboard .score {
  @apply min-w-14 gap-1 py-1 text-lg leading-6;
}

.featured.scoreboard {
  @apply gap-2 px-3 py-4 sm:gap-4 sm:px-4;
  background-image:
    linear-gradient(90deg, rgb(var(--home)), rgba(var(--home), .12) 42%, rgba(var(--away), .12) 58%, rgb(var(--away))),
    linear-gradient(105deg, rgba(var(--home), .16), transparent 48%, transparent 52%, rgba(var(--away), .16));
  background-position: top;
  background-repeat: no-repeat;
  background-size: 100% 2px, 100% 100%;
  box-shadow: none;
}

.featured .team {
  grid-row: 1 / span 2;
  @apply flex-col justify-center gap-2 text-center;
}

.featured .home .pitch {
  left: -7rem;
  color: rgba(var(--home), .16);
}

.featured .away .pitch {
  right: -7rem;
  color: rgba(var(--away), .16);
}

.featured .score {
  @apply min-w-16 gap-1 rounded-xl px-2 py-1.5 text-2xl leading-tight sm:min-w-24 sm:px-3 sm:text-3xl;
}

.featured .score-draw {
  @apply bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-50 dark:ring-slate-600;
}

.featured .match-label {
  @apply rounded-full border border-slate-300/80 bg-white/80 px-2 py-0.5 text-xs dark:border-slate-600 dark:bg-slate-900/80;
}
</style>
