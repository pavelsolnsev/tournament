import type { TeamRosterPlayer } from '~/types/teamRoster'

type TeamRosterRoles = Pick<TeamRosterPlayer, 'captain' | 'mainPlayer' | 'mainPlayerOverride' | 'automaticMainPlayer'>
type TeamRosterOrderFields = TeamRosterRoles & Pick<TeamRosterPlayer, 'teamMatches'>

export function isMainTeamPlayer(player: TeamRosterRoles): boolean {
  return player.mainPlayerOverride ?? (player.mainPlayer || player.automaticMainPlayer === true)
}

function rolePriority(player: TeamRosterRoles): number {
  return player.captain ? 2 : Number(isMainTeamPlayer(player))
}

export function compareTeamRosterPlayers(a: TeamRosterOrderFields, b: TeamRosterOrderFields): number {
  return rolePriority(b) - rolePriority(a) || (b.teamMatches ?? 0) - (a.teamMatches ?? 0)
}
