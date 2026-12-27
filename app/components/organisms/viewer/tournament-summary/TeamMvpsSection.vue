<template>
  <MoleculesSectionPanel id="summary-team-mvps" title="MVP команд" icon="star">
    <div class="grid gap-3 sm:grid-cols-2">
      <div
        v-for="teamMvp in teamMvps"
        :key="teamMvp.teamName"
        class="min-w-0 rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-800/50 sm:last:odd:col-span-2"
      >
        <h3 class="flex items-center gap-2 text-sm font-bold [overflow-wrap:anywhere]">
          <AtomsTeamMarkerOrLogo :team-name="teamMvp.teamName" :marker="teamMvp.teamMarker" size="md" />
          {{ teamDisplayNameByMarker(teamMvp.teamName, teamMvp.teamMarker) }}
        </h3>
        <div v-for="player in teamMvp.players" :key="player.playerId" class="mt-3 flex items-center gap-3 border-t border-slate-200 pt-3 dark:border-slate-700">
          <AtomsPlayerAvatar :photo="player.photo" :fallback-name="player.name" size="roster" />
          <div class="grid min-w-0 gap-1.5">
            <p class="text-sm font-semibold leading-tight [overflow-wrap:anywhere]">{{ player.name }}</p>
            <MoleculesViewerSummaryStats
              :stats="player.tournamentStats ?? teamMvp"
              :mvp-rating-bonus="player.mvpRatingBonus"
            />
          </div>
        </div>
        <p v-if="!teamMvp.players.length" class="mt-2 text-sm text-slate-600 dark:text-slate-300">—</p>
      </div>
    </div>
  </MoleculesSectionPanel>
</template>

<script setup lang="ts">
import type { TeamMvp } from '~/composables/useTournamentSummary'
import { teamDisplayNameByMarker } from '~/utils/teamDisplayName'

defineProps<{
  teamMvps: TeamMvp[]
}>()
</script>
