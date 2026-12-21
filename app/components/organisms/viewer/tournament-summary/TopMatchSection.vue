<template>
  <MoleculesSectionPanel id="summary-top-match" icon="ball" title="Топ-матч">
    <div class="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800/60">
      <MoleculesTournamentMatchScoreboard
        :match="match"
        :team-marker="teamMarkerForRow"
        :score-class="pillClass"
        :expanded="topMatchDetailsOpen"
        featured
        @click="topMatchDetailsOpen = !topMatchDetailsOpen"
      />
      <MoleculesViewerSummaryStats
        :stats="totals"
        show-labels
        class="justify-center border-t border-slate-200 bg-slate-50 px-2 py-2.5 dark:border-slate-700 dark:bg-slate-900/50"
      />
      <OrganismsTournamentPlayedMatchesPlayedMatchDetails
        v-if="topMatchDetailsOpen"
        :match="match"
        :team-marker="teamMarkerForRow"
        :player-avatars-by-id="playerAvatarsById"
        embedded
      />
    </div>
  </MoleculesSectionPanel>
</template>

<script setup lang="ts">
import type { PlayedMatch } from '~/composables/tournament-standings/types'

const props = defineProps<{
  match: PlayedMatch
  pillClass: string
  totals: { goals: number; assists: number; saves: number }
  teamMarkerForRow: (teamName: string) => string
  playerAvatarsById: Record<number, { photo: string | null; name: string }>
}>()

const topMatchDetailsOpen = ref(false)

watch(
  () => props.match.matchNumber,
  () => {
    topMatchDetailsOpen.value = false
  },
)
</script>
