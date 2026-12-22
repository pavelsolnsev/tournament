import { describe, expect, it } from 'vitest'
import type { Player } from '../app/types/tournament'
import { findPlayerStatLeader, rankPlayersByRating } from '../app/utils/playerStatLeaders'

describe('findPlayerStatLeader', () => {
  const players: Player[] = [
    { id: 1, name: 'Антон', username: null, rating: 70, assists: 2, saves: 11 },
    { id: 2, name: 'Борис', username: '@Вадим', rating: 40, assists: 9, saves: 1 },
    { id: 3, name: 'Глеб', username: null, rating: 80, assists: 7, saves: 6 },
  ]

  it('выбирает лидеров по суммарным ассистам и сейвам независимо от рейтинга', () => {
    expect(findPlayerStatLeader(players, 'assists')).toMatchObject({ player: { id: 2 }, name: 'Вадим', total: 9 })
    expect(findPlayerStatLeader(players, 'saves')).toMatchObject({ player: { id: 1 }, total: 11 })
  })

  it('при равенстве учитывает рейтинг, затем имя игрока', () => {
    const tied = players.map(player => ({ ...player, assists: 9 }))
    expect(findPlayerStatLeader(tied, 'assists')?.player.id).toBe(3)
    expect(findPlayerStatLeader(tied.map(player => ({ ...player, rating: 40 })), 'assists')?.player.id).toBe(1)
  })

  it('выбирает лучших по голам, наградам MVP и числу игр отдельно', () => {
    const totals = [
      { ...players[0]!, goals: 12, mvp: 1, gamesPlayed: 18 },
      { ...players[1]!, goals: 2, mvp: 4, gamesPlayed: 25 },
      { ...players[2]!, goals: 8, mvp: 3, gamesPlayed: 35 },
    ]
    expect(findPlayerStatLeader(totals, 'goals')).toMatchObject({ player: { id: 1 }, total: 12 })
    expect(findPlayerStatLeader(totals, 'mvp')).toMatchObject({ player: { id: 2 }, total: 4 })
    expect(findPlayerStatLeader(totals, 'gamesPlayed')).toMatchObject({ player: { id: 3 }, total: 35 })
  })

  it('суммирует голы и передачи и учитывает рейтинг при равной сумме', () => {
    const totals = [
      { ...players[0]!, goals: 15, assists: null },
      { ...players[1]!, goals: null, assists: 10 },
      { ...players[2]!, goals: 8, assists: 7 },
    ]
    expect(findPlayerStatLeader(totals, 'goalContributions')).toMatchObject({ player: { id: 3 }, total: 15 })
    expect(findPlayerStatLeader(totals.slice(0, 2), 'goalContributions')).toMatchObject({ player: { id: 1 }, total: 15 })
  })

  it('выбирает лидера рейтинга по тем же правилам, что и топ игроков', () => {
    const ratings = [
      { ...players[0]!, rating: 150, gamesPlayed: 0 },
      { ...players[1]!, rating: 80, gamesPlayed: 2 },
      { ...players[2]!, rating: 80 },
    ]
    expect(rankPlayersByRating(ratings).map(player => player.id)).toEqual([2, 3])
    expect(findPlayerStatLeader(ratings, 'rating')).toMatchObject({ player: { id: 2 }, total: 80 })
  })

  it('скрывает категорию без положительных значений', () => {
    const empty = players.map((player, i) => ({ ...player, saves: i ? null : 0 }))
    expect(findPlayerStatLeader(empty, 'saves')).toBeUndefined()
  })
})
