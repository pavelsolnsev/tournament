<template>
  <span class="grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 py-1.5 text-xs font-semibold leading-tight [container-type:inline-size] sm:gap-3 sm:text-sm">
    <span class="flex min-w-0 items-center justify-end gap-1.5 text-right [@container(width<16rem)]:flex-col [@container(width<16rem)]:text-center">
      <AtomsTeamMarkerOrLogo :team-name="pair.teamA" :marker="teamMarkerForRow(pair.teamA)" size="md" aria-hidden="true" />
      <span class="min-w-0 [overflow-wrap:anywhere]">{{ label(pair.teamA) }}</span>
    </span>
    <span class="rounded-md bg-emerald-500/10 px-1.5 py-1 text-[10px] font-bold leading-none tracking-wide text-emerald-800 dark:text-emerald-300" aria-hidden="true">VS</span>
    <span class="sr-only">против</span>
    <span class="flex min-w-0 items-center gap-1.5 text-left [@container(width<16rem)]:flex-col-reverse [@container(width<16rem)]:text-center">
      <span class="min-w-0 [overflow-wrap:anywhere]">{{ label(pair.teamB) }}</span>
      <AtomsTeamMarkerOrLogo :team-name="pair.teamB" :marker="teamMarkerForRow(pair.teamB)" size="md" aria-hidden="true" />
    </span>
  </span>
</template>

<script setup lang="ts">
import type { HeadToHeadPair } from '~/composables/tournament-summary/headToHead'
import { teamDisplayNameByMarker } from '~/utils/teamDisplayName'

const props = defineProps<{
  pair: HeadToHeadPair
  teamMarkerForRow: (teamName: string) => string
}>()

function label(teamName: string) {
  return teamDisplayNameByMarker(teamName, props.teamMarkerForRow(teamName))
}
</script>
