import type { StandingsRow } from '~/components/organisms/standings/Table.vue'
import type { PlayedMatch } from '~/composables/tournament-standings/types'
import type { RankingStatIcon } from '~/utils/rankingStats'
import { pluralGoals, withPlural } from '~/utils/tournamentSummaryPlurals'

type TeamAchievement = {
  title: string
  icon: RankingStatIcon
  result?: string
  matches?: PlayedMatch[]
}

export type TeamAchievementGroup = { teamName: string; achievements: TeamAchievement[] }

type TeamGame = { match: PlayedMatch; opponent: string; scored: number; conceded: number }

function isTechnicalResult(match: PlayedMatch) {
  const scoreIsTechnical = Math.max(match.homeGoals, match.awayGoals) === 3 && Math.min(match.homeGoals, match.awayGoals) === 0
  return scoreIsTechnical && !match.homePlayers?.length && !match.awayPlayers?.length &&
    !Object.keys(match.homeStats ?? {}).length && !Object.keys(match.awayStats ?? {}).length
}

function won(game: TeamGame) {
  return game.scored > game.conceded
}

function lost(game: TeamGame) {
  return game.scored < game.conceded
}

function longestRun(games: TeamGame[], qualifies: (game: TeamGame) => boolean) {
  let length = 0
  let best = 0
  for (const game of games) {
    length = qualifies(game) ? length + 1 : 0
    best = Math.max(best, length)
  }
  return best
}

function findRevenge(games: TeamGame[]) {
  const lastMeeting = new Map<string, TeamGame>()
  for (const game of games) {
    const before = lastMeeting.get(game.opponent)
    if (before && lost(before) && won(game)) return [before.match, game.match]
    lastMeeting.set(game.opponent, game)
  }
}

function matchCount(count: number) {
  return withPlural(count, 'матч', 'матча', 'матчей')
}

export function buildTeamAchievements(standings: readonly StandingsRow[], matches: readonly PlayedMatch[]): TeamAchievementGroup[] {
  const gamesByTeam = new Map<string, TeamGame[]>()
  let biggestMargin = 0
  let goals = 0
  function add(team: string, game: TeamGame) {
    const games = gamesByTeam.get(team)
    if (games) games.push(game)
    else gamesByTeam.set(team, [game])
  }
  for (const match of matches) {
    const { homeTeam, awayTeam, homeGoals, awayGoals } = match
    if (!homeTeam || !awayTeam || homeTeam === awayTeam || isTechnicalResult(match)) continue
    add(homeTeam, { match, opponent: awayTeam, scored: homeGoals, conceded: awayGoals })
    add(awayTeam, { match, opponent: homeTeam, scored: awayGoals, conceded: homeGoals })
    biggestMargin = Math.max(biggestMargin, Math.abs(homeGoals - awayGoals))
    goals += homeGoals + awayGoals
  }
  if (!goals) return []

  const rows = [...gamesByTeam].map(([teamName, games]) => {
    const goalsFor = games.reduce((sum, game) => sum + game.scored, 0)
    const goalsAgainst = games.reduce((sum, game) => sum + game.conceded, 0)
    return { teamName, games, goalsFor, average: goalsAgainst / games.length }
  })
  const topGoals = Math.max(...rows.map(row => row.goalsFor))
  const lowAverage = Math.min(...rows.map(row => row.average))
  const hasAttackLeader = rows.some(row => row.goalsFor < topGoals)
  const hasDefenceLeader = rows.some(row => row.average > lowAverage)
  const champion = standings.find(row => row.place === 1)?.teamName
  const places = new Map(standings.map(row => [row.teamName, row.place]))

  return rows.flatMap(({ teamName, games, goalsFor, average }) => {
    const achievements: TeamAchievement[] = []
    if (hasAttackLeader && goalsFor === topGoals) {
      achievements.push({ title: 'Лучшая атака', icon: 'ball', result: pluralGoals(goalsFor) })
    }
    if (hasDefenceLeader && average === lowAverage) {
      achievements.push({
        title: 'Лучшая оборона', icon: 'shield',
        result: `Пропущено за матч · ${average.toLocaleString('ru-RU', { maximumFractionDigits: 2 })}`,
      })
    }

    const winStreak = longestRun(games, won)
    if (games.length >= 2 && winStreak === games.length) {
      achievements.push({ title: 'Выиграли все матчи', icon: 'trophy', result: `${matchCount(games.length)} подряд` })
    } else if (games.length >= 2 && games.some(won) && !games.some(lost)) {
      achievements.push({ title: 'Непобедимые', icon: 'trophy', result: `${matchCount(games.length)} без поражений` })
    } else if (winStreak >= 2) {
      achievements.push({
        title: 'Победная серия', icon: 'chart',
        result: `${withPlural(winStreak, 'победа', 'победы', 'побед')} подряд`,
      })
    }

    const rout = biggestMargin >= 3 ? games.find(game => game.scored - game.conceded === biggestMargin) : undefined
    const beatChampion = games.find(game => game.opponent === champion && won(game))
    const revenge = findRevenge(games)
    const recovered = revenge ? undefined : games.find((game, index) =>
      index > 0 && game !== beatChampion && won(game) && lost(games[index - 1]!),
    )
    const cleanStreak = longestRun(games, game => game.conceded === 0)
    if (cleanStreak >= 2) {
      achievements.push({ title: 'Сухая серия', icon: 'conceded', result: `${matchCount(cleanStreak)} подряд без пропущенных` })
    } else {
      const cleanWin = games.find(game =>
        game.conceded === 0 && won(game) && game !== rout && game !== beatChampion && game !== recovered && !revenge?.includes(game.match),
      )
      if (cleanWin) achievements.push({ title: 'Сухая победа', icon: 'shield', matches: [cleanWin.match] })
    }
    if (rout) achievements.push({ title: 'Разгром турнира', icon: 'difference', matches: [rout.match] })

    if (beatChampion) achievements.push({ title: 'Победа над чемпионом', icon: 'star', matches: [beatChampion.match] })
    if (revenge) achievements.push({ title: 'Реванш', icon: 'handshake', matches: revenge })
    if (recovered) achievements.push({ title: 'Победа после поражения', icon: 'chart', matches: [recovered.match] })
    return achievements.length ? [{ teamName, achievements }] : []
  }).sort((a, b) => (places.get(a.teamName) ?? Infinity) - (places.get(b.teamName) ?? Infinity))
}
