import type { SavedTournamentContext } from '../composables/tournament-wizard/savedContextTypes'

export function emptyTournamentState(tournamentGeneration = 0): SavedTournamentContext {
  return {
    tournamentGeneration,
    step: 0,
    tournamentName: '',
    tournamentDate: '',
    venueLabel: '',
    formatLabel: '',
    selectedIds: [],
    paidPlayerIds: [],
    vkTeamLabelByPlayerId: {},
    vkTeamSlots: [],
    vkTeamLimits: {},
    vkListTournament: false,
    assignmentByPlayerId: {},
    confirmedTeamNames: [],
    teamColors: {},
    standingsSnapshot: null,
    matchStatus: 'upcoming',
    liveHomeTeam: '',
    liveAwayTeam: '',
  }
}
