<template>
  <MoleculesSectionPanel v-if="groups.length" id="summary-team-achievements" title="Командные достижения" icon="trophy">
    <div class="grid items-start gap-3 sm:grid-cols-2">
      <article
        v-for="{ teamName, achievements } in groups"
        :key="teamName"
        class="min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800/60 print:break-inside-avoid"
        :class="{ 'sm:col-span-2': groups.length === 1 }"
      >
        <h3 class="flex min-w-0 items-center gap-2 border-b border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-bold leading-tight dark:border-slate-700 dark:bg-slate-800">
          <AtomsTeamMarkerOrLogo :team-name="teamName" :marker="teamMarkerForRow(teamName)" size="lg" aria-hidden="true" />
          <span class="min-w-0 [overflow-wrap:anywhere]">{{ label(teamName) }}</span>
        </h3>
        <ul class="divide-y divide-slate-100 px-3 dark:divide-slate-700/70">
          <li v-for="achievement in achievements" :key="achievement.title" class="flex items-start gap-2 py-2">
            <AtomsRankingStatIcon :icon="achievement.icon" class="mt-0.5 size-4 shrink-0 text-emerald-700 dark:text-emerald-300" />
            <div class="min-w-0 [overflow-wrap:anywhere]">
              <p class="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                <span class="text-sm font-semibold">{{ achievement.title }}</span>
                <span v-if="achievement.result" class="text-xs tabular-nums text-emerald-800 dark:text-emerald-300">{{ achievement.result }}</span>
              </p>
              <p v-for="match in achievement.matches" :key="match.matchNumber" class="mt-0.5 text-xs leading-normal tabular-nums text-slate-600 dark:text-slate-300">
                {{ formatAchievementMatch(match, label) }}
              </p>
            </div>
          </li>
        </ul>
      </article>
    </div>
  </MoleculesSectionPanel>
</template>

<script setup lang="ts">
import type { TeamAchievementGroup } from '~/composables/tournament-summary/teamAchievements'
import { formatAchievementMatch } from '~/composables/tournament-summary/achievements'
import { teamDisplayNameByMarker } from '~/utils/teamDisplayName'

const props = defineProps<{
  groups: TeamAchievementGroup[]
  teamMarkerForRow: (teamName: string) => string
}>()

function label(teamName: string) {
  return teamDisplayNameByMarker(teamName, props.teamMarkerForRow(teamName))
}
</script>
