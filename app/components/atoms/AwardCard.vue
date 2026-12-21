<template>
  <div class="min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800/50">
    <div class="flex flex-wrap items-center gap-2 px-3 py-2.5">
      <span class="grid size-8 shrink-0 place-items-center rounded-lg" :class="accent">
        <AtomsRankingStatIcon :icon="icon" class="size-5" />
      </span>
      <h3 class="flex-1 text-sm font-semibold">{{ label }}</h3>
      <p class="rounded-lg px-2 py-1 text-sm font-bold tabular-nums" :class="accent">{{ valueLabel }}</p>
    </div>
    <div
      v-for="winner in winners"
      :key="winner.playerId"
      class="flex items-center gap-2.5 border-t border-slate-200 px-3 py-2.5 dark:border-slate-700"
    >
      <AtomsPlayerAvatar :photo="winner.photo" :fallback-name="winner.name" size="md" />
      <span class="min-w-0 flex-1 text-sm font-semibold leading-tight [overflow-wrap:anywhere]">{{ winner.name }}</span>
      <AtomsTeamMarkerOrLogo :team-name="winner.teamName" :marker="winner.teamMarker" size="md" :title="winner.teamName" />
    </div>
  </div>
</template>

<script setup lang="ts">
import type { AwardWinner } from '~/composables/useTournamentSummary'

import type { RankingStatIcon } from '~/utils/rankingStats'

defineProps<{
  icon: RankingStatIcon
  label: string
  valueLabel: string
  accent: string
  winners: AwardWinner[]
}>()
</script>
