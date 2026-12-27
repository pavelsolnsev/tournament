<template>
  <!-- print: чёрный текст на белом — чтобы PDF не зависел от тёмной темы. -->
  <section class="flex flex-col gap-4 print:bg-white print:text-black">

    <OrganismsViewerTournamentSummaryHeaderMeta
      :venue-label="props.venueLabel"
      :format-label="props.formatLabel"
      :header-date-label="headerDateLabel"
      :tournament-date-iso="tournamentDateIso"
    />

    <MoleculesViewerTournamentSummaryNavigation
      v-if="showIntroBar"
      :nav-items="summaryNavItems"
    />

    <OrganismsViewerTournamentSummaryPersonalRecordsSection
      v-if="hasPersonalRecords"
      :records="props.summary.personalRecords"
      :team-records="props.summary.teamPersonalRecords"
      :team-marker-for-row="teamMarkerForRow"
    />

    <MoleculesViewerTournamentSummaryIntroBar
      v-if="showIntroBar"
      :stats="props.summary.stats"
      :champion="championStandingsRow"
      :champion-marker="championTeamMarker"
    />

    <MoleculesSectionPanel
      v-if="props.summary.standingsRows.length > 0"
      id="summary-standings"
      title="Итоговая таблица"
      icon="chart"
    >
      <OrganismsStandingsTable
        :teams="props.summary.standingsRows.map(r => r.teamName)"
        :rows="props.summary.standingsRows"
        :team-colors="effectiveTeamColors"
      />
    </MoleculesSectionPanel>

    <OrganismsViewerTournamentSummaryTitleRaceSection
      v-if="props.summary.titleRace.length"
      :race="props.summary.titleRace"
      :score-pill-class="scorePillClass"
      :team-marker-for-row="teamMarkerForRow"
    />

    <OrganismsViewerTournamentSummaryAwardsSection
      v-if="showAwards"
      :mvp="props.summary.mvp"
      :show-stat-awards="hasAnyStats"
      :top-scorers="props.summary.topScorers"
      :top-assisters="props.summary.topAssisters"
      :top-goalkeepers="props.summary.topGoalkeepers"
      :top-goal-plus-assist="props.summary.topGoalPlusAssist"
    />

    <OrganismsViewerTournamentSummaryAchievementsSection
      v-if="props.summary.matchNominations.length"
      id="summary-nominations"
      title="Номинации за один матч"
      icon="star"
      :awards="props.summary.matchNominations"
      :score-pill-class="scorePillClass"
      :team-marker-for-row="teamMarkerForRow"
    />

    <OrganismsViewerTournamentSummaryTeamAchievementsSection
      v-if="props.summary.teamAchievements.length"
      :groups="props.summary.teamAchievements"
      :score-pill-class="scorePillClass"
      :team-marker-for-row="teamMarkerForRow"
    />

    <!-- Рейтинг за турнир: показываем, если хоть у кого-то рейтинг изменился. -->
    <OrganismsViewerTournamentSummaryRatingChangeSection
      v-if="hasRatingChanges"
      :rating-changes="props.summary.ratingChanges"
    />

    <OrganismsViewerTournamentSummaryYellowCardsSection
      v-if="props.summary.yellowCards.length > 0"
      :yellow-cards="props.summary.yellowCards"
    />

    <OrganismsViewerTournamentSummaryTeamMvpsSection
      v-if="props.summary.teamMvps.length > 0"
      :team-mvps="props.summary.teamMvps"
    />

    <OrganismsViewerTournamentSummaryTopMatchSection
      v-if="props.summary.stats.topScoringMatch"
      :match="props.summary.stats.topScoringMatch"
      :pill-class="scorePillClass(props.summary.stats.topScoringMatch)"
      :totals="topScoringMatchTotals"
      :team-marker-for-row="teamMarkerForRow"
      :player-avatars-by-id="playerAvatarsById"
    />

    <OrganismsViewerTournamentSummaryHeadToHeadSection
      v-if="props.summary.headToHead.length"
      :pairs="props.summary.headToHead"
      :team-marker-for-row="teamMarkerForRow"
      :score-pill-class="scorePillClass"
      :player-avatars-by-id="playerAvatarsById"
    />

    <OrganismsViewerTournamentSummaryPlayedResultsAccordionSection
      v-if="hasPlayedMatches"
      :played-matches-list="playedMatchesForResults"
      :team-marker-for-row="teamMarkerForRow"
      :team-color-by-name="effectiveTeamColors"
      :roster-players-by-team="rosterPlayersByTeam"
      :player-avatars-by-id="playerAvatarsById"
      :update-archive-match="updateArchiveMatch"
    />

    <template v-if="hasRosterData">
      <OrganismsViewerTournamentSummaryRosterAccordionSection
        :roster-teams="rosterTeams"
        :roster-players-by-team="rosterPlayersByTeam"
        :team-marker-for-row="teamMarkerForRow"
        :aggregate-player-stats="props.aggregatePlayerStats"
        :player-rating-deltas="props.playerRatingDeltas"
        :can-remove-player="canRemovePlayer"
        @remove-player="emit('remove-player', $event)"
      />
    </template>

    <OrganismsViewerTournamentSummaryUsefulLinksSection />
  </section>
</template>

<script setup lang="ts">
import type { Player } from '~/types/tournament'
import type { TournamentSummary } from '~/composables/useTournamentSummary'
import type { PlayedMatch, PlayerMatchStats } from '~/composables/tournament-standings/types'
import type { UpdateArchiveMatch } from '~/utils/archiveMatchStats'
import { useTeamColors } from '~/composables/useTeamColors'
import { normalizeTeamName, resolveTeamColorIndex } from '~/utils/teamNames'
import { buildEffectiveTeamColors } from '~/composables/tournament-summary/awardHelpers'
import { getPlayerDisplayName } from '~/composables/usePlayerDisplay'

const props = defineProps<{
  summary: TournamentSummary
  venueLabel?: string
  formatLabel?: string
  tournamentDate?: string
  teamColors?: Record<string, number>
  players?: Player[]
  assignmentByPlayerId?: Record<number, string>
  aggregatePlayerStats?: Record<number, PlayerMatchStats>
  playerRatingDeltas?: Record<number, number>
  playedMatchesList?: PlayedMatch[]
  updateArchiveMatch?: UpdateArchiveMatch
  /** true — показываем кнопку удаления игрока из состава (только архив, только полный админ). */
  canRemovePlayer?: boolean
}>()

const emit = defineEmits<{
  (e: 'remove-player', playerId: number): void
}>()

const tournamentDateIso = computed(() => {
  const t = (props.tournamentDate ?? '').trim().slice(0, 10)
  return /^\d{4}-\d{2}-\d{2}$/.test(t) ? t : undefined
})

const headerDateLabel = computed(() => {
  const raw = (props.tournamentDate ?? '').trim().slice(0, 10)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(raw)) return ''
  const y = Number(raw.slice(0, 4))
  const m = Number(raw.slice(5, 7))
  const d = Number(raw.slice(8, 10))
  return new Date(y, m - 1, d).toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
})

const { getMarkerByIndex, getMatchScorePillClass } = useTeamColors()

const playedMatchesForResults = computed(() => props.playedMatchesList ?? [])
const hasRatingChanges = computed(
  () => props.summary.ratingChanges.up.length > 0 || props.summary.ratingChanges.down.length > 0,
)
const hasPlayedMatches = computed(() => playedMatchesForResults.value.length > 0)

// Используем ту же функцию, что и awardHelpers — единый источник цветов для всех секций.
// Ранее здесь был локальный вариант с idx (абсолютная позиция), который давал другие цвета
// для команд без явной записи в teamColors. buildEffectiveTeamColors использует счётчик
// только для незакрашенных команд (next), что совпадает с поведением getTeamColor в admin UI.
const effectiveTeamColors = computed(() =>
  buildEffectiveTeamColors(props.teamColors, props.summary.standingsRows, playedMatchesForResults.value),
)

const playerAvatarsById = computed(() => {
  const out: Record<number, { photo: string | null; name: string }> = {}
  for (const p of props.players ?? []) {
    out[p.id] = { photo: p.photo ?? null, name: getPlayerDisplayName(p) }
  }
  return out
})

function scorePillColorIndexForTeam(teamName: string): number {
  const idx = props.summary.standingsRows.findIndex((r) => normalizeTeamName(r.teamName) === normalizeTeamName(teamName))
  return resolveTeamColorIndex(teamName, effectiveTeamColors.value, idx >= 0 ? idx : 0)
}

function scorePillClass(m: PlayedMatch): string {
  return getMatchScorePillClass(
    m.homeGoals,
    m.awayGoals,
    m.homeTeam,
    m.awayTeam,
    scorePillColorIndexForTeam,
  )
}

const topScoringMatchTotals = computed(() => {
  const m = props.summary.stats.topScoringMatch
  if (!m) return { goals: 0, assists: 0, saves: 0 }
  let assists = 0
  let saves = 0
  for (const st of Object.values(m.homeStats)) {
    assists += st.assists ?? 0
    saves += st.saves ?? 0
  }
  for (const st of Object.values(m.awayStats)) {
    assists += st.assists ?? 0
    saves += st.saves ?? 0
  }
  return {
    goals: m.homeGoals + m.awayGoals,
    assists,
    saves,
  }
})

function teamMarkerForRow(teamName: string): string {
  const idx = props.summary.standingsRows.findIndex((r) => normalizeTeamName(r.teamName) === normalizeTeamName(teamName))
  const colorIdx = resolveTeamColorIndex(teamName, effectiveTeamColors.value, idx >= 0 ? idx : 0)
  return getMarkerByIndex(colorIdx)
}

const rosterTeams = computed(() => props.summary.standingsRows.map(r => r.teamName))

function rosterPlayersByTeam(teamName: string): Player[] {
  if (!props.players || !props.assignmentByPlayerId) return []
  return props.players.filter(p => props.assignmentByPlayerId![p.id] === teamName)
}

const hasRosterData = computed(() => (props.players?.length ?? 0) > 0)

const showIntroBar = computed(() => props.summary.stats.totalMatches > 0)

const championStandingsRow = computed(() => {
  const rows = props.summary.standingsRows
  if (!rows.length) return null
  return [...rows].sort((a, b) => a.place - b.place)[0] ?? null
})

const championTeamMarker = computed(() => {
  const row = championStandingsRow.value
  if (!row) return ''
  return teamMarkerForRow(row.teamName)
})

const hasAnyStats = computed(() =>
  props.summary.topScorers.length > 0 ||
  props.summary.topAssisters.length > 0 ||
  props.summary.topGoalkeepers.length > 0 ||
  props.summary.yellowCards.length > 0,
)
const showAwards = computed(() => props.summary.mvp.length > 0 || hasAnyStats.value)
const hasPersonalRecords = computed(() => props.summary.personalRecords.length > 0 || props.summary.teamPersonalRecords.length > 0)

const summaryNavItems = computed(() => {
  const items: { href: string; label: string }[] = []
  if (hasPersonalRecords.value) items.push({ href: '#summary-records', label: 'Рекорды' })
  if (props.summary.standingsRows.length > 0) items.push({ href: '#summary-standings', label: 'Таблица' })
  if (props.summary.titleRace.length) items.push({ href: '#summary-race', label: 'График' })
  if (showAwards.value) items.push({ href: '#summary-awards', label: 'Награды' })
  if (props.summary.matchNominations.length) items.push({ href: '#summary-nominations', label: 'Номинации' })
  if (props.summary.teamAchievements.length) items.push({ href: '#summary-team-achievements', label: 'Достижения команд' })
  if (hasRatingChanges.value) items.push({ href: '#summary-rating', label: 'Рейтинг' })
  if (props.summary.yellowCards.length > 0) items.push({ href: '#summary-yellows', label: 'Карточки' })
  if (props.summary.teamMvps.length > 0) items.push({ href: '#summary-team-mvps', label: 'MVP команд' })
  if (props.summary.stats.topScoringMatch) items.push({ href: '#summary-top-match', label: 'Топ-матч' })
  if (props.summary.headToHead.length) items.push({ href: '#summary-head-to-head', label: 'Очные встречи' })
  if (hasPlayedMatches.value) items.push({ href: '#summary-results', label: 'Матчи' })
  if (hasRosterData.value) items.push({ href: '#summary-rosters', label: 'Составы' })
  items.push({ href: '#summary-links', label: 'Ссылки' })
  return items
})
</script>
