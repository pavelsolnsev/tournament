import type { H3Event } from 'h3'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { countTeamPlayerMatches, getTeamPlayerMatchCount, invalidateTeamPlayerMatches, isAutomaticMainPlayer, readTeamPlayerMatches } from '../server/utils/teamPlayerMatches'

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
  invalidateTeamPlayerMatches()
  vi.resetAllMocks()
  vi.unstubAllGlobals()
})

describe('основные игроки команды по сыгранным матчам', () => {
  it('выдаёт значок с 11-го матча и учитывает игрока один раз за матч', () => {
    const firstTen = Array.from({ length: 10 }, () => playedMatch)
    const awayMatch = { homeTeam: 'Соперники', awayTeam: '  рфои  ', awayStats: { 7: emptyStats } }
    const firstTenCounts = countTeamPlayerMatches([firstTen])
    const allCounts = countTeamPlayerMatches([firstTen, [awayMatch]])

    expect(getTeamPlayerMatchCount(firstTenCounts, 'РФОИ', 7)).toBe(10)
    expect(getTeamPlayerMatchCount(allCounts, 'РФОИ', 7)).toBe(11)
    expect(getTeamPlayerMatchCount(allCounts, 'Соперники', 7)).toBe(0)
    expect(isAutomaticMainPlayer(10)).toBe(false)
    expect(isAutomaticMainPlayer(11)).toBe(true)
    expect(isAutomaticMainPlayer(20)).toBe(true)
  })

  it('поддерживает старый архив и не засчитывает матчи без отметок участия', () => {
    const legacy = { homeTeam: 'РФОИ', awayTeam: 'Соперники', homePlayers: playedMatch.homePlayers }
    const technical = { homeTeam: legacy.homeTeam, awayTeam: legacy.awayTeam, homeStats: {}, awayStats: {} }
    const otherTeam = { ...playedMatch, homeTeam: 'Другая команда' }
    const matches = Array.from({ length: 10 }, () => legacy)
    const history = countTeamPlayerMatches([null, matches, [technical, otherTeam]])

    expect(getTeamPlayerMatchCount(history, 'РФОИ', 7)).toBe(10)
    expect(getTeamPlayerMatchCount(history, 'Другая команда', 7)).toBe(1)
  })

  it('переиспользует рассчитанные составы до изменения архива', async () => {
    const firstTen = Array.from({ length: 10 }, () => playedMatch)
    queryWithRetry.mockResolvedValueOnce([{ playedMatches: JSON.stringify(firstTen) }])
      .mockResolvedValueOnce([{ playedMatches: [...firstTen, playedMatch] }])

    const pending = readTeamPlayerMatches()
    expect(readTeamPlayerMatches()).toBe(pending)
    expect(getTeamPlayerMatchCount(await pending, 'РФОИ', 7)).toBe(10)
    invalidateTeamPlayerMatches()
    expect(getTeamPlayerMatchCount(await readTeamPlayerMatches(), 'РФОИ', 7)).toBe(11)
    expect(queryWithRetry).toHaveBeenCalledTimes(2)
  })

  it('отдаёт число сыгранных матчей и автоматическую отметку для состава команды', async () => {
    const member = { teamId: 1, teamName: 'РФОИ', tournaments: 1, captain: 0, name: 'Игрок', username: null, photo: null, rating: 100 }
    const manual = { ...member, id: 8, mainPlayer: 1, injured: 0 }
    const playedMatches = [...Array.from({ length: 11 }, () => playedMatch), { ...playedMatch, homeStats: { 8: emptyStats }, homePlayers: [] }]
    queryWithRetry.mockResolvedValueOnce([{ Field: 'is_injured' }])
      .mockResolvedValueOnce([{ ...member, id: 7, mainPlayer: 0, injured: 1 }, manual])
      .mockResolvedValueOnce([{ playedMatches }])
    vi.stubGlobal('defineEventHandler', (handler: unknown) => handler)
    const { default: readRosters } = await import('../server/api/teams/rosters.get')

    expect((await readRosters({} as H3Event))[1]).toMatchObject([
      { id: 7, teamMatches: 11, mainPlayer: false, automaticMainPlayer: true, injured: true },
      { id: 8, teamMatches: 1, mainPlayer: true, automaticMainPlayer: false, injured: false },
    ])

    invalidateTeamPlayerMatches()
    queryWithRetry.mockResolvedValueOnce([manual]).mockResolvedValueOnce([{ playedMatches }])
    expect((await readRosters({} as H3Event))[1]).toMatchObject([{ id: 8, teamMatches: 1 }])
  })
})
