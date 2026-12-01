import type { H3Event } from 'h3'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { collectMainPlayers, invalidateTeamMainPlayers, isAutomaticMainPlayer, readTeamMainPlayers } from '../server/utils/teamMainPlayers'

const queryWithRetry = vi.hoisted(() => vi.fn())
vi.mock('../server/utils/db', () => ({ queryWithRetry }))

const emptyStats = { goals: 0, assists: 0, saves: 0, yellows: 0, reds: 0 }
const playedMatch = {
  homeTeam: 'РФОИ',
  awayTeam: 'Соперники',
  homeStats: { 7: emptyStats },
  homePlayers: [{ playerId: 7, name: 'Игрок', eventsLabel: '' }],
}

afterEach(() => {
  invalidateTeamMainPlayers()
  vi.resetAllMocks()
  vi.unstubAllGlobals()
})

describe('основные игроки команды по сыгранным матчам', () => {
  it('выдаёт значок с 11-го матча и учитывает игрока один раз за матч', () => {
    const firstTen = Array.from({ length: 10 }, () => playedMatch)
    const awayMatch = { homeTeam: 'Соперники', awayTeam: '  рфои  ', awayStats: { 7: emptyStats } }

    expect(isAutomaticMainPlayer(collectMainPlayers([firstTen]), 'РФОИ', 7)).toBe(false)
    expect(isAutomaticMainPlayer(collectMainPlayers([firstTen, [awayMatch]]), 'РФОИ', 7)).toBe(true)
    expect(isAutomaticMainPlayer(collectMainPlayers([firstTen, [awayMatch]]), 'Соперники', 7)).toBe(false)
  })

  it('поддерживает старый архив и не засчитывает матчи без отметок участия', () => {
    const legacy = { homeTeam: 'РФОИ', awayTeam: 'Соперники', homePlayers: playedMatch.homePlayers }
    const technical = { homeTeam: legacy.homeTeam, awayTeam: legacy.awayTeam, homeStats: {}, awayStats: {} }
    const otherTeam = { ...playedMatch, homeTeam: 'Другая команда' }
    const matches = Array.from({ length: 10 }, () => legacy)
    const history = collectMainPlayers([null, matches, [technical, otherTeam]])

    expect(isAutomaticMainPlayer(history, 'РФОИ', 7)).toBe(false)
    expect(isAutomaticMainPlayer(collectMainPlayers([matches, [legacy]]), 'РФОИ', 7)).toBe(true)
  })

  it('переиспользует рассчитанные составы до изменения архива', async () => {
    const firstTen = Array.from({ length: 10 }, () => playedMatch)
    queryWithRetry.mockResolvedValueOnce([{ playedMatches: JSON.stringify(firstTen) }])
      .mockResolvedValueOnce([{ playedMatches: [...firstTen, playedMatch] }])

    const pending = readTeamMainPlayers()
    expect(readTeamMainPlayers()).toBe(pending)
    expect(isAutomaticMainPlayer(await pending, 'РФОИ', 7)).toBe(false)
    invalidateTeamMainPlayers()
    expect(isAutomaticMainPlayer(await readTeamMainPlayers(), 'РФОИ', 7)).toBe(true)
    expect(queryWithRetry).toHaveBeenCalledTimes(2)
  })

  it('добавляет автоматический значок в состав отдельно от ручной отметки', async () => {
    const member = { teamId: 1, teamName: 'РФОИ', tournaments: 1, captain: 0, name: 'Игрок', username: null, photo: null, rating: 100 }
    queryWithRetry.mockResolvedValueOnce([{ ...member, id: 7, mainPlayer: 0 }, { ...member, id: 8, mainPlayer: 1 }])
      .mockResolvedValueOnce([{ playedMatches: Array.from({ length: 11 }, () => playedMatch) }])
    vi.stubGlobal('defineEventHandler', (handler: unknown) => handler)
    const { default: readRosters } = await import('../server/api/teams/rosters.get')

    expect((await readRosters({} as H3Event))[1]).toMatchObject([
      { id: 7, mainPlayer: false, automaticMainPlayer: true },
      { id: 8, mainPlayer: true, automaticMainPlayer: false },
    ])
  })
})
