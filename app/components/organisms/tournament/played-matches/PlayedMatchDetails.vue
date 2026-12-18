<template>
  <div
    class="[container-name:match-details] [container-type:inline-size]"
    :class="{ 'border-t border-slate-200 dark:border-slate-700': !omitTopBorder }"
  >
    <p v-if="!teams.length" class="px-3 py-4 text-center text-sm text-slate-600 dark:text-slate-300">
      Нет отмеченных игроков.
    </p>
    <div v-else class="lineups grid grid-cols-1 divide-y divide-slate-200 dark:divide-slate-700">
      <MoleculesTournamentMatchTeamPlayers
        v-for="team in teams"
        :key="team.side"
        :name="team.name"
        :marker="teamMarker(team.name)"
        :players="team.players"
        :stats="team.stats"
        :embedded="embedded && teams.length === 2"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { PlayedMatch, Side } from '~/composables/tournament-standings/types'
import { stripRatingFromDisplayLabel } from '~/composables/usePlayerDisplay'
import { archiveSideStats } from '~/utils/archiveMatchStats'
import MoleculesTournamentMatchTeamPlayers from '~/components/molecules/tournament/MatchTeamPlayers.vue'

const props = defineProps<{
  match: PlayedMatch
  teamMarker: (teamName: string) => string
  playerAvatarsById?: Record<number, { photo: string | null; name: string }>
  embedded?: boolean
  omitTopBorder?: boolean
}>()

function teamDetails(side: Side) {
  const match = props.match
  const marked = match[`${side}Players`] ?? []
  const players = marked.map(player => {
    const profile = props.playerAvatarsById?.[player.playerId]
    return {
      id: player.playerId,
      name: profile?.name || stripRatingFromDisplayLabel(player.name),
      photo: profile?.photo,
    }
  })
  return { side, name: match[`${side}Team`], players, stats: archiveSideStats(match[`${side}Stats`], marked) }
}

const teams = computed(() => [teamDetails('home'), teamDetails('away')].filter(team => team.players.length))
</script>

<style scoped>
@container (min-width: 38rem) {
  .lineups {
    @apply grid-cols-2 divide-x divide-y-0;
  }

  .lineups > :only-child {
    grid-column: 1 / -1;
  }
}
</style>
