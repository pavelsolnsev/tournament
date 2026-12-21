<template>
  <MoleculesTournamentStandingsCollapsibleSection
    id="summary-rosters"
    v-model="isRosterOpen"
    title="Составы"
    icon="players"
    :toggle-id="rosterToggleId"
    :panel-id="rosterPanelId"
    :count-badge="rosterTeams.length"
  >
    <OrganismsTournamentStepStandingsTeamRosterTotals
      :teams="rosterTeams"
      :players-by-team="rosterPlayersByTeam"
      :team-marker="teamMarkerForRow"
      :aggregate-player-stats="aggregatePlayerStats"
      :player-rating-deltas="playerRatingDeltas"
      show-stats
      :can-remove="canRemovePlayer"
      @remove-player="emit('remove-player', $event)"
    />
  </MoleculesTournamentStandingsCollapsibleSection>
</template>

<script setup lang="ts">
import type { Player } from '~/types/tournament'
import type { PlayerMatchStats } from '~/composables/tournament-standings/types'

defineProps<{
  rosterTeams: string[]
  rosterPlayersByTeam: (teamName: string) => Player[]
  teamMarkerForRow: (teamName: string) => string
  aggregatePlayerStats?: Record<number, PlayerMatchStats>
  playerRatingDeltas?: Record<number, number>
  /** true — показываем кнопку удаления игрока из состава (только архив, только полный админ). */
  canRemovePlayer?: boolean
}>()

const emit = defineEmits<{
  (e: 'remove-player', playerId: number): void
}>()

const rosterSectionUid = useId?.() ?? Math.random().toString(36).slice(2)
const rosterToggleId = `viewer-summary-roster-${rosterSectionUid}`
const rosterPanelId = `viewer-summary-roster-panel-${rosterSectionUid}`
const isRosterOpen = ref(false)
</script>
