type TournamentRef = { tournamentId: string; date: string }

export type PlayerRecord = TournamentRef & {
  playerId: number
  name: string
  photo: string | null
  goals: number
  assists: number
  saves: number
  goalContributions: number
}

export type TeamRecord = TournamentRef & {
  teamName: string
  color: number
  played: number
  wins: number
  draws: number
  losses: number
  goalsFor: number
  goalsAgainst: number
  goalDiff: number
}

export const recordStats = ['goals', 'assists', 'saves', 'goalContributions'] as const
export type TournamentRecords = Record<typeof recordStats[number], PlayerRecord[]> & { teams: TeamRecord[] }

export type PersonalBest = Record<typeof recordStats[number], number> & {
  tournaments: number
  totalGoals: number
  wasMvp: boolean
}

export type PlayerHistory = Record<number, PersonalBest>

export const teamRecordStats = ['wins', 'points', 'goalsFor', 'goalDiff'] as const
export type TeamPersonalBest = Record<typeof teamRecordStats[number], number> & { wasChampion: boolean }
export type TeamHistory = Record<string, TeamPersonalBest>

export type RecordImprovement = { label: string; previous: number; value: number }
