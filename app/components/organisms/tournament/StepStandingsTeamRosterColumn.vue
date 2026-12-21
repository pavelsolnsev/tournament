<template>
  <MoleculesTournamentMatchTeamPlayers
    :name="teamName"
    :marker="teamMarker(teamName)"
    :players="lineup"
    :stats="stats"
    :active-id="activeId"
    editable
    embedded
    @select="selectPlayerForMark(side, $event)"
  >
    <template #controls="{ playerId }">
      <MoleculesTournamentMatchEventControls
        :stats="stats[playerId]"
        @close="selectPlayerForMark(side, playerId)"
        @change="(key, delta) => changeStat(playerId, key, delta)"
      />
    </template>
  </MoleculesTournamentMatchTeamPlayers>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Player } from '~/types/tournament'
import type { Side, StatKey } from '~/composables/tournament-standings/types'
import type { StepStandingsMatchManagementProps } from '~/composables/useStepStandingsMatchManagement'
import { displayPlayerLabelWithoutRating } from '~/composables/usePlayerDisplay'
import MoleculesTournamentMatchTeamPlayers from '~/components/molecules/tournament/MatchTeamPlayers.vue'
import MoleculesTournamentMatchEventControls from '~/components/molecules/tournament/MatchEventControls.vue'

const props = defineProps<{
  side: Side
  teamName: string
  players: Player[]
  teamMarker: StepStandingsMatchManagementProps['teamMarker']
  isActivePlayer: StepStandingsMatchManagementProps['isActivePlayer']
  selectPlayerForMark: StepStandingsMatchManagementProps['selectPlayerForMark']
  playerStat: StepStandingsMatchManagementProps['playerStat']
  addPlayerEvent: StepStandingsMatchManagementProps['addPlayerEvent']
  removePlayerEvent: StepStandingsMatchManagementProps['removePlayerEvent']
}>()

const lineup = computed(() => props.players.map(player => ({
  id: player.id,
  name: displayPlayerLabelWithoutRating(player),
  photo: player.photo,
})))
const activeId = computed(() => props.players.find(player => props.isActivePlayer(props.side, player.id))?.id)
const stats = computed(() => Object.fromEntries(props.players.map(player => [player.id, props.playerStat(props.side, player.id)])))

function changeStat(id: number, key: StatKey, delta: number) {
  if (delta === 1) props.addPlayerEvent(props.side, id, key)
  else props.removePlayerEvent(props.side, id, key)
  props.selectPlayerForMark(props.side, id)
}
</script>
