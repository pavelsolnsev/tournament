<template>
  <div id="summary-intro" class="grid min-w-0 gap-3">
    <dl class="grid grid-cols-4 divide-x divide-slate-200 rounded-2xl border border-slate-200 bg-white py-3 shadow-sm dark:divide-slate-700 dark:border-slate-700 dark:bg-slate-800/70">
      <div v-for="item in metrics" :key="item.label" class="flex min-w-0 flex-col items-center gap-1 sm:flex-row sm:justify-center sm:gap-3">
        <dt class="flex flex-col items-center gap-1 text-xs font-medium text-slate-600 dark:text-slate-200 sm:flex-row sm:gap-2 sm:text-sm">
          <AtomsRankingStatIcon :icon="item.icon" :class="item.iconColor" class="size-5" />
          {{ item.label }}
        </dt>
        <dd class="text-xl font-bold leading-tight tabular-nums">{{ item.value }}</dd>
      </div>
    </dl>
    <div
      v-if="champion"
      id="summary-champion"
      class="relative isolate overflow-hidden rounded-2xl border border-amber-400/40 bg-gradient-to-r from-amber-100 via-white to-amber-50 p-4 dark:from-amber-400/15 dark:via-slate-800 dark:to-slate-800 sm:p-5"
    >
      <AtomsPitchDecoration class="absolute -right-8 top-1/2 -z-10 w-64 -translate-y-1/2 -rotate-12 text-amber-600/10 dark:text-amber-200/10" />
      <div class="flex items-center gap-3 sm:gap-4">
        <AtomsTeamMarkerOrLogo :team-name="champion.teamName" :marker="championMarker" size="xl" class="sm:!size-14" />
        <div class="min-w-0 flex-1">
          <h2 class="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-amber-800 dark:text-amber-300">
            <AtomsRankingStatIcon icon="trophy" class="size-4" />
            Чемпион турнира
          </h2>
          <p class="mt-1 text-xl font-extrabold leading-tight [overflow-wrap:anywhere] sm:text-2xl">
            {{ teamDisplayNameByMarker(champion.teamName, championMarker) }}
          </p>
        </div>
      </div>
      <p class="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm tabular-nums text-slate-700 dark:text-slate-200 sm:ml-[4.5rem] sm:mt-1">
        <span>Очки <b>{{ champion.points }}</b></span>
        <span>Победы <b>{{ champion.wins }}</b></span>
        <span>Разница мячей <b>{{ champion.goalDiff > 0 ? '+' : '' }}{{ champion.goalDiff }}</b></span>
      </p>
    </div>
    <nav aria-label="Разделы итогов" class="flex flex-wrap gap-1.5 print:hidden">
      <a
        v-for="item in navItems"
        :key="item.href"
        :href="item.href"
        class="inline-flex min-h-9 items-center rounded-lg border border-slate-200 bg-white px-2.5 text-[13px] font-semibold text-slate-700 transition-colors hover:border-emerald-500 hover:text-emerald-800 focus-visible:ring-2 focus-visible:ring-emerald-500 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-200 dark:hover:border-emerald-400 dark:hover:text-emerald-300 sm:text-sm"
        @click="onNavClick($event, item.href)"
      >
        {{ item.label }}
      </a>
    </nav>
  </div>
</template>

<script setup lang="ts">
import type { StandingsRow } from '~/components/organisms/standings/Table.vue'
import type { TournamentSummaryStats } from '~/composables/useTournamentSummary'
import { rosterFields } from '~/utils/rosterStats'
import { rankingStatAppearance } from '~/utils/rankingStats'
import { teamDisplayNameByMarker } from '~/utils/teamDisplayName'

const props = defineProps<{
  stats: TournamentSummaryStats
  champion: StandingsRow | null
  championMarker: string
  navItems: { href: string; label: string }[]
}>()

const metrics = computed(() => [
  { ...rankingStatAppearance('gamesPlayed'), label: 'Матчи', value: props.stats.totalMatches },
  { ...rosterFields[0], value: props.stats.totalGoals },
  { ...rosterFields[1], value: props.stats.totalAssists },
  { ...rosterFields[2], value: props.stats.totalSaves },
])

// Скролл идёт в #scroll-root (body фиксирован), поэтому scrollIntoView часто без анимации — крутим контейнер сами.
const SCROLL_ROOT_SELECTOR = '#scroll-root'
const NAV_SCROLL_PADDING_PX = 12
const NAV_SCROLL_DURATION_MS = 420
let navScrollRafId: number | null = null

// Плавность делаем вручную через rAF, чтобы анимация работала стабильно именно в #scroll-root.
function animateScrollTop(root: HTMLElement, targetTop: number) {
  if (navScrollRafId !== null) {
    cancelAnimationFrame(navScrollRafId)
    navScrollRafId = null
  }

  const startTop = root.scrollTop
  const distance = targetTop - startTop
  if (Math.abs(distance) < 1) return
  const startTs = performance.now()

  // Easing для мягкого старта и мягкой остановки, чтобы движение выглядело естественно.
  const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

  const step = (now: number) => {
    const elapsed = now - startTs
    const progress = Math.min(1, elapsed / NAV_SCROLL_DURATION_MS)
    const eased = easeInOutCubic(progress)
    root.scrollTop = startTop + distance * eased
    if (progress < 1) {
      navScrollRafId = requestAnimationFrame(step)
    } else {
      navScrollRafId = null
    }
  }

  navScrollRafId = requestAnimationFrame(step)
}

function onNavClick(e: MouseEvent, href: string) {
  e.preventDefault()
  const id = href.startsWith('#') ? href.slice(1) : href
  const el = document.getElementById(id)
  const root = document.querySelector(SCROLL_ROOT_SELECTOR)
  if (el && root instanceof HTMLElement) {
    const rootRect = root.getBoundingClientRect()
    const elRect = el.getBoundingClientRect()
    const top = root.scrollTop + (elRect.top - rootRect.top) - NAV_SCROLL_PADDING_PX - (parseFloat(getComputedStyle(root).scrollPaddingTop) || 0)
    animateScrollTop(root, Math.max(0, top))
  }
  if (import.meta.client) {
    history.replaceState(history.state, '', href)
  }
}

// При размонтировании останавливаем незавершённую анимацию, чтобы не было «висячих» кадров.
onUnmounted(() => {
  if (navScrollRafId !== null) {
    cancelAnimationFrame(navScrollRafId)
    navScrollRafId = null
  }
})
</script>
