<template>
  <MoleculesTournamentStandingsCollapsibleSection
    v-if="hasCurrentMatch && homeTeam && awayTeam"
    v-model="showAll"
    title="Все матчи"
    icon="calendar"
    aria-label="Расписание матчей"
    :subtitle="progress"
    :toggle-id="`schedule-toggle-${uid}`"
    :panel-id="`schedule-panel-${uid}`"
  >
    <ol class="divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:divide-slate-700/70 dark:border-slate-700 dark:bg-slate-800/70">
      <li
        v-for="row in allRows"
        :key="row.number"
        class="grid min-h-11 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-1 px-1.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 sm:gap-3 sm:px-4 sm:text-sm"
        :class="row.kind === 'current' && 'bg-emerald-500/10'"
        :aria-current="row.kind === 'current' ? 'step' : undefined"
      >
        <span class="flex min-w-0 items-center gap-1 sm:gap-1.5 text-right" :class="row.winner === 'home' && 'font-bold text-slate-950 dark:text-white'">
          <span class="mr-auto text-xs tabular-nums text-slate-500 dark:text-slate-400">{{ row.number }}</span>
          <span class="min-w-0 [overflow-wrap:anywhere]">{{ teamDisplayNameByMarker(row.home, teamMarker(row.home)) }}</span>
          <AtomsTeamMarkerOrLogo aria-hidden="true" :team-name="row.home" :marker="teamMarker(row.home)" size="sm" />
        </span>
        <span
          class="min-w-12 whitespace-nowrap rounded-md px-1 py-1 text-center font-bold tabular-nums sm:min-w-14"
          :class="row.kind === 'played' ? ['ring-1 ring-inset', row.scoreClass]
            : row.kind === 'current' ? 'bg-emerald-500/15 text-[11px] text-emerald-800 dark:text-emerald-300' : 'text-slate-400'"
        >{{ row.kind === 'current' ? 'В игре' : row.score || '—' }}</span>
        <span class="flex min-w-0 items-center gap-1 sm:gap-1.5" :class="row.winner === 'away' && 'font-bold text-slate-950 dark:text-white'">
          <AtomsTeamMarkerOrLogo aria-hidden="true" :team-name="row.away" :marker="teamMarker(row.away)" size="sm" />
          <span class="min-w-0 [overflow-wrap:anywhere]">{{ teamDisplayNameByMarker(row.away, teamMarker(row.away)) }}</span>
        </span>
      </li>
    </ol>
  </MoleculesTournamentStandingsCollapsibleSection>
</template>

<script setup lang="ts">
import { computed, ref, useId } from 'vue'
import MoleculesTournamentStandingsCollapsibleSection from '~/components/molecules/tournament/StandingsCollapsibleSection.vue'
import type { PlayedMatch } from '~/composables/tournament-standings/types'
import { forecastSchedule, type ScheduledMatch } from '~/composables/tournament-standings/schedule'
import { plannedMatchesTotal } from '~/composables/tournament-standings/plannedMatches'
import { useTeamColors } from '~/composables/useTeamColors'
import { resolveTeamColorIndex } from '~/utils/teamNames'
import { teamDisplayNameByMarker } from '~/utils/teamDisplayName'

const props = defineProps<{
  teams: string[]
  teamColorByName?: Record<string, number>
  playedMatchesList: PlayedMatch[]
  /** Пара текущего матча и идёт ли он (ещё не записан в сыгранные). */
  homeTeam: string
  awayTeam: string
  hasCurrentMatch: boolean
  teamMarker: (teamName: string) => string
}>()

const uid = useId()
const showAll = ref(false)
const { getMatchScorePillClass } = useTeamColors()

function colorIndex(name: string) {
  return resolveTeamColorIndex(name, props.teamColorByName, 0)
}

// Сколько матчей всего по плану (4 команды — 18, 3 — 12); для других составов — без «из N».
const plannedTotal = computed(() => plannedMatchesTotal(props.teams.filter(Boolean).length))

const progress = computed(() => {
  const played = props.playedMatchesList.length
  return plannedTotal.value && played < plannedTotal.value
    ? `Сыграно ${played} из ${plannedTotal.value}`
    : `Сыграно матчей — ${played}`
})

// Прогноз по тем же правилам, что «Следующий матч»: текущий (если идёт) и все оставшиеся до конца плана.
const schedule = computed<ScheduledMatch[]>(() =>
  forecastSchedule({
    teams: props.teams,
    played: props.playedMatchesList.map((m) => ({ homeTeam: m.homeTeam, awayTeam: m.awayTeam, matchNumber: m.matchNumber })),
    current: props.hasCurrentMatch && props.homeTeam && props.awayTeam ? { home: props.homeTeam, away: props.awayTeam } : null,
  }),
)

// Все матчи турнира одним списком: сыгранные (со счётом и победителем), текущий и будущие.
type Row = {
  number: number
  home: string
  away: string
  kind: 'played' | 'current' | 'upcoming'
  score: string
  scoreClass?: string
  winner: 'home' | 'away' | null
}
const allRows = computed<Row[]>(() => {
  const played: Row[] = [...props.playedMatchesList]
    .sort((x, y) => x.matchNumber - y.matchNumber)
    .map((m) => ({
      number: m.matchNumber,
      home: m.homeTeam,
      away: m.awayTeam,
      kind: 'played',
      score: `${m.homeGoals} : ${m.awayGoals}`,
      scoreClass: getMatchScorePillClass(m.homeGoals, m.awayGoals, m.homeTeam, m.awayTeam, colorIndex),
      winner: m.homeGoals > m.awayGoals ? 'home' : m.awayGoals > m.homeGoals ? 'away' : null,
    }))
  const future: Row[] = schedule.value.map((m) => ({
    number: m.number,
    home: m.home,
    away: m.away,
    kind: m.isCurrent ? 'current' : 'upcoming',
    score: '',
    winner: null,
  }))
  if (!future.length) {
    future.push({
      number: (played.at(-1)?.number ?? 0) + 1,
      home: props.homeTeam, away: props.awayTeam,
      kind: 'current', score: '', winner: null,
    })
  }
  return [...played, ...future]
})
</script>
