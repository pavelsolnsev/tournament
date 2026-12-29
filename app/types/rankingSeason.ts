import type { Player, TeamStanding } from '~/types/tournament'
import type { RankingArchiveSeason } from '~/utils/rankingSeasons'

type TeamMatchStat = 'wins' | 'draws' | 'losses' | 'goals_scored' | 'goals_conceded' | 'goal_difference'

export type TeamRankingRow = Omit<TeamStanding, TeamMatchStat> & Partial<Pick<TeamStanding, TeamMatchStat>>

export interface RankingArchiveTeam extends TeamRankingRow {
  roster: {
    playerId: number | null
    name: string
    photo: string | null
    captain: boolean
    mainPlayer?: boolean
    teamMatches?: number
  }[]
}

export interface RankingSeasonData {
  season: RankingArchiveSeason
  players: Player[]
  teams: RankingArchiveTeam[]
}
