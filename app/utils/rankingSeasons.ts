export const rankingArchiveSeasons = ['2026', '2025'] as const
export const currentSeasonStart = '2027-01-08'
const seasonDateFormatter = new Intl.DateTimeFormat('ru-RU', {
  day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Moscow',
})
export const currentSeasonStartLabel = seasonDateFormatter.format(new Date(currentSeasonStart))

export function tournamentArchiveSeason(date: string | null | undefined) {
  if (!date) return null
  return date >= currentSeasonStart ? null : date.slice(0, 4)
}

export type RankingArchiveSeason = (typeof rankingArchiveSeasons)[number]

export function findRankingArchiveSeason(value: unknown): RankingArchiveSeason | null {
  return rankingArchiveSeasons.find(season => season === value) ?? null
}

export function rankingSeasonQuery(season: string | null | undefined): Record<string, string> {
  return season ? { season } : {}
}
