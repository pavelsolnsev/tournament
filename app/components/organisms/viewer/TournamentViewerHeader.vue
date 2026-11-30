<template>
  <section class="border-b border-slate-200 dark:border-slate-800 print:hidden">
    <div class="mx-auto flex min-h-12 w-full min-w-0 max-w-4xl flex-wrap items-center gap-2 px-4 py-2 sm:px-6">
      <div
        v-if="matchStatus || tournamentName"
        class="flex min-w-0 flex-1 items-center gap-2"
      >
        <h1 class="min-w-0 break-words text-base font-bold leading-tight text-slate-800 dark:text-slate-50 sm:text-lg">
          {{ tournamentName || 'Турнир РФОИ' }}
        </h1>
      </div>
      <button
        v-if="onBackToAdmin"
        type="button"
        class="ml-auto inline-flex h-10 shrink-0 items-center gap-1 rounded-xl px-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 dark:text-slate-300 dark:hover:bg-slate-800"
        aria-label="Вернуться в управление"
        @click="onBackToAdmin"
      >
        <svg class="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M15 18l-6-6 6-6" />
        </svg>
        Управление
      </button>
    </div>

    <div
      v-if="matchStatus === 'live' && liveHomeTeam && liveAwayTeam"
      class="border-t border-red-500/20 bg-red-500/5"
    >
      <div
        class="mx-auto flex w-full min-w-0 max-w-4xl items-center justify-center gap-2 px-4 sm:px-6 pt-2 pb-1"
      >
        <span
          class="min-w-0 flex items-center justify-end gap-1.5 text-right text-sm font-semibold text-slate-800 dark:text-slate-100 flex-1"
        >
          <AtomsTeamMarkerOrLogo
            :team-name="liveHomeTeam"
            :marker="liveHomeMarker"
            size="md"
          />
          <span class="truncate">{{ teamDisplayNameByMarker(liveHomeTeam, liveHomeMarker) }}</span>
        </span>
        <span
          class="shrink-0 inline-flex min-w-[3.5rem] items-center justify-center rounded-lg px-2 py-0.5 text-center text-base font-extrabold tabular-nums tracking-tight ring-1"
          :class="liveScorePillClass"
        >
          {{ liveHomeScore }}&thinsp;:&thinsp;{{ liveAwayScore }}
        </span>
        <span
          class="min-w-0 flex items-center justify-start gap-1.5 text-left text-sm font-semibold text-slate-800 dark:text-slate-100 flex-1"
        >
          <span class="truncate">{{ teamDisplayNameByMarker(liveAwayTeam, liveAwayMarker) }}</span>
          <AtomsTeamMarkerOrLogo
            :team-name="liveAwayTeam"
            :marker="liveAwayMarker"
            size="md"
          />
        </span>
      </div>

      <div
        v-if="livePlayerRows.length > 0"
        class="mx-auto w-full min-w-0 max-w-4xl px-4 sm:px-6 pb-2.5"
      >
        <div class="mb-2 border-t border-red-500/15" />
        <div class="grid grid-cols-2 gap-x-2">
          <div class="flex flex-col gap-1">
            <div
              v-for="row in livePlayerRows.filter((r) => r.side === 'home')"
              :key="row.playerId"
              class="flex min-w-0 items-center gap-1"
              :class="
                row.badges.length > maxVisibleBadges &&
                  'cursor-pointer select-none'
              "
              @click="
                row.badges.length > maxVisibleBadges &&
                  togglePlayerExpand(row.playerId)
              "
            >
              <AtomsPlayerAvatar
                class="shrink-0"
                size="xs"
                :photo="row.photo"
                :fallback-name="row.avatarFallbackName"
              />
              <span
                class="min-w-0 truncate text-[11px] font-medium leading-none text-slate-800 dark:text-slate-100"
              >{{ row.name }}</span>
              <div class="flex shrink-0 items-center gap-0.5">
                <span
                  v-for="badge in row.badges.slice(
                    0,
                    visibleBadgeCount(row.playerId, row.badges.length),
                  )"
                  :key="badge.key"
                  class="inline-flex items-center gap-0.5 rounded-md px-1 py-0.5 text-[10px] font-semibold tabular-nums leading-none"
                  :class="badge.bgClass + ' ' + badge.textClass"
                >
                  {{ badge.icon }}{{ badge.count }}
                </span>
                <span
                  v-if="
                    row.badges.length > maxVisibleBadges &&
                      !expandedPlayerIds.has(row.playerId)
                  "
                  class="inline-flex items-center rounded-md px-1 py-0.5 text-[10px] font-semibold leading-none bg-slate-200/80 text-slate-600 dark:bg-slate-700/80 dark:text-slate-400 transition-opacity"
                >+{{ row.badges.length - maxVisibleBadges }}</span>
              </div>
            </div>
          </div>
          <div class="flex flex-col gap-1">
            <div
              v-for="row in livePlayerRows.filter((r) => r.side === 'away')"
              :key="row.playerId"
              class="flex min-w-0 items-center justify-end gap-1"
              :class="
                row.badges.length > maxVisibleBadges &&
                  'cursor-pointer select-none'
              "
              @click="
                row.badges.length > maxVisibleBadges &&
                  togglePlayerExpand(row.playerId)
              "
            >
              <div class="flex shrink-0 items-center gap-0.5">
                <span
                  v-if="
                    row.badges.length > maxVisibleBadges &&
                      !expandedPlayerIds.has(row.playerId)
                  "
                  class="inline-flex items-center rounded-md px-1 py-0.5 text-[10px] font-semibold leading-none bg-slate-200/80 text-slate-600 dark:bg-slate-700/80 dark:text-slate-400 transition-opacity"
                >+{{ row.badges.length - maxVisibleBadges }}</span>
                <span
                  v-for="badge in row.badges.slice(
                    0,
                    visibleBadgeCount(row.playerId, row.badges.length),
                  )"
                  :key="badge.key"
                  class="inline-flex items-center gap-0.5 rounded-md px-1 py-0.5 text-[10px] font-semibold tabular-nums leading-none"
                  :class="badge.bgClass + ' ' + badge.textClass"
                >
                  {{ badge.icon }}{{ badge.count }}
                </span>
              </div>
              <span
                class="min-w-0 truncate text-[11px] font-medium leading-none text-slate-800 dark:text-slate-100"
              >{{ row.name }}</span>
              <AtomsPlayerAvatar
                class="shrink-0"
                size="xs"
                :photo="row.photo"
                :fallback-name="row.avatarFallbackName"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import type { LiveViewerPlayerRow } from '~/composables/useTournamentViewerLivePlayerRows'
import type { MatchStatus } from '~/types/tournament'
import { teamDisplayNameByMarker } from '~/utils/teamDisplayName'

defineProps<{
  tournamentName: string
  matchStatus?: MatchStatus
  liveHomeTeam: string
  liveAwayTeam: string
  liveHomeMarker: string
  liveAwayMarker: string
  liveHomeScore: number
  liveAwayScore: number
  liveScorePillClass: string
  livePlayerRows: LiveViewerPlayerRow[]
  expandedPlayerIds: Set<number>
  maxVisibleBadges: number
  togglePlayerExpand: (playerId: number) => void
  visibleBadgeCount: (playerId: number, totalBadges: number) => number
  onBackToAdmin?: () => void
}>()

</script>
