import type { H3Event } from 'h3'
import { afterEach, describe, expect, it, vi } from 'vitest'

const { getPool, queryWithRetry, savePlayers, saveTeams } = vi.hoisted(() => ({
  getPool: vi.fn(),
  queryWithRetry: vi.fn(),
  savePlayers: vi.fn(),
  saveTeams: vi.fn(),
}))
vi.mock('../server/utils/db', () => ({ getPool, queryWithRetry }))
vi.mock('../server/api/tournament/save-players', () => ({ savePlayersToDb: savePlayers }))
vi.mock('../server/api/tournament/save-teams', () => ({ saveTeamsToDb: saveTeams }))

const played = { matchNumber: 1, homeTeam: 'Красные', awayTeam: 'Синие', homeGoals: 2, awayGoals: 0 }
const snapshot = {
  playedMatchesList: [played], historyRev: 2, standingsRows: [],
  aggregatePlayerStats: { 1: { goals: 2 } }, playerRatingDeltas: { 1: 0.3 },
}
const assignmentByPlayerId = { 1: 'Красные' }
const state = { tournamentDate: '2026-12-18', tournamentGeneration: 1, standingsSnapshot: snapshot, assignmentByPlayerId }
const pending = { ...state, snapshot, players: [{ id: 1 }], teams: [], allPlayers: [{ id: 1 }] }

async function setup(body = pending, saved: object = state, failure?: 'archive' | 'reset') {
  const calls: string[] = []
  const conn = {
    beginTransaction: vi.fn(async () => { calls.push('begin') }),
    query: vi.fn(async (statement: string) => {
      if (statement.includes('GET_LOCK')) return [[{ acquired: 1 }], []]
      if (statement.startsWith('SHOW COLUMNS')) return [[{ Field: 'rating_prev' }, { Field: 'rating_trend' }], []]
      if (statement.includes('FROM app_state')) {
        expect(statement).toContain('FOR UPDATE')
        calls.push('lock')
        return [[{ value: JSON.stringify(saved) }], []]
      }
      return [[], []]
    }),
    execute: vi.fn(async (statement: string, values: string[]) => {
      if (statement.includes('INSERT INTO tournament_archives')) {
        expect(JSON.parse(values[5]!)).toEqual(snapshot)
        calls.push('archive')
        if (failure === 'archive') throw new Error('archive write failed')
      } else if (statement.startsWith('UPDATE app_state')) {
        expect(JSON.parse(values[0]!)).toMatchObject({
          tournamentGeneration: 2, selectedIds: [], matchStatus: 'upcoming', standingsSnapshot: null,
        })
        calls.push('reset')
        if (failure === 'reset') throw new Error('reset write failed')
      }
    }),
    commit: vi.fn(async () => { calls.push('commit') }),
    rollback: vi.fn(async () => { calls.push('rollback') }),
    release: vi.fn(),
  }
  savePlayers.mockImplementation(async () => { calls.push('players') })
  saveTeams.mockImplementation(async () => { calls.push('teams'); return 0 })
  getPool.mockReturnValue({ getConnection: async () => conn })
  vi.stubGlobal('defineEventHandler', (fn: unknown) => fn)
  vi.stubGlobal('getCookie', () => 'full')
  vi.stubGlobal('readBody', async () => body)
  const { default: finish } = await import('../server/api/tournament/finish.post')
  return { finish: () => finish({} as H3Event), calls }
}

afterEach(() => {
  vi.resetAllMocks()
  vi.unstubAllGlobals()
})

describe('завершение и очистка турнира', () => {
  it('записывает статистику и архив перед очисткой в той же транзакции', async () => {
    const { finish, calls } = await setup()
    await expect(finish()).resolves.toMatchObject({ ok: true, archiveId: expect.any(String) })
    expect(calls).toEqual(['begin', 'lock', 'players', 'teams', 'archive', 'reset', 'commit'])
  })

  it.each(['archive', 'reset'] as const)('откатывает всю транзакцию при сбое %s', async failure => {
    const { finish, calls } = await setup(pending, state, failure)
    const errorLog = vi.spyOn(console, 'error').mockImplementation(() => {})
    try {
      await expect(finish()).rejects.toMatchObject({ statusCode: 500 })
      expect(calls).not.toContain('commit')
      expect(calls.at(-1)).toBe('rollback')
      expect(calls.includes('reset')).toBe(failure === 'reset')
    } finally {
      errorLog.mockRestore()
    }
  })

  it('отклоняет повторное завершение из вкладки со старым состоянием', async () => {
    const { finish, calls } = await setup(pending, { tournamentGeneration: 2, standingsSnapshot: null })
    await expect(finish()).rejects.toMatchObject({ statusCode: 409, statusMessage: 'Tournament state changed' })
    expect(calls).toEqual(['begin', 'lock', 'rollback'])
  })

  it('отклоняет завершение, если другая вкладка поменяла счёт', async () => {
    const { finish, calls } = await setup(pending, {
      ...state, standingsSnapshot: { ...snapshot, playedMatchesList: [{ ...played, homeGoals: 3 }] },
    })
    await expect(finish()).rejects.toMatchObject({ statusCode: 409, statusMessage: 'Tournament results changed' })
    expect(calls).toEqual(['begin', 'lock', 'rollback'])
  })
})
