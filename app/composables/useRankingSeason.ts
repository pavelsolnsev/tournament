import { useQuery } from '@tanstack/vue-query'
import type { RankingSeasonData } from '~/types/rankingSeason'
import { findRankingArchiveSeason } from '~/utils/rankingSeasons'

export function useRankingSeason() {
  const route = useRoute()
  const season = computed(() => findRankingArchiveSeason(route.query.season))
  const query = useQuery({
    queryKey: computed(() => ['ranking-season', season.value] as const),
    enabled: computed(() => import.meta.client && season.value !== null),
    async queryFn({ queryKey: [, year], signal }) {
      if (!year) return null
      return $fetch<RankingSeasonData>(`/ranking-seasons/${year}.json`, { signal })
    },
    staleTime: Infinity,
  })

  const archiveStatus = computed(() => {
    if (query.isError.value) return 'error'
    return query.isSuccess.value ? 'success' : 'pending'
  })

  return { season, archive: query.data, archiveStatus, refreshArchive: query.refetch }
}
