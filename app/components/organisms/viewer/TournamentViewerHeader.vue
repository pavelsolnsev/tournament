<template>
  <section v-if="title || $slots.actions || hasLiveMatch" class="print:hidden" :class="!hasLiveMatch && 'border-b border-slate-200 dark:border-slate-800'">
    <div v-if="title || $slots.actions" class="mx-auto flex min-h-12 w-full min-w-0 max-w-4xl items-center justify-end gap-3 px-4 py-2 sm:gap-4 sm:px-6">
      <h1
        v-if="title"
        class="min-w-0 flex-1 break-words text-base font-bold leading-tight text-slate-800 dark:text-slate-50 sm:text-lg"
        :class="$slots.actions && 'line-clamp-2'"
        :title="$slots.actions ? title : undefined"
      >
        {{ title }}
      </h1>
      <slot name="actions" />
    </div>

    <div v-if="hasLiveMatch" class="mx-auto w-full max-w-4xl px-4 pb-2 pt-3 sm:px-6">
      <div role="region" aria-label="Текущий матч" class="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm [container-type:inline-size] dark:border-slate-700 dark:bg-slate-800/70">
        <MoleculesTournamentMatchScoreboard
          live
          compact
          :match="{ homeTeam: liveHomeTeam, awayTeam: liveAwayTeam, homeGoals: liveHomeScore, awayGoals: liveAwayScore }"
          :team-marker="name => name === liveHomeTeam ? liveHomeMarker : liveAwayMarker"
          :score-class="liveScorePillClass"
        />
        <div v-if="liveTeams.length" class="grid grid-cols-2 border-t border-slate-200 dark:border-slate-700">
          <MoleculesTournamentMatchTeamPlayers
            v-for="team in liveTeams"
            :key="team.side"
            :name="team.side === 'home' ? liveHomeTeam : liveAwayTeam"
            :marker="team.side === 'home' ? liveHomeMarker : liveAwayMarker"
            :players="team.players"
            :stats="team.stats"
            :compact-side="team.side"
            class="row-start-1"
            :class="team.side === 'home' ? 'col-start-1 border-r border-slate-200 dark:border-slate-700' : 'col-start-2'"
          />
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import type { LiveViewerTeams } from '~/composables/useTournamentViewerLivePlayerRows'
import type { MatchStatus } from '~/types/tournament'

const props = defineProps<{
  tournamentName: string
  matchStatus?: MatchStatus
  liveHomeTeam: string
  liveAwayTeam: string
  liveHomeMarker: string
  liveAwayMarker: string
  liveHomeScore: number
  liveAwayScore: number
  liveScorePillClass: string
  liveTeams: LiveViewerTeams
}>()

const title = computed(() => props.tournamentName.trim())
const hasLiveMatch = computed(() => props.matchStatus === 'live' && Boolean(props.liveHomeTeam && props.liveAwayTeam))
</script>
