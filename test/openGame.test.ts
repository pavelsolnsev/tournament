import { describe, expect, it } from 'vitest'
import { confirmedOpenGame, openGameListing } from '../server/utils/openGame'

const now = Date.parse('2026-12-24T08:00:00Z')
const request = {
  peerId: 123,
  sum: 550,
  requestedAt: new Date(now - 10_000).toISOString(),
  commandText: 's 25.12.2026 20:00 kz',
}
const game = { venue: 'kz', price: 550, startsAt: '2026-12-25T20:00:00+03:00' } as const
const state = {
  step: 0,
  vkListTournament: false,
  vkListDefaultLimit: 20,
  selectedIds: [1, 2, 3],
  vkReserves: [{ id: 'guest', seats: 2, team: '', note: 'private' }],
}

describe('анонс открытой игры', () => {
  it('публикует только сведения об игре для той же беседы по московскому времени', () => {
    expect(confirmedOpenGame(request, 123, now)).toEqual(game)
    expect(confirmedOpenGame(null, 123, now)).toBeNull()
    expect(confirmedOpenGame(request, 456, now)).toBeNull()
    expect(confirmedOpenGame(request, 123, now + 180_000)).toBeNull()
    expect(confirmedOpenGame({ ...request, sum: undefined }, 123, now)).toBeNull()
  })

  it.each(['s test', 's prof', 's 25.12.2026 20:00 tr Две, Команды', 's 25.12.2026 20:00 секрет',
    's 31.02.2027 20:00 kz', 's 24.12.2026 11:00 kz', 's 25.12.2026 24:00 kz'])('пропускает %s', commandText => {
    expect(confirmedOpenGame({ ...request, commandText }, 123, now)).toBeNull()
  })

  it('учитывает лимит, занятые места, резерв и очередь без выдачи данных участников', () => {
    expect(openGameListing(game, state, now)).toEqual({ ...game, available: 15 })
    expect(openGameListing(game, { ...state, vkListLimit: 6 }, now)?.available).toBe(1)
    expect(openGameListing(game, { ...state, vkListLimit: 4 }, now)?.available).toBe(0)
    expect(openGameListing(game, { ...state, vkListDefaultLimit: undefined }, now)?.available).toBeNull()
  })

  it('скрывает анонс после старта, при смене режима и закрытии набора', () => {
    expect(openGameListing(game, state, Date.parse('2026-12-25T17:00:00Z'))).toBeNull()
    expect(openGameListing(game, undefined, now)).toBeNull()
    expect(openGameListing(null, state, now)).toBeNull()
    expect(openGameListing(game, { ...state, vkListTournament: true }, now)).toBeNull()
    expect(openGameListing(game, { ...state, step: 1 }, now)).toBeNull()
    expect(openGameListing(game, { ...state, matchStatus: 'live' }, now)).toBeNull()
    expect(openGameListing(game, { ...state, matchStatus: 'finished' }, now)).toBeNull()
  })
})
