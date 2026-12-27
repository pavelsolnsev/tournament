// Этот файл: composable для вычисления итогов турнира.
// Считает лучших игроков, статистику матчей и командные результаты.
import { useTeamColors } from '~/composables/useTeamColors'
import { displayPlayerLabelWithoutRating } from '~/composables/usePlayerDisplay'
import type { SummaryParams, TournamentSummary, YellowCardPlayer } from '~/composables/tournament-summary/types'
import type { PlayedMatch } from '~/composables/tournament-standings/types'
import { round1 } from '~/composables/tournament-standings/ratingCalc'
import { ATTENDANCE_BONUS, TEAM_MVP_BONUS, TOURNAMENT_MVP_BONUS } from '~/composables/tournament-standings/tournamentRatingBonus'
import { normalizeTeamName } from '~/utils/teamNames'
import { matchNominations } from './tournament-summary/achievements'
import { buildTeamAchievements } from './tournament-summary/teamAchievements'
import { buildHeadToHead } from './tournament-summary/headToHead'
import { buildTitleRace } from './tournament-summary/titleRace'
import { personalRecords, teamPersonalRecords } from './tournament-summary/personalRecords'
import {
  buildEffectiveTeamColors,
  buildSummaryMvpCandidates,
  findTopPlayers,
  findTournamentMvp,
  resolveTeamMarker,
} from '~/composables/tournament-summary/awardHelpers'
import {
  buildRatingChanges,
  findTopGoalPlusAssist,
  makeRowFactory,
} from '~/composables/tournament-summary/ratingAndGoalPlusAssist'
import { selectMvp } from '~/composables/tournament-standings/mvp'

export type {
  AwardWinner,
  TeamMvp,
  TournamentSummaryStats,
  YellowCardPlayer,
  TournamentSummary,
} from '~/composables/tournament-summary/types'

export function useTournamentSummary(params: SummaryParams): TournamentSummary {
  const { getMarkerByIndex } = useTeamColors()
  const effectiveTeamColors = buildEffectiveTeamColors(
    params.teamColors,
    params.standingsRows,
    params.playedMatchesList,
  )

  function mvpBonus(playerId: number, awardBonus: number) {
    if (!params.assignmentByPlayerId[playerId]) return
    const matchDelta = params.playerRatingDeltas[playerId] ?? 0
    const tournamentDelta = params.tournamentRatingDeltas?.[playerId]
    if (params.previewMvpBonuses && tournamentDelta === undefined) return awardBonus
    if (tournamentDelta === round1(matchDelta + ATTENDANCE_BONUS + awardBonus)) return awardBonus
  }

  const candidates = buildSummaryMvpCandidates(
    params.players, params.aggregatePlayerStats, params.playerRatingDeltas, params.playedMatchesList,
  )
  const mvp = findTournamentMvp(
    params.players,
    params.assignmentByPlayerId,
    params.aggregatePlayerStats,
    candidates,
    params.standingsRows,
    effectiveTeamColors,
    getMarkerByIndex,
  ).map(player => ({ ...player, mvpRatingBonus: mvpBonus(player.playerId, TOURNAMENT_MVP_BONUS) }))

  const topScorers = findTopPlayers(
    params.players,
    params.assignmentByPlayerId,
    params.aggregatePlayerStats,
    'goals',
    params.standingsRows,
    effectiveTeamColors,
    getMarkerByIndex,
  )

  const topAssisters = findTopPlayers(
    params.players,
    params.assignmentByPlayerId,
    params.aggregatePlayerStats,
    'assists',
    params.standingsRows,
    effectiveTeamColors,
    getMarkerByIndex,
  )

  const topGoalkeepers = findTopPlayers(
    params.players,
    params.assignmentByPlayerId,
    params.aggregatePlayerStats,
    'saves',
    params.standingsRows,
    effectiveTeamColors,
    getMarkerByIndex,
  )

  // «Гол + пас» и «Рейтинг за турнир» — строки с тем же маркером команды, что у остальных наград.
  const toRow = makeRowFactory(
    params.assignmentByPlayerId,
    params.aggregatePlayerStats,
    (teamName) => resolveTeamMarker(teamName, params.standingsRows, effectiveTeamColors, getMarkerByIndex),
  )
  const topGoalPlusAssist = findTopGoalPlusAssist(params.players, params.aggregatePlayerStats, toRow)
  const ratingChanges = buildRatingChanges(
    params.players,
    params.assignmentByPlayerId,
    params.playerRatingDeltas,
    params.tournamentRatingDeltas,
    toRow,
  )

  // Только команды, реально участвовавшие (есть в итоговой таблице). Иначе команда,
  // убранная до старта, всё ещё числится в assignmentByPlayerId и ошибочно попадает в MVP команд.
  const participatingTeamKeys = new Set(
    params.standingsRows.map((r) => normalizeTeamName(r.teamName)),
  )
  const uniqueTeams = [...new Set(Object.values(params.assignmentByPlayerId))]
    .filter((teamName) => participatingTeamKeys.has(normalizeTeamName(teamName)))
  const teamMvps = uniqueTeams.map((teamName) => {
    const winner = selectMvp(candidates.filter(candidate => params.assignmentByPlayerId[candidate.id] === teamName))
    const mvpPlayer = winner ? params.players.find(player => player.id === winner.id) : undefined
    const stats = mvpPlayer
      ? (params.aggregatePlayerStats[mvpPlayer.id] ?? { goals: 0, assists: 0, saves: 0, yellows: 0 })
      : { goals: 0, assists: 0, saves: 0, yellows: 0 }

    const marker = resolveTeamMarker(teamName, params.standingsRows, effectiveTeamColors, getMarkerByIndex)

    const players = mvpPlayer
      ? [{
          playerId: mvpPlayer.id,
          name: displayPlayerLabelWithoutRating(mvpPlayer),
          photo: mvpPlayer.photo ?? null,
          teamName,
          teamMarker: marker,
          value: stats.goals,
          mvpRatingBonus: mvpPlayer.id === mvp[0]?.playerId ? undefined : mvpBonus(mvpPlayer.id, TEAM_MVP_BONUS),
        }]
      : []

    return {
      teamName,
      teamMarker: marker,
      players,
      goals: stats.goals,
      assists: stats.assists,
      saves: stats.saves,
    }
  })

  const totalMatches = params.playedMatchesList.length
  const totalGoals = params.playedMatchesList.reduce(
    (sum, m) => sum + m.homeGoals + m.awayGoals,
    0,
  )
  let totalAssists = 0
  let totalSaves = 0
  for (const s of Object.values(params.aggregatePlayerStats)) {
    totalAssists += s.assists ?? 0
    totalSaves += s.saves ?? 0
  }
  const avgGoalsPerMatch = totalMatches > 0
    ? Math.round((totalGoals / totalMatches) * 10) / 10
    : 0

  const topScoringMatch = params.playedMatchesList.reduce<PlayedMatch | null>((best, m) => {
    if (!best) return m
    const total = m.homeGoals + m.awayGoals
    const bestTotal = best.homeGoals + best.awayGoals
    return total > bestTotal ? m : best
  }, null)
  const topScoringMatchGoals = topScoringMatch
    ? topScoringMatch.homeGoals + topScoringMatch.awayGoals
    : 0

  const yellowCards: YellowCardPlayer[] = params.players
    .filter(p => (params.aggregatePlayerStats[p.id]?.yellows ?? 0) > 0)
    .map(p => {
      const teamName = params.assignmentByPlayerId[p.id] ?? ''
      const marker = resolveTeamMarker(teamName, params.standingsRows, effectiveTeamColors, getMarkerByIndex)
      return {
        playerId: p.id,
        name: displayPlayerLabelWithoutRating(p),
        photo: p.photo ?? null,
        teamName,
        teamMarker: marker,
        count: params.aggregatePlayerStats[p.id]?.yellows ?? 0,
      }
    })
    .sort((a, b) => b.count - a.count)

  const matches = [...params.playedMatchesList].sort((a, b) => a.matchNumber - b.matchNumber)
  return {
    matchNominations: matchNominations(params, matches),
    teamAchievements: buildTeamAchievements(params.standingsRows, matches),
    headToHead: buildHeadToHead(matches),
    personalRecords: personalRecords(params, mvp[0]?.playerId),
    teamPersonalRecords: teamPersonalRecords(params),
    titleRace: buildTitleRace(params.standingsRows, matches),
    mvp,
    topScorers,
    topAssisters,
    topGoalkeepers,
    topGoalPlusAssist,
    ratingChanges,
    yellowCards,
    teamMvps,
    stats: {
      totalMatches,
      totalGoals,
      totalAssists,
      totalSaves,
      avgGoalsPerMatch,
      topScoringMatch,
      topScoringMatchGoals,
    },
    standingsRows: params.standingsRows,
  }
}
