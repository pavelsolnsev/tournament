import type { TeamStanding } from '~/types/tournament'
import { normalizeTeamName } from '~/utils/teamNames'
import { teamAvatarUrl } from '~/utils/teamAvatarUrl'
import { getTeamLogoFallbackSrc, getTeamLogoSrc } from '~/utils/teamLogos'

const key = 'team-directory'

export function useTeamDirectory() {
  return useLazyFetch<TeamStanding[]>('/api/teams', { key, default: () => [], dedupe: 'defer' })
}

export function useTeamAvatar(name: () => string, avatar?: () => string | null | undefined) {
  const { data } = useNuxtData<TeamStanding[]>(key)
  return computed(() => {
    const teamName = name()
    const selected = avatar?.()
    const key = normalizeTeamName(teamName).toLowerCase()
    const custom = teamAvatarUrl(selected === undefined
      ? data.value?.find(team => normalizeTeamName(team.name).toLowerCase() === key)?.avatar
      : selected)
    const src = custom ?? getTeamLogoSrc(teamName)
    return { src, fallback: custom ? null : getTeamLogoFallbackSrc(src) }
  })
}
