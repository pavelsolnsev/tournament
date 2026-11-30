import type { H3Event } from 'h3'
import type { PoolConnection } from 'mysql2/promise'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { saveTeamsToDb, type TeamTournamentData } from '../server/api/tournament/save-teams'

const { queryWithRetry, getPool, ensureTablesExist } = vi.hoisted(() => ({
  queryWithRetry: vi.fn(),
  getPool: vi.fn(),
  ensureTablesExist: vi.fn(),
}))
vi.mock('../server/utils/db', () => ({ queryWithRetry, getPool }))
vi.mock('../server/utils/initDb', () => ({ ensureTablesExist }))

const event = {} as H3Event

afterEach(() => {
  vi.resetAllMocks()
  vi.unstubAllGlobals()
})

describe('справочник и статистика команд', () => {
  it('скрывает старые временные команды и считает отрицательную разницу мячей', async () => {
    const stats = {
      id: 1, tournament_count: 1, trophies: 0, points: 3, wins: 1, draws: 0, losses: 1, goals_scored: 2, goals_conceded: 3,
    }
    queryWithRetry.mockResolvedValue([
      { ...stats, name: 'Красная Звезда' },
      { ...stats, id: 2, name: 'Синие' },
      { ...stats, id: 3, name: 'Команда 1' },
    ])
    vi.stubGlobal('defineEventHandler', (handler: unknown) => handler)
    const { default: readTeams } = await import('../server/api/teams.get')

    expect(await readTeams(event)).toEqual([{ ...stats, name: 'Красная Звезда', goal_difference: -1 }])
  })

  it('не обращается к базе при добавлении временного названия в справочник', async () => {
    vi.stubGlobal('defineEventHandler', (handler: unknown) => handler)
    vi.stubGlobal('getCookie', () => 'full')
    vi.stubGlobal('readBody', async () => ({ name: 'СИНИЕ' }))
    const { default: createTeam } = await import('../server/api/teams.post')

    expect(await createTeam(event)).toMatchObject({ ok: true, skipped: true })
    expect(ensureTablesExist).not.toHaveBeenCalled()
    expect(queryWithRetry).not.toHaveBeenCalled()
    expect(getPool).not.toHaveBeenCalled()
  })

  it('при завершении турнира записывает статистику и состав только именной команды', async () => {
    const namedTeam: TeamTournamentData = {
      name: 'Красная Звезда',
      place: 1,
      tournamentPoints: 4,
      wins: 1,
      draws: 1,
      losses: 0,
      goalsScored: 5,
      goalsConceded: 2,
      players: [{ id: 7, name: 'Игрок', username: null }],
    }
    const query = vi.fn(async (sql: string) => [sql.startsWith('INSERT INTO teams ') ? { insertId: 12 } : [], []])
    const conn = { query } as unknown as PoolConnection

    const saved = await saveTeamsToDb([
      { ...namedTeam, name: 'Синие' },
      { ...namedTeam, name: 'Команда' },
      { ...namedTeam, name: 'команда   2' },
      namedTeam,
    ], conn)

    expect(saved).toBe(1)
    expect(query).toHaveBeenCalledTimes(4)
    expect(query).toHaveBeenNthCalledWith(1, expect.stringContaining('WHERE name = ?'), ['Красная Звезда'])
    expect(query).toHaveBeenNthCalledWith(2, expect.stringContaining('INSERT INTO teams'), ['Красная Звезда', 4, 1, 1, 0, 5, 2, 1])
    expect(query).toHaveBeenNthCalledWith(4, expect.stringContaining('INSERT INTO team_players'), [[[12, 7, 'Красная Звезда', 'Игрок', null, 1]]])
  })
})
