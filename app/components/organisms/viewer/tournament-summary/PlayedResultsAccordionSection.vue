<template>
  <MoleculesTournamentStandingsCollapsibleSection
    id="summary-results"
    v-model="isResultsOpen"
    title="Результаты"
    icon="results"
    :toggle-id="resultsToggleId"
    :panel-id="resultsPanelId"
    :count-badge="playedMatchesList.length"
  >
    <OrganismsTournamentStepStandingsPlayedMatches
      :played-matches-list="playedMatchesList"
      :team-marker="teamMarkerForRow"
      :team-color-by-name="teamColorByName"
      :players-by-team="rosterPlayersByTeam"
      :display-player-label="displayPlayerLabelWithoutRating"
      :player-avatars-by-id="playerAvatarsById"
      :update-played-match="noopUpdatePlayedMatch"
      :update-archive-match="updateArchiveMatch"
      :delete-played-match="noopDeletePlayedMatch"
      :show-heading="false"
      :readonly="true"
    />
  </MoleculesTournamentStandingsCollapsibleSection>
</template>

<script setup lang="ts">
import type { Player } from '~/types/tournament'
import type { PlayedMatch, PlayerMatchStats } from '~/composables/tournament-standings/types'
import type { UpdateArchiveMatch } from '~/utils/archiveMatchStats'
import { displayPlayerLabelWithoutRating } from '~/composables/usePlayerDisplay'

defineProps<{
  playedMatchesList: PlayedMatch[]
  updateArchiveMatch?: UpdateArchiveMatch
  teamMarkerForRow: (teamName: string) => string
  teamColorByName: Record<string, number>
  rosterPlayersByTeam: (teamName: string) => Player[]
  playerAvatarsById: Record<number, { photo: string | null; name: string }>
}>()

const resultsSectionUid = useId?.() ?? Math.random().toString(36).slice(2)
const resultsToggleId = `viewer-summary-results-${resultsSectionUid}`
const resultsPanelId = `viewer-summary-results-panel-${resultsSectionUid}`
const isResultsOpen = ref(false)

function noopUpdatePlayedMatch(
  _matchNumber: number,
  _homeGoals: number,
  _awayGoals: number,
  _homeStats: Record<number, PlayerMatchStats>,
  _awayStats: Record<number, PlayerMatchStats>,
) {}

function noopDeletePlayedMatch(_matchNumber: number) {}
</script>
