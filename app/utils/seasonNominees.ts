import type { Player, TeamStanding } from '~/types/tournament'
import type { RankingArchiveSeason } from './rankingSeasons'
import { findPlayerStatLeader, rankPlayersByRating } from './playerStatLeaders'
import { findTeamTrophyLeader } from './teamRankings'
import { pluralAssists, pluralGoals, pluralSaves, withPlural } from './tournamentSummaryPlurals'

const categories = [
  { stat: 'rating', title: 'Лучший рейтинг', icon: 'chart', format: (n: number) => n.toLocaleString('ru-RU') },
  { stat: 'assists', title: 'Лучший ассистент', icon: 'pass', format: pluralAssists },
  { stat: 'goals', title: 'Лучший бомбардир', icon: 'ball', format: pluralGoals },
  { stat: 'saves', title: 'Лучший вратарь', icon: 'shield', format: pluralSaves },
  { stat: 'gamesPlayed', title: 'Лидер по матчам', icon: 'pitch', format: (n: number) => withPlural(n, 'игра', 'игры', 'игр') },
  { stat: 'mvp', title: 'MVP сезона', icon: 'star', format: (n: number) => withPlural(n, 'награда MVP', 'награды MVP', 'наград MVP') },
  { stat: 'goalContributions', title: 'Гол + пас', icon: 'goalContributions', format: (n: number) => withPlural(n, 'очко', 'очка', 'очков') },
] as const

const photos2026 = new Map([
  [8177622354, 'goals'],
  [1600147426, 'assists'],
  [969862042, 'rating'],
  [803612820, 'games'],
])

type Award = {
  stat: (typeof categories)[number]['stat'] | 'trophies' | 'trashtalk'
  icon: (typeof categories)[number]['icon'] | 'trophy' | 'first' | 'second' | 'megaphone'
  title: string
  result: string
  breakdown?: string
}

export interface SeasonNominee {
  season: RankingArchiveSeason
  key: string
  kind: 'player' | 'team'
  id: number
  name: string
  avatar: string | null
  archivePhoto: string | null
  photo: string | null
  awards: [Award, ...Award[]]
}

function playerNominee(season: RankingArchiveSeason, player: Player, name: string, archivePhoto: string | null, award: Award): SeasonNominee {
  return {
    season, key: String(player.id), kind: 'player', id: player.id, name,
    avatar: player.photo ?? null, archivePhoto, photo: null, awards: [award],
  }
}

export function seasonNominees2025(players: readonly Player[]) {
  const gallery: SeasonNominee[] = []
  const [first, second] = rankPlayersByRating(players)
  const games = findPlayerStatLeader(players, 'gamesPlayed')
  const abdula = players.find(player => player.username === 'Abdulatip44')

  if (first?.rating != null) {
    gallery.push(playerNominee('2025', first, first.name, 'rating', {
      stat: 'rating', icon: 'first', title: '1-е место в рейтинге', result: first.rating.toLocaleString('ru-RU'),
    }))
  }
  if (second?.rating != null) {
    gallery.push(playerNominee('2025', second, second.name, 'runner-up', {
      stat: 'rating', icon: 'second', title: '2-е место в рейтинге', result: second.rating.toLocaleString('ru-RU'),
    }))
  }
  if (games?.player.username === 'AlyevRuslan') {
    gallery.push(playerNominee('2025', games.player, 'Руслан Алыев', 'games', {
      stat: 'gamesPlayed', icon: 'pitch', title: 'Лидер по матчам', result: withPlural(games.total, 'игра', 'игры', 'игр'),
    }))
  }
  if (abdula) {
    gallery.push(playerNominee('2025', abdula, 'Абдулатип Хункеров', 'trashtalk', {
      stat: 'trashtalk', icon: 'megaphone', title: 'Специальная номинация', result: 'Трештокер сезона',
      breakdown: 'Самый активный и запоминающийся игрок сезона',
    }))
  }
  return gallery
}

export function seasonNominees(players: readonly Player[], teams: readonly TeamStanding[]) {
  const nominees = new Map<number, SeasonNominee>()
  for (const { stat, title, icon, format } of categories) {
    const leader = findPlayerStatLeader(players, stat)
    if (!leader) continue
    const { player, name, total } = leader
    const award = {
      stat, title, icon, result: format(total),
      breakdown: stat === 'goalContributions'
        ? `${pluralGoals(player.goals ?? 0)} + ${pluralAssists(player.assists ?? 0)}`
        : undefined,
    }
    const nominee = nominees.get(player.id)
    if (nominee) {
      nominee.awards.push(award)
      continue
    }
    nominees.set(player.id, playerNominee('2026', player, name, photos2026.get(player.id) ?? null, award))
  }
  const gallery = [...nominees.values()]
  const team = findTeamTrophyLeader(teams)
  if (team) {
    gallery.push({
      season: '2026', key: `team-${team.id}`, kind: 'team', id: team.id, name: team.name,
      avatar: team.avatar ?? null, archivePhoto: null, photo: null,
      awards: [{
        stat: 'trophies', title: 'Лучшая команда', icon: 'trophy',
        result: withPlural(team.trophies, 'трофей', 'трофея', 'трофеев'),
      }],
    })
  }
  return gallery
}
