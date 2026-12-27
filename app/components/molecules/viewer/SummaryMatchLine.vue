<template>
  <div class="flex min-w-0 items-center gap-1.5 text-xs leading-tight text-slate-800 [container-type:inline-size] dark:text-slate-100">
    <span v-if="showNumber" class="shrink-0 text-[11px] font-medium tabular-nums text-slate-500 dark:text-slate-400">
      <span class="sr-only">Матч </span>№{{ match.matchNumber }}
    </span>
    <span class="flex min-w-0 flex-1 items-center justify-end gap-1 text-right [@container(width<16rem)]:flex-auto">
      <span class="min-w-0 [overflow-wrap:anywhere]">{{ label(match.homeTeam) }}</span>
      <AtomsTeamMarkerOrLogo :team-name="match.homeTeam" :marker="teamMarkerForRow(match.homeTeam)" size="xs" aria-hidden="true" />
    </span>
    <strong
      class="min-w-10 shrink-0 whitespace-nowrap rounded-md px-1.5 py-1 text-center text-xs font-bold leading-tight tabular-nums ring-1 ring-inset"
      :class="scorePillClass(match)"
    >{{ match.homeGoals }}:{{ match.awayGoals }}</strong>
    <span class="flex min-w-0 flex-1 items-center gap-1 [@container(width<16rem)]:flex-auto">
      <AtomsTeamMarkerOrLogo :team-name="match.awayTeam" :marker="teamMarkerForRow(match.awayTeam)" size="xs" aria-hidden="true" />
      <span class="min-w-0 [overflow-wrap:anywhere]">{{ label(match.awayTeam) }}</span>
    </span>
  </div>
</template>

<script setup lang="ts">
import type { PlayedMatch } from '~/composables/tournament-standings/types'
import { teamDisplayNameByMarker } from '~/utils/teamDisplayName'

const props = withDefaults(defineProps<{
  match: PlayedMatch
  teamMarkerForRow: (teamName: string) => string
  scorePillClass: (match: PlayedMatch) => string
  showNumber?: boolean
}>(), { showNumber: true })

function label(teamName: string) {
  return teamDisplayNameByMarker(teamName, props.teamMarkerForRow(teamName))
}
</script>
