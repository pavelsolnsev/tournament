<template>
  <div class="flex min-w-0 flex-1 flex-col">
    <main class="flex w-full min-w-0 flex-1 flex-col print:pt-6">
      <OrganismsViewerTournamentViewerHeader
        v-if="showTournament"
        :tournament-name="tournamentName"
        :match-status="matchStatus"
        :live-home-team="liveHomeTeam"
        :live-away-team="liveAwayTeam"
        :live-home-marker="liveHomeMarker"
        :live-away-marker="liveAwayMarker"
        :live-home-score="liveHomeScore"
        :live-away-score="liveAwayScore"
        :live-score-pill-class="liveScorePillClass"
        :live-player-rows="livePlayerRows"
        :expanded-player-ids="expandedPlayerIds"
        :max-visible-badges="maxVisibleBadges"
        :toggle-player-expand="togglePlayerExpand"
        :visible-badge-count="visibleBadgeCount"
      >
        <template v-if="$slots.actions" #actions>
          <slot name="actions" />
        </template>
      </OrganismsViewerTournamentViewerHeader>

      <OrganismsViewerIdleScreen
        v-if="!showTournament"
        :players="props.players"
        @refresh-players="emit('refreshPlayers')"
      >
        <template v-if="$slots.actions" #actions>
          <slot name="actions" />
        </template>
      </OrganismsViewerIdleScreen>

      <div v-else class="mx-auto flex w-full min-w-0 max-w-4xl flex-1 flex-col overflow-hidden px-4 py-5 print:max-w-none print:px-4 sm:px-6 sm:py-8">
        <div
          v-if="tournamentSummary"
          class="flex flex-col gap-3"
        >
          <div
            class="overflow-hidden bg-white/90 dark:bg-slate-900/60 sm:rounded-2xl sm:border sm:border-slate-200/90 dark:sm:border-slate-700/50 print:rounded-2xl print:border print:border-slate-300 print:shadow-none"
          >
            <OrganismsViewerTournamentSummary
              :summary="tournamentSummary"
              :venue-label="venueLabel"
              :format-label="formatLabel"
              :tournament-date="tournamentDate"
              :team-colors="teamColors"
              :players="players"
              :assignment-by-player-id="assignmentByPlayerId"
              :aggregate-player-stats="
                initialSnapshot?.aggregatePlayerStats ?? {}
              "
              :player-rating-deltas="initialSnapshot?.playerRatingDeltas ?? {}"
              :played-matches-list="finishedPlayedMatches"
            />

            <!-- Только для админа: те же итоги обычным текстом — можно скопировать и вставить куда угодно. -->
            <OrganismsViewerTournamentTextExport
              v-if="isAdmin"
              :tournament-name="tournamentName"
              :tournament-date="tournamentDate"
              :venue-label="venueLabel"
              :format-label="formatLabel"
              :summary="tournamentSummary"
              :players="players"
              :assignment-by-player-id="assignmentByPlayerId"
              :aggregate-player-stats="initialSnapshot?.aggregatePlayerStats ?? {}"
              :player-rating-deltas="initialSnapshot?.playerRatingDeltas ?? {}"
              :played-matches-list="finishedPlayedMatches"
              :team-colors="teamColors"
            />
          </div>
        </div>

        <OrganismsTournamentStepStandings
          v-else-if="matchStatus === 'live'"
          :key="snapshotKey"
          :tournament-name="tournamentName"
          :tournament-date="tournamentDate"
          :teams="teams"
          :team-colors="teamColors"
          :players="players"
          :assignment-by-player-id="assignmentByPlayerId"
          :initial-snapshot="initialSnapshot"
          :readonly="true"
          :show-clear-tournament-confirm="false"
          :clear-tournament-seconds-left="0"
          :clear-tournament-busy="false"
          @update:snapshot="onViewerSnapshotUpdate"
          @tournament-finished="onViewerTournamentFinished"
        />
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import type { MatchStatus, Player } from "~/types/tournament";
import type {
  SavedTournamentContext,
  SavedStandingsSnapshot,
} from "~/composables/useTournamentWizard";
import { useAdminAuth } from "~/composables/useAdminAuth";
import { useTeamColors } from "~/composables/useTeamColors";
import { useTournamentSummary } from "~/composables/useTournamentSummary";
import { useTournamentViewerLivePlayerRows } from "~/composables/useTournamentViewerLivePlayerRows";
import {
  dedupeTeamNamesPreservingOrder,
  normalizeTeamColorsMap,
  normalizeTeamName,
  resolveTeamColorIndex,
} from "~/utils/teamNames";

const props = defineProps<{
  state: SavedTournamentContext | null;
  players: Player[];
}>();
const emit = defineEmits<{ refreshPlayers: [] }>();

const { isAdmin } = useAdminAuth();

const tournamentName = computed(() => props.state?.tournamentName ?? "");
const tournamentDate = computed(() => props.state?.tournamentDate ?? "");
const venueLabel = computed(() => props.state?.venueLabel ?? "");
const formatLabel = computed(() => props.state?.formatLabel ?? "");
const teams = computed(() =>
  dedupeTeamNamesPreservingOrder(props.state?.confirmedTeamNames ?? []),
);
const teamColors = computed(() =>
  normalizeTeamColorsMap(props.state?.teamColors ?? {}),
);
const assignmentByPlayerId = computed(() => {
  const raw = props.state?.assignmentByPlayerId ?? {};
  const out: Record<number, string> = {};
  for (const [idStr, team] of Object.entries(raw)) {
    const n = normalizeTeamName(String(team));
    if (n) out[Number(idStr)] = n;
  }
  return out;
});
const initialSnapshot = computed<SavedStandingsSnapshot | null>(
  () => props.state?.standingsSnapshot ?? null,
);

const finishedPlayedMatches = computed(
  () => initialSnapshot.value?.playedMatchesList ?? [],
);

const matchStatus = computed<MatchStatus>(
  () => props.state?.matchStatus ?? "upcoming",
);

const tournamentSummary = computed(() => {
  const snap = initialSnapshot.value;
  if (matchStatus.value !== "finished" || !snap?.playedMatchesList?.length) return null;
  return useTournamentSummary({
    players: props.players,
    assignmentByPlayerId: assignmentByPlayerId.value,
    aggregatePlayerStats: snap.aggregatePlayerStats,
    playedMatchesList: snap.playedMatchesList,
    standingsRows: snap.standingsRows,
    playerRatingDeltas: snap.playerRatingDeltas,
    tournamentRatingDeltas: snap.tournamentRatingDeltas,
    teamColors: teamColors.value,
  });
});

const liveHomeTeam = computed(() => props.state?.liveHomeTeam ?? "");
const liveAwayTeam = computed(() => props.state?.liveAwayTeam ?? "");

const { getMarkerByIndex, getMatchScorePillClass } = useTeamColors();
const liveHomeMarker = computed(() => {
  const idx = resolveTeamColorIndex(liveHomeTeam.value, teamColors.value, 0);
  return getMarkerByIndex(idx);
});
const liveAwayMarker = computed(() => {
  const idx = resolveTeamColorIndex(liveAwayTeam.value, teamColors.value, 1);
  return getMarkerByIndex(idx);
});

const liveHomeScore = computed(() => {
  const stats = initialSnapshot.value?.currentHomeStats ?? {};
  return Object.values(stats).reduce((sum, s) => sum + (s.goals ?? 0), 0);
});
const liveAwayScore = computed(() => {
  const stats = initialSnapshot.value?.currentAwayStats ?? {};
  return Object.values(stats).reduce((sum, s) => sum + (s.goals ?? 0), 0);
});

const liveScorePillClass = computed(() => {
  const h = liveHomeTeam.value;
  const a = liveAwayTeam.value;
  if (!h || !a)
    return "bg-slate-200 text-slate-600 ring-slate-300 dark:bg-slate-800/90 dark:text-slate-400 dark:ring-slate-600/40";
  return getMatchScorePillClass(
    liveHomeScore.value,
    liveAwayScore.value,
    h,
    a,
    (name) => resolveTeamColorIndex(name, teamColors.value, 0),
  );
});

const playersRef = computed(() => props.players);
const {
  livePlayerRows,
  expandedPlayerIds,
  togglePlayerExpand,
  visibleBadgeCount,
  maxVisibleBadges,
} = useTournamentViewerLivePlayerRows(initialSnapshot, playersRef);

const snapshotKey = computed(() => {
  const matchCount = initialSnapshot.value?.playedMatchesList?.length ?? 0;
  const teamKey = teams.value.join(",");
  return `${teamKey}:${matchCount}`;
});

const showTournament = computed(
  () => tournamentSummary.value !== null ||
    (matchStatus.value === "live" && (teams.value.length > 0 || initialSnapshot.value !== null)),
);
watch(showTournament, (hasTournament) => {
  if (!hasTournament) emit("refreshPlayers");
});

function onViewerSnapshotUpdate(_snapshot: SavedStandingsSnapshot) {}
function onViewerTournamentFinished() {}
</script>
