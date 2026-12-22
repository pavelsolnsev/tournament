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
        :live-teams="liveTeams"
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

      <div
        v-else
        class="mx-auto flex w-full min-w-0 max-w-4xl flex-1 flex-col px-4 pb-5 print:max-w-none print:px-4 sm:px-6 sm:pb-8"
        :class="matchStatus === 'live' && liveHomeTeam && liveAwayTeam ? 'pt-1 sm:pt-2' : 'pt-5 sm:pt-8'"
      >
        <div
          v-if="tournamentSummary"
          class="flex flex-col gap-3"
        >
          <div class="min-w-0">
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
    playerHistory: props.state?.playerHistory,
    teamHistory: props.state?.teamHistory,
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
const liveTeams = useTournamentViewerLivePlayerRows(initialSnapshot, playersRef);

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
