import type { H3Event } from 'h3'
import type { PoolConnection } from 'mysql2/promise'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { isMainTeamPlayer } from '../app/utils/teamRosterOrder'
import { countTeamPlayerMatches, getTeamPlayerMatchCount, invalidateTeamPlayerMatches, isAutomaticMainPlayer, readTeamPlayerMatches } from '../server/utils/teamPlayerMatches'
import { readTeamRosterEdit, updateTeamRoster } from '../server/utils/teamRoster'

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
    const manual = { ...member, id: 8, mainPlayer: 1, mainPlayerOverride: null, injured: 0 }
    const playedMatches = [...Array.from({ length: 11 }, () => playedMatch), { ...playedMatch, homeStats: { 8: emptyStats }, homePlayers: [] }]
    queryWithRetry.mockResolvedValueOnce([{ Field: 'is_injured' }]).mockResolvedValueOnce([])
      .mockResolvedValueOnce(undefined)
      .mockResolvedValueOnce([{ ...member, id: 7, mainPlayer: 0, injured: 1 }, manual])
      .mockResolvedValueOnce([{ playedMatches }])
    vi.stubGlobal('defineEventHandler', (handler: unknown) => handler)
    const { default: readRosters } = await import('../server/api/teams/rosters.get')

    const roster = (await readRosters({} as H3Event))[1]!
    expect(queryWithRetry).toHaveBeenCalledWith('ALTER TABLE team_players ADD COLUMN main_player_override TINYINT NULL DEFAULT NULL')
    expect(roster).toMatchObject([
      { id: 7, teamMatches: 11, mainPlayer: false, automaticMainPlayer: true, injured: true },
      { id: 8, teamMatches: 1, mainPlayer: true, automaticMainPlayer: false, injured: false },
    ])
    expect(roster.map(isMainTeamPlayer)).toEqual([true, true])

    invalidateTeamPlayerMatches()
    queryWithRetry.mockResolvedValueOnce([
      { ...member, id: 7, mainPlayer: 0, mainPlayerOverride: 0, injured: 1 },
      { ...manual, mainPlayer: 0, mainPlayerOverride: 1 },
    ]).mockResolvedValueOnce([{ playedMatches }])
    const updated = (await readRosters({} as H3Event))[1]!
    expect(updated).toMatchObject([
      { id: 7, teamMatches: 11, automaticMainPlayer: true, mainPlayerOverride: false },
      { id: 8, teamMatches: 1, automaticMainPlayer: false, mainPlayerOverride: true },
    ])
    expect(updated.map(isMainTeamPlayer)).toEqual([false, true])
  })

  it('сохраняет снятие и повторную установку отметки и проверяет устаревшие изменения', async () => {
    const team = { id: 1, name: 'РФОИ' }
    const member = { id: 7, tournaments: 2, captain: false, mainPlayer: false }
    const row = { ...member, captain: 0, mainPlayer: 0, mainPlayerOverride: null }
    const removed = { ...member, mainPlayerOverride: false }
    const restored = { ...member, mainPlayerOverride: true }
    const execute = vi.fn().mockResolvedValueOnce([[row]]).mockResolvedValueOnce([])
      .mockResolvedValueOnce([[{ ...row, mainPlayerOverride: 0 }]]).mockResolvedValueOnce([])
      .mockResolvedValueOnce([[{ ...row, mainPlayerOverride: 1 }]])
    const conn = { execute } as unknown as PoolConnection
    const remove = readTeamRosterEdit({ original: [member], members: [removed], transfers: {} }, team.id)
    const restore = readTeamRosterEdit({ original: [removed], members: [restored], transfers: {} }, team.id)

    await updateTeamRoster(conn, team, remove, [], new Map())
    await updateTeamRoster(conn, team, restore, [], new Map())
    expect(execute).toHaveBeenNthCalledWith(2, expect.stringContaining('main_player_override = ?'), [2, 0, 0, false, 1, 7])
    expect(execute).toHaveBeenNthCalledWith(4, expect.stringContaining('main_player_override = ?'), [2, 0, 0, true, 1, 7])
    await expect(updateTeamRoster(conn, team, remove, [], new Map())).rejects.toMatchObject({ statusCode: 409 })
    expect(execute).toHaveBeenCalledTimes(5)
  })
})
