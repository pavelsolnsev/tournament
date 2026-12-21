<!-- Компонент StepStandings: таблица, составы со статистикой, сыгранные матчи и управление матчем — отдельными блоками. -->
<template>
  <div
    class="min-w-0 space-y-4"
    :class="props.readonly !== true && !hideCountdownTimerBar && !isTimerCollapsed && 'pb-28 sm:pb-20'"
  >
    <OrganismsTournamentStepStandingsSchedule v-if="!props.readonly" v-bind="scheduleProps" />

    <MoleculesTournamentStandingsCollapsibleSection
      v-model="isStandingsBlockOpen"
      title="Таблица"
      icon="table"
      :subtitle="tournamentName"
      :toggle-id="standingsToggleId"
      :panel-id="standingsPanelId"
    >
      <AtomsStandingsEmpty v-if="!teams.length" icon="chart">
        Таблица появится после подтверждения команд.
      </AtomsStandingsEmpty>
      <AtomsStandingsEmpty v-else-if="!standingsRows.length" icon="chart">
        Таблица появится после первого матча.
      </AtomsStandingsEmpty>
      <OrganismsTournamentStepStandingsHero
        v-else
        :tournament-name="tournamentName"
        :teams="teams"
        :standings-rows="standingsRows"
        :effective-team-colors="effectiveTeamColors"
        :show-heading="false"
      />
    </MoleculesTournamentStandingsCollapsibleSection>

    <OrganismsTournamentStepStandingsSchedule v-if="props.readonly" v-bind="scheduleProps" />

    <MoleculesTournamentStandingsCollapsibleSection
      v-model="isRosterTotalsOpen"
      title="Составы"
      icon="players"
      :count-badge="teams.length"
      :toggle-id="rosterTotalsToggleId"
      :panel-id="rosterTotalsPanelId"
    >
      <AtomsStandingsEmpty v-if="!teams.length" icon="pitch">
        Составы появятся после подтверждения команд.
      </AtomsStandingsEmpty>
      <OrganismsTournamentStepStandingsTeamRosterTotals
        v-else
        :teams="teams"
        :players-by-team="playersByTeam"
        :team-marker="teamMarker"
        :aggregate-player-stats="rosterStats"
        :player-rating-deltas="rosterRatingDeltas"
        :playing-teams="playingTeams"
        :show-stats="playedMatchesList.length > 0 || playingTeams.length > 0"
        :can-remove="canRemovePlayer"
        @remove-player="emit('remove-player', $event)"
      />
    </MoleculesTournamentStandingsCollapsibleSection>

    <MoleculesTournamentStandingsCollapsibleSection
      v-model="isPlayedMatchesOpen"
      title="Результаты"
      icon="results"
      :count-badge="playedMatchesList.length"
      :toggle-id="playedMatchesToggleId"
      :panel-id="playedMatchesPanelId"
    >
      <OrganismsTournamentStepStandingsPlayedMatches
        :played-matches-list="playedMatchesList"
        :team-marker="teamMarker"
        :team-color-by-name="effectiveTeamColors"
        :players-by-team="playersByTeam"
        :display-player-label="displayPlayerLabelWithoutRating"
        :player-avatars-by-id="playerAvatarsById"
        :update-played-match="updatePlayedMatch"
        :delete-played-match="deletePlayedMatch"
        :show-heading="false"
        :readonly="props.readonly === true"
      />
    </MoleculesTournamentStandingsCollapsibleSection>

    <OrganismsTournamentStepStandingsMatchManagement
      v-if="props.readonly !== true"
      :teams="teams"
      :home-team="homeTeam"
      :away-team="awayTeam"
      :home-goals="homeGoals"
      :away-goals="awayGoals"
      :has-next-match="hasNextMatch"
      :can-finish-match="canFinishMatch"
      :has-played-matches="playedMatchesList.length > 0"
      :played-matches-count="playedMatchesList.length"
      :players-by-team="playersByTeam"
      :team-marker="teamMarker"
      :effective-team-colors="effectiveTeamColors"
      :display-player-label="displayPlayerLabel"
      :is-active-player="isActivePlayer"
      :select-player-for-mark="selectPlayerForMark"
      :player-stat="playerStat"
      :on-select-action="onSelectAction"
      :add-player-event="addPlayerEvent"
      :remove-player-event="removePlayerEvent"
      :go-to-next-match="handleGoToNextMatch"
      :apply-technical-defeat="handleTechnicalDefeat"
      :reset-match-stats="resetMatchStats"
      :reset-tournament-marks="handleResetTournamentMarks"
      :finish-match="handleFinishMatchShowResults"
      :finish-match-silent="handleFinishMatchSilent"
      :finish-tournament-status="finishStatus"
      :finish-tournament-error="finishErrorMessage"
      :on-finish-tournament="handleFinishTournament"
      :is-match-finished="props.isMatchFinished ?? false"
      :on-go-to-results="props.onGoToResults ?? (() => {})"
      @update:home-team="handleUpdateHomeTeam"
      @update:away-team="handleUpdateAwayTeam"
    />

    <!-- Таймер матча только при ведении турнира (не в режиме зрителя). -->
    <MoleculesMatchCountdownTimerBar v-if="props.readonly !== true && !hideCountdownTimerBar" />
  </div>
</template>

<script setup lang="ts">
import type { Player, MatchStatus } from '~/types/tournament'
import type { SavedStandingsSnapshot } from '~/composables/useTournamentWizard'
import { useStepStandingsPage, type StepStandingsPageEmit } from '~/composables/useStepStandingsPage'

const { isCollapsed: isTimerCollapsed } = useMatchTimerVisibility()

const props = defineProps<{
  tournamentName: string
  tournamentDate: string
  tournamentGeneration?: number
  venueLabel?: string
  formatLabel?: string
  teams: string[]
  teamColors: Record<string, number>
  players: Player[]
  assignmentByPlayerId: Record<number, string>
  initialSnapshot?: SavedStandingsSnapshot | null
  /** Состояние из БД для живой синхронизации с другим устройством во время матча. */
  remoteSnapshot?: SavedStandingsSnapshot | null
  remoteMatchStatus?: MatchStatus | null
  remoteLiveHomeTeam?: string | null
  remoteLiveAwayTeam?: string | null
  readonly?: boolean
  fetchRemoteStandingsSnapshot?: () => Promise<SavedStandingsSnapshot | null>
  saveNow?: () => Promise<void>
  isMatchFinished?: boolean
  onGoToResults?: () => void
}>()

const emit = defineEmits<{
  'update:snapshot': [snapshot: SavedStandingsSnapshot]
  'tournament-finished': []
  'update:matchStatus': [status: MatchStatus, homeTeam: string, awayTeam: string]
  'remove-player': [playerId: number]
}>()

const {
  hideCountdownTimerBar,
  canRemovePlayer,
  effectiveTeamColors,
  teamMarker,
  standingsRows,
  playedMatchesList,
  hasNextMatch,
  homeTeam,
  awayTeam,
  homeGoals,
  awayGoals,
  canFinishMatch,
  playersByTeam,
  selectPlayerForMark,
  isActivePlayer,
  playerStat,
  onSelectAction,
  addPlayerEvent,
  removePlayerEvent,
  updatePlayedMatch,
  deletePlayedMatch,
  resetMatchStats,
  displayPlayerLabel,
  displayPlayerLabelWithoutRating,
  rosterStats,
  rosterRatingDeltas,
  playingTeams,
  playerAvatarsById,
  standingsToggleId,
  standingsPanelId,
  rosterTotalsToggleId,
  rosterTotalsPanelId,
  playedMatchesToggleId,
  playedMatchesPanelId,
  isStandingsBlockOpen,
  isRosterTotalsOpen,
  isPlayedMatchesOpen,
  finishStatus,
  finishErrorMessage,
  handleUpdateHomeTeam,
  handleUpdateAwayTeam,
  handleFinishMatchShowResults,
  handleFinishMatchSilent,
  handleResetTournamentMarks,
  handleGoToNextMatch,
  handleTechnicalDefeat,
  handleFinishTournament,
} = useStepStandingsPage(props, emit as StepStandingsPageEmit)

const scheduleProps = computed(() => ({
  teams: props.teams,
  teamColorByName: effectiveTeamColors.value,
  playedMatchesList: playedMatchesList.value,
  homeTeam: homeTeam.value,
  awayTeam: awayTeam.value,
  hasCurrentMatch: canFinishMatch.value,
  teamMarker,
}))
</script>

