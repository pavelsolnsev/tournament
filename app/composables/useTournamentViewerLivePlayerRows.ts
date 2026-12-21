import { computed, type ComputedRef } from 'vue'
import type { Player } from '~/types/tournament'
import type { SavedStandingsSnapshot } from '~/composables/useTournamentWizard'
import type { PlayerMatchStats } from '~/composables/tournament-standings/types'
import { displayPlayerLabelWithoutRating } from '~/composables/usePlayerDisplay'
import { rosterCards, rosterFields } from '~/utils/rosterStats'

const events = [...rosterFields, ...rosterCards]

export function useTournamentViewerLivePlayerRows(
  initialSnapshot: ComputedRef<SavedStandingsSnapshot | null>,
  players: ComputedRef<Player[]>,
) {
  const byId = computed(() => new Map(players.value.map(player => [player.id, player])))

  function rows(stats: Record<number, PlayerMatchStats> = {}) {
    return Object.entries(stats).flatMap(([key, values]) => {
      if (!events.some(event => values[event.key] > 0)) return []
      const id = Number(key)
      const player = byId.value.get(id)
      return [{ id, name: player ? displayPlayerLabelWithoutRating(player) : `#${id}`, photo: player?.photo }]
    })
  }

  return computed(() => {
    const home = initialSnapshot.value?.currentHomeStats ?? {}
    const away = initialSnapshot.value?.currentAwayStats ?? {}
    return [
      { side: 'home' as const, players: rows(home), stats: home },
      { side: 'away' as const, players: rows(away), stats: away },
    ].filter(team => team.players.length)
  })
}

export type LiveViewerTeams = ReturnType<typeof useTournamentViewerLivePlayerRows>['value']
