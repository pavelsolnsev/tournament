import { describe, expect, it } from 'vitest'
import archive from '../public/ranking-seasons/2025.json'
import { findRankingArchiveSeason, rankingSeasonQuery } from '../app/utils/rankingSeasons'
import { rankTeamsByTrophies } from '../app/utils/teamRankings'

describe('архив рейтингов', () => {
  it('принимает только известный архивный сезон и сохраняет его в ссылке', () => {
    expect(rankingSeasonQuery(findRankingArchiveSeason('2025'))).toEqual({ season: '2025' })
    expect(rankingSeasonQuery(findRankingArchiveSeason('2024'))).toEqual({})
    expect(findRankingArchiveSeason(['2025', '2024'])).toBeNull()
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
