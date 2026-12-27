import type { Player } from '~/types/tournament'
import type { PlayedMatch, PlayerMatchStats } from '~/composables/tournament-standings/types'
import type { StandingsRow } from '~/components/organisms/standings/Table.vue'
import { displayPlayerLabelWithoutRating } from '~/composables/usePlayerDisplay'
import { topPlayerIdsByStat } from '~/composables/tournament-standings/tournamentRatingBonus'
import { normalizeTeamName, resolveTeamColorIndex } from '~/utils/teamNames'
import { selectMvp, type MvpCandidate } from '~/composables/tournament-standings/mvp'
import type { AwardWinner } from './types'

// Единый источник правды для цветов команд — в utils/teamNames (использует и сервер архива).
export { buildEffectiveTeamColors } from '~/utils/teamNames'

export function resolveTeamMarker(
  teamName: string,
  standingsRows: StandingsRow[],
  effectiveTeamColors: Record<string, number>,
  getMarkerByIndex: (i: number) => string,
): string {
  const rowIdx = standingsRows.findIndex((r) => normalizeTeamName(r.teamName) === normalizeTeamName(teamName))
  const fallback = rowIdx >= 0 ? rowIdx : 0
  const colorIdx = resolveTeamColorIndex(teamName, effectiveTeamColors, fallback)
  return getMarkerByIndex(colorIdx)
}

export function findTopPlayers(
  players: Player[],
  assignmentByPlayerId: Record<number, string>,
  aggregateStats: Record<number, PlayerMatchStats>,
  field: keyof PlayerMatchStats,
  standingsRows: StandingsRow[],
  effectiveTeamColors: Record<string, number>,
  getMarkerByIndex: (i: number) => string,
): AwardWinner[] {
  const withValue = players.map((p) => {
    const teamName = assignmentByPlayerId[p.id] ?? ''
    return {
      playerId: p.id,
      name: displayPlayerLabelWithoutRating(p),
      photo: p.photo ?? null,
      teamName,
      teamMarker: resolveTeamMarker(teamName, standingsRows, effectiveTeamColors, getMarkerByIndex),
      value: aggregateStats[p.id]?.[field] ?? 0,
    }
  })

  // Один источник правды с бонусом к рейтингу: кто в награде, тот и получает прибавку.
  const winners = topPlayerIdsByStat(aggregateStats, field as 'goals' | 'assists' | 'saves')
  return withValue.filter((p) => winners.has(p.playerId))
}

export function buildSummaryMvpCandidates(
  players: Player[],
  aggregateStats: Record<number, PlayerMatchStats>,
  playerRatingDeltas: Record<number, number>,
  matches: readonly PlayedMatch[],
) {
  const wins = new Map<number, number>()
  for (const match of matches) {
    if (match.homeGoals === match.awayGoals) continue
    const winners = match.homeGoals > match.awayGoals ? match.homeStats : match.awayStats
    for (const id of Object.keys(winners ?? {}).map(Number)) wins.set(id, (wins.get(id) ?? 0) + 1)
  }

  return players.map(player => {
    const stats = aggregateStats[player.id]
    return {
      id: player.id,
      goals: stats?.goals ?? 0,
      assists: stats?.assists ?? 0,
      saves: stats?.saves ?? 0,
      wins: wins.get(player.id) ?? 0,
      yellows: stats?.yellows ?? 0,
      ratingDelta: playerRatingDeltas[player.id] ?? 0,
      baseRating: Number(player.rating ?? 0),
    }
  })
}

export function selectSummaryMvp(
  players: Player[],
  assignmentByPlayerId: Record<number, string>,
  aggregateStats: Record<number, PlayerMatchStats>,
  playerRatingDeltas: Record<number, number>,
  standingsRows: StandingsRow[],
  matches: readonly PlayedMatch[] = [],
) {
  const candidates = buildSummaryMvpCandidates(players, aggregateStats, playerRatingDeltas, matches)
  return selectMvp(candidates, { assignmentByPlayerId, teamStats: standingsRows })
}

export function findTournamentMvp(
  players: Player[],
  assignmentByPlayerId: Record<number, string>,
  aggregateStats: Record<number, PlayerMatchStats>,
  candidates: MvpCandidate[],
  standingsRows: StandingsRow[],
  effectiveTeamColors: Record<string, number>,
  getMarkerByIndex: (i: number) => string,
): AwardWinner[] {
  const winner = selectMvp(candidates, { assignmentByPlayerId, teamStats: standingsRows })
  if (!winner) return []

  const winnerPlayer = players.find((p) => p.id === winner.id)
  if (!winnerPlayer) return []

  const teamName = assignmentByPlayerId[winner.id] ?? ''
  const s = aggregateStats[winner.id] ?? { goals: 0, assists: 0, saves: 0, yellows: 0, reds: 0 }

  return [{
    playerId: winner.id,
    name: displayPlayerLabelWithoutRating(winnerPlayer),
    photo: winnerPlayer.photo ?? null,
    teamName,
    teamMarker: resolveTeamMarker(teamName, standingsRows, effectiveTeamColors, getMarkerByIndex),
    value: winner.goals,
    tournamentStats: { goals: s.goals, assists: s.assists, saves: s.saves, yellows: s.yellows, reds: s.reds ?? 0 },
  }]
}
