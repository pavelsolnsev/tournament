<template>
  <MoleculesSectionPanel v-if="pair" id="summary-head-to-head" title="Очные встречи" icon="handshake">
    <div v-if="pairs.length > 1" class="mb-3 min-w-0 space-y-1.5 print:hidden">
      <span class="block text-sm font-semibold">Пара команд</span>
      <MoleculesDropdownSelect
        :model-value="pair.id"
        :options="pairOptions"
        variant="field"
        trigger-class="!h-auto min-h-12 dark:!bg-slate-800/60"
        title="Пара команд"
        @update:model-value="selectPair"
      >
        <template #selection>
          <MoleculesViewerTeamPairLabel :pair="pair" :team-marker-for-row="teamMarkerForRow" class="pl-6" />
        </template>
        <template #option="{ option }">
          <MoleculesViewerTeamPairLabel
            :pair="pairsById.get(String(option.value)) ?? pair"
            :team-marker-for-row="teamMarkerForRow"
            :class="{ 'pr-6': option.value !== pair.id }"
          />
        </template>
      </MoleculesDropdownSelect>
    </div>

    <div class="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800/60">
      <table class="w-full table-fixed text-center text-sm">
        <caption class="sr-only">Итоги очных встреч</caption>
        <thead>
          <tr>
            <th scope="col" class="w-24 px-2 text-left text-xs font-medium text-slate-600 dark:text-slate-300 sm:w-32 sm:text-sm">Показатель</th>
            <th v-for="team in [pair.teamA, pair.teamB]" :key="team" scope="col" class="px-2 py-3">
              <span class="flex flex-wrap items-center justify-center gap-1.5 leading-tight">
                <AtomsTeamMarkerOrLogo :team-name="team" :marker="teamMarkerForRow(team)" size="md" aria-hidden="true" />
                <span class="min-w-0 [overflow-wrap:anywhere]">{{ teamLabel(team) }}</span>
              </span>
            </th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-200 border-t border-slate-200 tabular-nums dark:divide-slate-700 dark:border-slate-700">
          <tr>
            <th scope="row" class="p-2 text-left text-xs font-medium text-slate-600 dark:text-slate-300 sm:text-sm">Голы</th>
            <td class="p-2 font-bold">{{ pair.gfA }}</td>
            <td class="p-2 font-bold">{{ pair.gfB }}</td>
          </tr>
          <tr>
            <th scope="row" class="p-2 text-left text-xs font-medium text-slate-600 dark:text-slate-300 sm:text-sm">Очки</th>
            <td class="p-2 font-bold" :class="pair.ptsA > pair.ptsB && 'text-emerald-700 dark:text-emerald-300'">{{ pair.ptsA }}</td>
            <td class="p-2 font-bold" :class="pair.ptsB > pair.ptsA && 'text-emerald-700 dark:text-emerald-300'">{{ pair.ptsB }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <h3 class="mb-2 mt-4 text-sm font-semibold">Матчи <span class="ml-1 font-medium text-slate-600 dark:text-slate-300">{{ pair.matches.length }}</span></h3>
    <ul class="space-y-2 [container-type:inline-size]">
      <li
        v-for="match in pair.matches"
        :key="match.matchNumber"
        class="min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800/60"
      >
        <MoleculesTournamentMatchScoreboard
          :match="match"
          :team-marker="teamMarkerForRow"
          :score-class="scorePillClass(match)"
          :expanded="openMatch === match.matchNumber"
          compact
          @click="openMatch = openMatch === match.matchNumber ? null : match.matchNumber"
        />
        <OrganismsTournamentPlayedMatchesPlayedMatchDetails
          v-if="openMatch === match.matchNumber"
          :match="match"
          :team-marker="teamMarkerForRow"
          :player-avatars-by-id="playerAvatarsById"
        />
      </li>
    </ul>
  </MoleculesSectionPanel>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import type { PlayedMatch } from '~/composables/tournament-standings/types'
import type { HeadToHeadPair } from '~/composables/tournament-summary/headToHead'
import { teamDisplayNameByMarker } from '~/utils/teamDisplayName'

const props = defineProps<{
  pairs: HeadToHeadPair[]
  teamMarkerForRow: (teamName: string) => string
  scorePillClass: (match: PlayedMatch) => string
  playerAvatarsById: Record<number, { photo: string | null; name: string }>
}>()

const pairId = ref('')
const openMatch = ref<number | null>(null)
const pairsById = computed(() => new Map(props.pairs.map(item => [item.id, item])))
const pair = computed(() => pairsById.value.get(pairId.value) ?? props.pairs[0])
const pairOptions = computed(() => props.pairs.map(({ id, teamA, teamB }) => ({
  value: id,
  label: `${teamLabel(teamA)} против ${teamLabel(teamB)}`,
})))

function teamLabel(teamName: string) {
  return teamDisplayNameByMarker(teamName, props.teamMarkerForRow(teamName))
}

function selectPair(value: string | number) {
  pairId.value = String(value)
  openMatch.value = null
}
</script>
