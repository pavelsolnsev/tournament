import type { TeamRosterPlayer } from '~/types/teamRoster'

type TeamRosterRoles = Pick<TeamRosterPlayer, 'captain' | 'mainPlayer' | 'automaticMainPlayer'>

export function isMainTeamPlayer(player: TeamRosterRoles): boolean {
  return player.mainPlayer || player.automaticMainPlayer === true
}

function rolePriority(player: TeamRosterRoles): number {
  return player.captain ? 2 : Number(isMainTeamPlayer(player))
}

export function compareTeamRosterRoles(a: TeamRosterRoles, b: TeamRosterRoles): number {
  return rolePriority(b) - rolePriority(a)
}
