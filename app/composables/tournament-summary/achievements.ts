import type { PlayedMatch } from '~/composables/tournament-standings/types'
import type { Player } from '~/types/tournament'
import { archiveSideStats } from '~/utils/archiveMatchStats'
import type { RankingStatIcon } from '~/utils/rankingStats'
import { pluralAssists, pluralGoals, pluralSaves } from '~/utils/tournamentSummaryPlurals'
import type { SummaryParams } from './types'

export type AchievementWinner = {
  teamName: string
  player?: Player
  result: string
  matches?: PlayedMatch[]
}

export type Achievement = {
  title: string
  icon: RankingStatIcon
  winners: AchievementWinner[]
}

function side(match: PlayedMatch, home: boolean) {
  return {
    match,
    team: home ? match.homeTeam : match.awayTeam,
    stats: home ? archiveSideStats(match.homeStats, match.homePlayers) : archiveSideStats(match.awayStats, match.awayPlayers),
  }
}

type Game = ReturnType<typeof side>

function leaders<T>(rows: T[], value: (item: T) => number, minimum = 1) {
  const best = Math.max(...rows.map(value))
  return best >= minimum ? rows.filter(row => value(row) === best) : []
}

export function formatAchievementMatch(match: PlayedMatch, teamLabel: (name: string) => string) {
  return `Матч №${match.matchNumber} · ${teamLabel(match.homeTeam)} — ${teamLabel(match.awayTeam)} · ${match.homeGoals}:${match.awayGoals}`
}

function playerNominations(params: SummaryParams, games: Game[]) {
  const rows = params.players.flatMap(player => {
    const teamName = params.assignmentByPlayerId[player.id]
    if (!teamName) return []
    const own = games.filter(g => g.team === teamName)
    if (!own.length) return []
    return [{ player, teamName, own }]
  })
  type Row = typeof rows[number]
  function winner(row: Row, result: string, games: Game[]): AchievementWinner {
    return { player: row.player, teamName: row.teamName, result, matches: games.map(game => game.match) }
  }
  function peak(title: string, icon: RankingStatIcon, key: 'goals' | 'assists' | 'saves', label: (n: number) => string): Achievement {
    const peaks = rows.map(row => {
      const count = (game: Game) => game.stats[row.player.id]?.[key] ?? 0
      const best = leaders(row.own, count)
      return { row, best, value: best.length ? count(best[0]!) : 0 }
    })
    return {
      title, icon,
      winners: leaders(peaks, p => p.value).map(({ row, best, value }) =>
        winner(row, label(value), best)),
    }
  }
  function multiGoal(title: string, count: number): Achievement {
    return {
      title, icon: 'ball',
      winners: rows.flatMap(row => {
        const games = row.own.filter(game => game.stats[row.player.id]?.goals === count)
        return games.length ? [winner(row, pluralGoals(count), games)] : []
      }),
    }
  }
  const matchNominations = [
    peak('Снайпер', 'ball', 'goals', pluralGoals),
    peak('Диспетчер', 'pass', 'assists', pluralAssists),
    peak('Стена', 'shield', 'saves', pluralSaves),
    multiGoal('Хет-трик', 3), multiGoal('Покер', 4), multiGoal('Пента-трик', 5),
  ]
  return matchNominations.filter(award => award.winners.length)
}

export function matchNominations(params: SummaryParams, matches: PlayedMatch[]) {
  const games = matches.flatMap(match => [side(match, true), side(match, false)])
  return playerNominations(params, games)
}
