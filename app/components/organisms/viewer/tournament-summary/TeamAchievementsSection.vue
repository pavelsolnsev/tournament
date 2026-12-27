<template>
  <MoleculesSectionPanel v-if="groups.length" id="summary-team-achievements" title="Командные достижения" icon="trophy">
    <div class="grid gap-3 sm:grid-cols-2">
      <article
        v-for="{ teamName, achievements } in groups"
        :key="teamName"
        class="min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800/60 sm:last:odd:col-span-2 print:break-inside-avoid"
      >
        <h3 class="flex min-w-0 items-center gap-2 border-b border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-bold leading-tight dark:border-slate-700 dark:bg-slate-800">
          <AtomsTeamMarkerOrLogo :team-name="teamName" :marker="teamMarkerForRow(teamName)" size="lg" aria-hidden="true" />
          <span class="min-w-0 [overflow-wrap:anywhere]">{{ label(teamName) }}</span>
        </h3>
        <ul class="divide-y divide-slate-100 px-3 dark:divide-slate-700/70">
          <li v-for="achievement in achievements" :key="achievement.title" class="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-x-2 gap-y-1.5 py-2">
            <AtomsRankingStatIcon :icon="achievement.icon" class="mt-0.5 size-4 shrink-0 text-emerald-700 dark:text-emerald-300" />
            <p class="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 [overflow-wrap:anywhere]">
              <span class="text-sm font-semibold">{{ achievement.title }}</span>
              <span v-if="achievement.result" class="text-xs tabular-nums text-emerald-800 dark:text-emerald-300">{{ achievement.result }}</span>
            </p>
            <div v-if="achievement.matches?.length" class="col-span-2 grid grid-cols-[repeat(auto-fit,minmax(min(100%,16rem),1fr))] gap-1.5">
              <MoleculesViewerSummaryMatchLine
                v-for="match in achievement.matches"
                :key="match.matchNumber"
                :match="match"
                :team-marker-for-row="teamMarkerForRow"
                :score-pill-class="scorePillClass"
              />
            </div>
          </li>
        </ul>
      </article>
    </div>
  </MoleculesSectionPanel>
</template>

<script setup lang="ts">
import type { TeamAchievementGroup } from '~/composables/tournament-summary/teamAchievements'
import type { PlayedMatch } from '~/composables/tournament-standings/types'
import { teamDisplayNameByMarker } from '~/utils/teamDisplayName'

const props = defineProps<{
  groups: TeamAchievementGroup[]
  scorePillClass: (match: PlayedMatch) => string
  teamMarkerForRow: (teamName: string) => string
}>()

function label(teamName: string) {
  return teamDisplayNameByMarker(teamName, props.teamMarkerForRow(teamName))
}
</script>
