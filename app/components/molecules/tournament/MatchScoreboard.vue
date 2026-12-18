<template>
  <button
    type="button"
    class="scoreboard relative isolate grid w-full items-center gap-2 px-2 py-3 text-center text-slate-900 transition-colors duration-200 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-500 dark:text-white dark:hover:bg-slate-700/40"
    :style="{ '--home': sides[0].rgb, '--away': sides[1].rgb }"
    :aria-expanded="expanded"
    :aria-label="`Детали матча ${match.matchNumber}. ${sides[0].label} ${match.homeGoals} : ${match.awayGoals} ${sides[1].label}`"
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
      <span class="grid size-9 shrink-0 place-items-center rounded-full bg-white/90 shadow-sm ring-1 ring-black/10 dark:bg-slate-950/60 dark:ring-white/20" aria-hidden="true">
        <AtomsTeamMarkerOrLogo :team-name="side.name" :marker="side.marker" size="lg" />
      </span>
      <span class="max-w-full text-sm font-bold leading-tight [overflow-wrap:anywhere]">{{ side.label }}</span>
    </span>
    <span class="col-start-2 row-start-1 flex flex-col items-center gap-1">
      <span
        class="score grid min-w-16 items-center gap-1 rounded-lg px-2 py-1 text-xl font-extrabold leading-tight tabular-nums ring-1 ring-inset"
        :class="scoreClass"
      >
        <span>{{ match.homeGoals }}</span>
        <span class="-mt-0.5 text-base opacity-60">:</span>
        <span>{{ match.awayGoals }}</span>
      </span>
      <span class="inline-flex items-center gap-1 text-[11px] font-semibold leading-4 text-slate-600 dark:text-slate-300">
        Матч {{ match.matchNumber }}
        <svg v-if="!withActions" class="size-3.5 transition-transform duration-200" :class="{ 'rotate-180': expanded }" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="m5 8 5 5 5-5" />
        </svg>
      </span>
    </span>
  </button>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { PlayedMatch, Side } from '~/composables/tournament-standings/types'
import { teamMarkerRgb } from '~/composables/useTeamColors'
import { teamDisplayNameByMarker } from '~/utils/teamDisplayName'

const props = defineProps<{
  match: PlayedMatch
  teamMarker: (teamName: string) => string
  scoreClass: string
  expanded: boolean
  withActions: boolean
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
  grid-row: 1;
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

@container (min-width: 29rem) {
  .scoreboard {
    @apply gap-5 px-4;
  }

  .team {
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
</style>
