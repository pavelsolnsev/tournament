import type { Player } from '~/types/tournament'
import type { PlayerMatchStats } from '~/composables/tournament-standings/types'
import type { StandingsRow } from '~/components/organisms/standings/Table.vue'
import { displayPlayerLabelWithoutRating } from '~/composables/usePlayerDisplay'
import { topPlayerIdsByStat } from '~/composables/tournament-standings/tournamentRatingBonus'
import { normalizeTeamName, resolveTeamColorIndex } from '~/utils/teamNames'
import { selectMvp } from '~/composables/tournament-standings/mvp'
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

export function findTeamMvp(
  teamPlayers: Player[],
  aggregateStats: Record<number, PlayerMatchStats>,
  playerRatingDeltas: Record<number, number>,
): Player | null {
  if (teamPlayers.length === 0) return null

  return teamPlayers.reduce<Player | null>((best, p) => {
    if (!best) return p
    const pStats = aggregateStats[p.id] ?? { goals: 0, assists: 0, saves: 0, yellows: 0, reds: 0 }
    const bStats = aggregateStats[best.id] ?? { goals: 0, assists: 0, saves: 0, yellows: 0, reds: 0 }

    const pMark = pStats.goals + pStats.assists + pStats.saves * 0.5
    const bMark = bStats.goals + bStats.assists + bStats.saves * 0.5

    if (pMark > bMark) return p
    if (pMark < bMark) return best

    if (pStats.goals > bStats.goals) return p
    if (pStats.goals < bStats.goals) return best

    const pDelta = playerRatingDeltas[p.id] ?? 0
    const bDelta = playerRatingDeltas[best.id] ?? 0
    if (pDelta > bDelta) return p
    if (pDelta < bDelta) return best

    return p.id < best.id ? p : best
  }, null)
}

export function selectSummaryMvp(
  players: Player[],
  assignmentByPlayerId: Record<number, string>,
  aggregateStats: Record<number, PlayerMatchStats>,
  playerRatingDeltas: Record<number, number>,
  standingsRows: StandingsRow[],
) {
  const candidates = players.map((p) => {
    const s = aggregateStats[p.id] ?? { goals: 0, assists: 0, saves: 0, yellows: 0, reds: 0 }
    return {
      id: p.id,
      goals: s.goals,
      assists: s.assists,
      saves: s.saves,
      wins: 0,
      yellows: s.yellows,
      ratingDelta: playerRatingDeltas[p.id] ?? 0,
      baseRating: Number(p.rating ?? 0),
    }
  })

  return selectMvp(candidates, { assignmentByPlayerId, teamStats: standingsRows })
}

export function findTournamentMvp(
  players: Player[],
  assignmentByPlayerId: Record<number, string>,
  aggregateStats: Record<number, PlayerMatchStats>,
  playerRatingDeltas: Record<number, number>,
  standingsRows: StandingsRow[],
  effectiveTeamColors: Record<string, number>,
  getMarkerByIndex: (i: number) => string,
): AwardWinner[] {
  const winner = selectSummaryMvp(players, assignmentByPlayerId, aggregateStats, playerRatingDeltas, standingsRows)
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
