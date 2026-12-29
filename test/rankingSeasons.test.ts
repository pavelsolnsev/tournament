import { describe, expect, it } from 'vitest'
import archive from '../public/ranking-seasons/2025.json'
import archive2026 from '../public/ranking-seasons/2026.json'
import { findRankingArchiveSeason, rankingSeasonQuery, tournamentArchiveSeason } from '../app/utils/rankingSeasons'
import { seasonNominees, seasonNominees2025 } from '../app/utils/seasonNominees'
import { rankTeamsByTrophies } from '../app/utils/teamRankings'

describe('архив рейтингов', () => {
  it('отделяет текущий сезон с 8 января от архивных турниров сразу после сброса', () => {
    expect(tournamentArchiveSeason('2025-12-26')).toBe('2025')
    expect(tournamentArchiveSeason('2026-12-25')).toBe('2026')
    expect(tournamentArchiveSeason('2027-01-07')).toBe('2027')
    expect(tournamentArchiveSeason('2027-01-08')).toBeNull()
    expect(tournamentArchiveSeason('2027-03-19')).toBeNull()
  })

  it('принимает только известный архивный сезон и сохраняет его в ссылке', () => {
    expect(rankingSeasonQuery(findRankingArchiveSeason('2026'))).toEqual({ season: '2026' })
    expect(rankingSeasonQuery(findRankingArchiveSeason('2025'))).toEqual({ season: '2025' })
    expect(rankingSeasonQuery(findRankingArchiveSeason('2024'))).toEqual({})
    expect(findRankingArchiveSeason(['2025', '2024'])).toBeNull()
  })

  it('сохраняет итоговые рейтинги 2026 и составы команд после последнего турнира', () => {
    const playerIds = new Set(archive2026.players.map(player => player.id))
    const members = archive2026.teams.flatMap(team => team.roster)

    expect(archive2026.season).toBe('2026')
    expect(playerIds.size).toBe(255)
    expect(new Set(archive2026.teams.map(team => team.id)).size).toBe(20)
    expect(members).toHaveLength(209)
    expect(members.every(member => playerIds.has(member.playerId))).toBe(true)
    expect(members.filter(member => member.mainPlayer)).toHaveLength(84)
    expect(Math.max(...archive2026.players.map(player => player.rating))).toBe(158.3)
    expect(rankTeamsByTrophies(archive2026.teams)[0]).toMatchObject({ name: 'РФОИ', trophies: 14, points: 597 })
  })

  it('сохраняет порядок карточек в галерее сезона 2026', () => {
    const nominees = seasonNominees(archive2026.players, archive2026.teams)
    expect(nominees.every(nominee => nominee.season === '2026')).toBe(true)
    expect(nominees.map(nominee => nominee.name)).toEqual([
      'Артём Алмаев', 'Алекс Хаджаев', 'Ислам Халиков', 'Никита Знаев', 'Иван Трифонов', 'РФОИ',
    ])
  })

  it('сопоставляет четыре фотографии 2025 года с игроками и их номинациями', () => {
    const nominees = seasonNominees2025([...archive.players].reverse())
    expect(nominees.every(nominee => nominee.season === '2025')).toBe(true)
    expect(nominees).toMatchObject([
      {
        key: '1', name: 'Ислам Халиков', archivePhoto: 'rating',
        awards: [{ stat: 'rating', title: '1-е место в рейтинге', result: '131,2' }],
      },
      {
        key: '2', name: 'Иван Семенников', archivePhoto: 'runner-up',
        awards: [{ stat: 'rating', title: '2-е место в рейтинге', result: '121,3' }],
      },
      {
        key: '11', name: 'Руслан Алыев', archivePhoto: 'games',
        awards: [{ stat: 'gamesPlayed', result: '239 игр' }],
      },
      {
        key: '27', name: 'Абдулатип Хункеров', archivePhoto: 'trashtalk',
        awards: [{
          stat: 'trashtalk', result: 'Трештокер сезона',
          breakdown: 'Самый активный и запоминающийся игрок сезона',
        }],
      },
    ])
  })

  it('объединяет награды на одном фото и показывает одного MVP сезона 2026', () => {
    const nominees = seasonNominees(archive2026.players, archive2026.teams)
    const awards = nominees.flatMap(nominee => nominee.awards)
    expect(new Set(nominees.map(nominee => nominee.key)).size).toBe(6)
    expect(awards).toHaveLength(8)
    expect(nominees.find(nominee => nominee.archivePhoto === 'assists')).toMatchObject({
      name: 'Алекс Хаджаев',
      awards: [
        { stat: 'assists', title: 'Лучший ассистент', result: '75 передач' },
        { stat: 'goalContributions', title: 'Гол + пас', result: '174 очка', breakdown: '99 голов + 75 передач' },
      ],
    })
    expect(nominees.filter(nominee => nominee.awards.some(award => award.stat === 'mvp'))).toMatchObject([{
      name: 'Артём Алмаев', archivePhoto: 'rating',
      awards: [{ stat: 'rating' }, { stat: 'mvp', result: '4 награды MVP' }],
    }])
    expect(nominees.find(nominee => nominee.kind === 'team')).toMatchObject({
      key: 'team-30', name: 'РФОИ', awards: [{ stat: 'trophies', result: '14 трофеев' }],
    })
  })

  it('сохраняет исходные показатели 2025 и связи с архивным составом', () => {
    const playerIds = new Set(archive.players.map(player => player.id))
    const teamIds = new Set(archive.teams.map(team => team.id))
    const members = archive.teams.flatMap(team => team.roster)

    expect(playerIds.size).toBe(137)
    expect(teamIds.size).toBe(11)
    expect(members).toHaveLength(73)
    expect(members.every(member => member.playerId === null || playerIds.has(member.playerId))).toBe(true)
    expect(archive.players.every(player => !('assists' in player) && !('saves' in player) && !('mvp' in player))).toBe(true)
    expect(archive.teams.every(team => !('wins' in team) && !('goal_difference' in team))).toBe(true)
    expect(rankTeamsByTrophies(archive.teams)[0]).toMatchObject({ name: 'РФОИ', trophies: 5, points: 19 })
  })
})
