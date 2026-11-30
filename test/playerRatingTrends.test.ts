import type { PoolConnection } from 'mysql2/promise'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { readPlayersWithRatingTrends, syncPlayerRatingTrends } from '../server/utils/playerRatingTrends'

const { getPool, queryWithRetry } = vi.hoisted(() => ({ getPool: vi.fn(), queryWithRetry: vi.fn() }))
vi.mock('../server/utils/db', () => ({ getPool, queryWithRetry }))
afterEach(() => vi.resetAllMocks())

describe('направление рейтинга игроков', () => {
  it('повторное чтение сохраняет стрелки и обходится без записи', async () => {
    const players = [{ id: 1, ratingTrend: 1 }, { id: 2, ratingTrend: -1 }, { id: 3, ratingTrend: 0 }]
    queryWithRetry.mockImplementation(async () => players.map(player => ({ ...player, pendingRating: 0 })))
    expect(await readPlayersWithRatingTrends()).toEqual(players)
    expect(await readPlayersWithRatingTrends()).toEqual(players)
    expect(getPool).not.toHaveBeenCalled()
  })

  it('сохранение без изменений рейтинга не обнуляет предыдущие стрелки', async () => {
    const query = vi.fn().mockResolvedValue([[]])
    await syncPlayerRatingTrends({ query } as unknown as PoolConnection)
    expect(query).toHaveBeenCalledTimes(1)
    expect(query).toHaveBeenCalledWith(expect.stringContaining('SELECT'))
  })

  it('первый рейтинг записывается только игрокам без исходного значения', async () => {
    const query = vi.fn().mockResolvedValueOnce([[{ rating_prev: null }]]).mockResolvedValueOnce([{}])
    await syncPlayerRatingTrends({ query } as unknown as PoolConnection)
    expect(query).toHaveBeenCalledTimes(2)
    expect(query).toHaveBeenLastCalledWith(expect.stringContaining('rating_trend = 0 WHERE rating_prev IS NULL'))
  })
})
