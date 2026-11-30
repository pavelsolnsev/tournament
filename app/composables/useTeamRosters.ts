import type { TeamRosters } from '~/types/teamRoster'

const key = 'team-rosters'

export function useTeamRosters() {
  return useLazyFetch<TeamRosters>('/api/teams/rosters', { key, default: () => ({}), dedupe: 'defer' })
}

export function usePlayerTeams() {
  const { data: teams } = useTeamDirectory()
  const { data: rosters } = useTeamRosters()
  return (playerId: number) => teams.value.filter(team =>
    (rosters.value[team.id] ?? []).some(member => member.id === playerId),
  )
}
