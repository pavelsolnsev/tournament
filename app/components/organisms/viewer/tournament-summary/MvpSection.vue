<template>
  <div id="summary-mvp" class="relative isolate overflow-hidden rounded-xl border border-emerald-500/30 bg-gradient-to-r from-emerald-400/15 to-white p-3 dark:to-slate-800/70 sm:p-4">
    <AtomsPitchDecoration class="pointer-events-none absolute -right-8 top-0 -z-10 w-56 -rotate-12 text-emerald-600/10 dark:text-emerald-300/10" />
    <h3 class="flex items-center gap-2 text-sm font-semibold text-emerald-800 dark:text-emerald-300">
      <AtomsRankingStatIcon icon="star" class="size-4" />
      MVP турнира
    </h3>
    <div class="mt-3 grid gap-3">
      <div
        v-for="player in mvp"
        :key="player.playerId"
        class="flex flex-wrap items-center gap-3"
      >
        <AtomsPlayerAvatar
          :photo="player.photo"
          :fallback-name="player.name"
          size="lg"
          class="max-h-10 max-w-10 min-[400px]:max-h-14 min-[400px]:max-w-14"
        />
        <div class="min-w-0 flex-1 basis-32 [overflow-wrap:anywhere]">
          <p class="text-base font-bold leading-tight sm:text-xl">
            {{ player.name }}
            <AtomsPlayerMatchCards :cards="playerMatchCards(player.tournamentStats)" />
          </p>
          <p class="mt-1.5 flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-200">
            <AtomsTeamMarkerOrLogo :team-name="player.teamName" :marker="player.teamMarker" size="sm" />
            {{ teamDisplayNameByMarker(player.teamName, player.teamMarker) }}
          </p>
        </div>
        <MoleculesViewerSummaryStats
          :stats="player.tournamentStats"
          :mvp-rating-bonus="player.mvpRatingBonus"
          class="relative z-10 [&>span]:backdrop-blur-md"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { AwardWinner } from '~/composables/useTournamentSummary'
import { playerMatchCards } from '~/utils/rosterStats'
import { teamDisplayNameByMarker } from '~/utils/teamDisplayName'

defineProps<{
  mvp: AwardWinner[]
}>()
</script>
