export const rankingArchiveSeasons = ['2025'] as const

export type RankingArchiveSeason = (typeof rankingArchiveSeasons)[number]

export function findRankingArchiveSeason(value: unknown): RankingArchiveSeason | null {
  return rankingArchiveSeasons.find(season => season === value) ?? null
}

export function rankingSeasonQuery(season: RankingArchiveSeason | null | undefined): Record<string, string> {
  return season ? { season } : {}
}
