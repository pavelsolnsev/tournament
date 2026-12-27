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

export const teamRecordStats = ['wins', 'points', 'goalsFor', 'goalDiff'] as const
export type PlayerRecordBests = Partial<Record<typeof recordStats[number], number>>
export type TeamRecordBests = Partial<Record<typeof teamRecordStats[number], number>>
export type RecordHolders = Partial<Record<keyof PlayerRecordBests | keyof TeamRecordBests | 'mvp', string[]>>

export type PreviousTournamentRecords = {
  players: PlayerRecordBests
  teams: TeamRecordBests
  holders?: RecordHolders
  mvp: { best: number; counts: Record<number, number> }
}

export type RecordImprovement = { label: string; previous: number; value: number; previousHolders?: string[] }
