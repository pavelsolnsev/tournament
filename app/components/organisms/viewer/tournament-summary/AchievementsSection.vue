<template>
  <MoleculesSectionPanel :title="title" :icon="icon">
    <div class="grid gap-3 sm:grid-cols-2">
      <article
        v-for="award in awards"
        :key="award.title"
        class="min-w-0 rounded-xl border border-slate-200 bg-white px-3 dark:border-slate-700 dark:bg-slate-800/60 sm:last:odd:col-span-2 print:break-inside-avoid"
      >
        <h3 class="flex items-center gap-2 border-b border-slate-200 py-3 text-sm font-bold leading-tight dark:border-slate-700">
          <AtomsRankingStatIcon :icon="award.icon" class="size-4 text-emerald-700 dark:text-emerald-300" />
          {{ award.title }}
        </h3>
        <ul class="divide-y divide-slate-100 dark:divide-slate-700/70">
          <li v-for="(winner, index) in award.winners" :key="index" class="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 gap-y-1.5 py-2.5">
            <span v-if="winner.player" class="relative flex shrink-0">
              <AtomsPlayerAvatar :photo="winner.player.photo" :fallback-name="getPlayerDisplayName(winner.player)" size="roster" />
              <AtomsTeamMarkerOrLogo :team-name="winner.teamName" :marker="teamMarkerForRow(winner.teamName)" size="xs" class="absolute -bottom-1 -right-1" />
            </span>
            <AtomsTeamMarkerOrLogo v-else :team-name="winner.teamName" :marker="teamMarkerForRow(winner.teamName)" size="lg" />
            <div class="min-w-0 text-sm leading-normal [overflow-wrap:anywhere]">
              <p class="font-semibold">{{ winner.player ? getPlayerDisplayName(winner.player) : teamLabel(winner.teamName) }}</p>
              <p class="text-xs tabular-nums text-slate-600 dark:text-slate-300 sm:text-sm">
                <span class="font-medium text-emerald-800 dark:text-emerald-300">{{ winner.result }}</span>
              </p>
            </div>
            <MoleculesViewerSummaryMatchLine
              v-for="match in winner.matches"
              :key="match.matchNumber"
              class="col-span-2"
              :match="match"
              :team-marker-for-row="teamMarkerForRow"
              :score-pill-class="scorePillClass"
            />
          </li>
        </ul>
      </article>
    </div>
  </MoleculesSectionPanel>
</template>

<script setup lang="ts">
import type { RankingStatIcon } from '~/utils/rankingStats'
import type { Achievement } from '~/composables/tournament-summary/achievements'
import type { PlayedMatch } from '~/composables/tournament-standings/types'
import { getPlayerDisplayName } from '~/composables/usePlayerDisplay'
import { teamDisplayNameByMarker } from '~/utils/teamDisplayName'

const props = defineProps<{
  title: string
  icon: RankingStatIcon
  awards: Achievement[]
  scorePillClass: (match: PlayedMatch) => string
  teamMarkerForRow: (teamName: string) => string
}>()

function teamLabel(name: string) {
  return teamDisplayNameByMarker(name, props.teamMarkerForRow(name))
}
</script>
