import type { PlayedMatch } from '~/composables/tournament-standings/types'
import type { Player } from '~/types/tournament'
import { archiveSideStats } from '~/utils/archiveMatchStats'
import type { RankingStatIcon } from '~/utils/rankingStats'
import { pluralAssists, pluralGoals, pluralSaves, withPlural } from '~/utils/tournamentSummaryPlurals'
import type { SummaryParams } from './types'

export type AchievementWinner = {
  teamName: string
  player?: Player
  result: string
  detail?: string
  opponent?: string
}

export type Achievement = {
  title: string
  icon: RankingStatIcon
  winners: AchievementWinner[]
}

function side(match: PlayedMatch, home: boolean) {
  return {
    number: match.matchNumber,
    team: home ? match.homeTeam : match.awayTeam,
    opponent: home ? match.awayTeam : match.homeTeam,
    goals: home ? match.homeGoals : match.awayGoals,
    conceded: home ? match.awayGoals : match.homeGoals,
    stats: home ? archiveSideStats(match.homeStats, match.homePlayers) : archiveSideStats(match.awayStats, match.awayPlayers),
  }
}

type Game = ReturnType<typeof side>

function longestRun(values: boolean[]) {
  let run = 0
  let best = 0
  for (const value of values) {
    run = value ? run + 1 : 0
    best = Math.max(best, run)
  }
  return best
}

function leaders<T>(rows: T[], value: (item: T) => number, minimum = 1) {
  const best = Math.max(...rows.map(value))
  return best >= minimum ? rows.filter(row => value(row) === best) : []
}

function matchesLabel(n: number) {
  return withPlural(n, 'матч', 'матча', 'матчей')
}

function matchNumbers(games: Game[]) {
  return '№ ' + games.map(game => game.number).join(', ')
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
  function winner(row: Row, result: string, detail?: string): AchievementWinner {
    return { player: row.player, teamName: row.teamName, result, detail }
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
        winner(row, label(value), matchNumbers(best))),
    }
  }
  function multiGoal(title: string, count: number): Achievement {
    return {
      title, icon: 'ball',
      winners: rows.flatMap(row => {
        const games = row.own.filter(game => game.stats[row.player.id]?.goals === count)
        return games.length ? [winner(row, pluralGoals(count), matchNumbers(games))] : []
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

function teamAchievements(params: SummaryParams, games: Game[]) {
  const rows = params.standingsRows.filter(row => row.played > 0).map(row => {
    const own = games.filter(g => g.team === row.teamName)
    return {
      ...row, average: row.goalsAgainst / row.played,
      clean: longestRun(own.map(g => g.conceded === 0)),
      streak: longestRun(own.map(g => g.goals > g.conceded)),
    }
  })
  const bestDefence = Math.min(...rows.map(r => r.average))
  const awards: Achievement[] = [
    {
      title: 'Лучшая атака', icon: 'ball',
      winners: leaders(rows, r => r.goalsFor).map(r => ({ teamName: r.teamName, result: pluralGoals(r.goalsFor) })),
    },
    {
      title: 'Лучшая оборона', icon: 'shield',
      winners: rows.filter(r => r.average === bestDefence).map(r => ({
        teamName: r.teamName, result: `Пропущено за матч · ${r.average.toLocaleString('ru-RU', { maximumFractionDigits: 2 })}`,
      })),
    },
    {
      title: 'Сухая серия', icon: 'conceded',
      winners: leaders(rows, r => r.clean, 2).map(r => ({ teamName: r.teamName, result: `${matchesLabel(r.clean)} подряд без пропущенных` })),
    },
    {
      title: 'Непобедимые', icon: 'trophy',
      winners: rows.filter(r => r.losses === 0).map(r => ({ teamName: r.teamName, result: `${matchesLabel(r.played)} без поражений` })),
    },
    {
      title: 'Победная серия', icon: 'chart',
      winners: leaders(rows, r => r.streak, 2).map(r => ({ teamName: r.teamName, result: `${withPlural(r.streak, 'победа', 'победы', 'побед')} подряд` })),
    },
    {
      title: 'Разгром турнира', icon: 'difference',
      winners: leaders(games, g => g.goals - g.conceded).map(g => ({
        teamName: g.team, opponent: g.opponent, result: `${g.goals}:${g.conceded}`, detail: `№ ${g.number}`,
      })),
    },
  ]
  return awards.filter(award => award.winners.length)
}

export function tournamentAchievements(params: SummaryParams, matches: PlayedMatch[]) {
  const games = matches.flatMap(match => [side(match, true), side(match, false)])
  return {
    matchNominations: playerNominations(params, games),
    teamAchievements: teamAchievements(params, games),
  }
}
