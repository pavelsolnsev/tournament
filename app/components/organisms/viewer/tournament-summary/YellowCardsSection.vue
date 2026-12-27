<template>
  <MoleculesSectionPanel id="summary-yellows" title="Жёлтые карточки" icon="loss">
    <template #icon>
      <span class="h-5 w-3.5 -rotate-6 rounded-sm bg-yellow-400 ring-1 ring-inset ring-black/10" aria-hidden="true" />
    </template>
    <div class="grid gap-2 sm:grid-cols-2">
      <div
        v-for="player in yellowCards"
        :key="player.playerId"
        class="flex min-w-0 items-center gap-3 rounded-xl bg-white px-3 py-2 dark:bg-slate-800/60 sm:last:odd:col-span-2"
      >
        <AtomsPlayerAvatar :photo="player.photo" :fallback-name="player.name" size="md" />
        <div class="min-w-0 flex-1 [overflow-wrap:anywhere]">
          <p class="text-sm font-semibold">
            {{ player.name }}
            <AtomsPlayerMatchCards :cards="[{ ...rosterCards[0], count: player.count }]" />
          </p>
          <p class="mt-1 flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300">
            <AtomsTeamMarkerOrLogo :team-name="player.teamName" :marker="player.teamMarker" size="xs" />
            {{ teamDisplayNameByMarker(player.teamName, player.teamMarker) }}
          </p>
        </div>
      </div>
    </div>
  </MoleculesSectionPanel>
</template>

<script setup lang="ts">
import { rosterCards } from '~/utils/rosterStats'
import type { YellowCardPlayer } from '~/composables/useTournamentSummary'
import { teamDisplayNameByMarker } from '~/utils/teamDisplayName'

defineProps<{
  yellowCards: YellowCardPlayer[]
}>()
</script>
