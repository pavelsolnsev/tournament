<template>
  <div id="summary-intro" class="grid min-w-0 gap-3">
    <dl class="grid grid-cols-4 divide-x divide-slate-200 rounded-2xl border border-slate-200 bg-white py-3 shadow-sm dark:divide-slate-700 dark:border-slate-700 dark:bg-slate-800/70">
      <div v-for="item in metrics" :key="item.label" class="flex min-w-0 flex-col items-center gap-1 sm:flex-row sm:justify-center sm:gap-3">
        <dt class="flex flex-col items-center gap-1 text-xs font-medium text-slate-600 dark:text-slate-200 sm:flex-row sm:gap-2 sm:text-sm">
          <AtomsRankingStatIcon :icon="item.icon" :class="item.iconColor" class="size-5" />
          {{ item.label }}
        </dt>
        <dd class="text-xl font-bold leading-tight tabular-nums">{{ item.value }}</dd>
      </div>
    </dl>
    <div
      v-if="champion"
      id="summary-champion"
      class="relative isolate overflow-hidden rounded-2xl border border-amber-400/40 bg-gradient-to-r from-amber-100 via-white to-amber-50 p-4 dark:from-amber-400/15 dark:via-slate-800 dark:to-slate-800 sm:p-5"
    >
      <AtomsPitchDecoration class="absolute -right-8 top-1/2 -z-10 w-64 -translate-y-1/2 -rotate-12 text-amber-600/10 dark:text-amber-200/10" />
      <div class="flex items-center gap-3 sm:gap-4">
        <AtomsTeamMarkerOrLogo :team-name="champion.teamName" :marker="championMarker" size="xl" class="sm:!size-14" />
        <div class="min-w-0 flex-1">
          <h2 class="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-amber-800 dark:text-amber-300">
            <AtomsRankingStatIcon icon="trophy" class="size-4" />
            Чемпион турнира
          </h2>
          <p class="mt-1 text-xl font-extrabold leading-tight [overflow-wrap:anywhere] sm:text-2xl">
            {{ teamDisplayNameByMarker(champion.teamName, championMarker) }}
          </p>
        </div>
      </div>
      <p class="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm tabular-nums text-slate-700 dark:text-slate-200 sm:ml-[4.5rem] sm:mt-1">
        <span>Очки <b>{{ champion.points }}</b></span>
        <span>Победы <b>{{ champion.wins }}</b></span>
        <span>Разница мячей <b>{{ champion.goalDiff > 0 ? '+' : '' }}{{ champion.goalDiff }}</b></span>
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { StandingsRow } from '~/components/organisms/standings/Table.vue'
import type { TournamentSummaryStats } from '~/composables/useTournamentSummary'
import { rosterFields } from '~/utils/rosterStats'
import { rankingStatAppearance } from '~/utils/rankingStats'
import { teamDisplayNameByMarker } from '~/utils/teamDisplayName'

const props = defineProps<{
  stats: TournamentSummaryStats
  champion: StandingsRow | null
  championMarker: string
}>()

const metrics = computed(() => [
  { ...rankingStatAppearance('gamesPlayed'), label: 'Матчи', value: props.stats.totalMatches },
  { ...rosterFields[0], value: props.stats.totalGoals },
  { ...rosterFields[1], value: props.stats.totalAssists },
  { ...rosterFields[2], value: props.stats.totalSaves },
])

</script>
