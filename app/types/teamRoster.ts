import type { TeamFields } from '../utils/teamStatFields'

export interface TeamMemberValues {
  id: number
  tournaments: number
  captain: boolean
  mainPlayer: boolean
  mainPlayerOverride?: boolean | null
}

export interface TeamRosterPlayer extends TeamMemberValues {
  automaticMainPlayer?: boolean
  teamMatches?: number
  injured?: boolean
  name: string
  username: string | null
  photo: string | null
  rating: number | null
}

export type TeamRosterListMember = Omit<TeamRosterPlayer, 'id' | 'tournaments'> & { id: number | null }

export type TeamRosters = Record<number, TeamRosterPlayer[]>

export interface PlayerInjuryEdit {
  original: boolean
  value: boolean
}

export interface TeamRosterEdit {
  original: TeamMemberValues[]
  members: TeamMemberValues[]
  transfers: Record<number, number[]>
  outgoing: Record<number, number>
  injuries?: Record<number, PlayerInjuryEdit>
}

export interface TeamEdit {
  original: Partial<TeamFields>
  changes: Partial<TeamFields>
  roster?: TeamRosterEdit
  avatar?: { original: string | null; value: string | null; upload?: string }
}

export function teamMemberValues({ id, tournaments, captain, mainPlayer, mainPlayerOverride }: TeamMemberValues): TeamMemberValues {
  return { id, tournaments, captain, mainPlayer, mainPlayerOverride: mainPlayerOverride ?? null }
}
