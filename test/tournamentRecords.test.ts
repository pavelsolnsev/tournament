import { beforeEach, describe, expect, it, vi } from 'vitest'
import { computeTournamentRecords, type RecordTournament } from '../server/utils/tournamentRecords'
import { invalidateTournamentRecords, readTournamentRecords } from '../server/utils/readTournamentRecords'
import { queryWithRetry } from '../server/utils/db'

vi.mock('../server/utils/db', () => ({ queryWithRetry: vi.fn() }))

const players = [{ id: 1, name: 'Иван', username: null }, { id: 2, name: 'Пётр', username: '@Петя' }]
function stats(goals: number, assists: number, saves: number) {
  return { goals, assists, saves, yellows: 0, reds: 0 }
}

function row(teamName: string, wins: number, goalsFor: number, goalsAgainst: number) {
  return { teamName, wins, goalsFor, goalsAgainst, goalDiff: 0, draws: 1, losses: 2, played: wins + 3, place: 1, points: 3 * wins + 1 }
}

function tournament(id: string, snapshot: RecordTournament['snapshot']): RecordTournament {
  return { id, date: '2026-01-01', teamColors: { Восток: 3 }, players, snapshot }
}

describe('Рекорды за один турнир', () => {
  it('выбирает независимые максимумы и складывает голы и передачи только внутри одного турнира', () => {
    const records = computeTournamentRecords([
      tournament('A', { aggregatePlayerStats: { 1: stats(10, 0, 8), 2: stats(6, 6, 0) } }),
      tournament('B', { aggregatePlayerStats: { 1: stats(1, 9, 8), 2: stats(5, 1, 12) } }),
    ])
    expect(records.goals).toMatchObject([{ playerId: 1, goals: 10, tournamentId: 'A' }])
    expect(records.assists).toMatchObject([{ playerId: 1, assists: 9, tournamentId: 'B' }])
    expect(records.saves).toMatchObject([{ playerId: 2, saves: 12, tournamentId: 'B' }])
    expect(records.goalContributions).toMatchObject([{ playerId: 2, name: 'Петя', goalContributions: 12, tournamentId: 'A' }])
  })

  it('сначала сравнивает победы, затем забитые минус пропущенные, оставляя все полные совпадения', () => {
    const records = computeTournamentRecords([
      tournament('A', { standingsRows: [row('Запад', 8, 30, 20), row('Север', 7, 60, 0)] }),
      tournament('B', { standingsRows: [row('Восток', 8, 19, 6)] }),
      tournament('C', { standingsRows: [row('Юг', 8, 15, 2), row('Запад', 6, 30, 4)] }),
    ])
    expect(records.teams).toMatchObject([
      { teamName: 'Восток', tournamentId: 'B', wins: 8, goalDiff: 13, color: 3, played: 11 },
      { teamName: 'Юг', tournamentId: 'C', wins: 8, goalDiff: 13 },
    ])
  })

  it('учитывает равные рекорды, пропускает удалённых из состава игроков и пустые категории', () => {
    const records = computeTournamentRecords([
      tournament('A', { aggregatePlayerStats: { 1: stats(1, 0, 0), 2: stats(1, 0, 0), 3: stats(99, 0, 0) } }),
      tournament('B', { standingsRows: [row('Юг', 0, 0, 0)] }),
    ])
    expect(records.goals.map(record => record.playerId)).toEqual([1, 2])
    expect(records.assists).toEqual([])
    expect(records.saves).toEqual([])
    expect(records.teams).toEqual([])
  })

  it('восстанавливает итоги из матчей, если в архиве нет сводных данных', () => {
    const match = {
      matchNumber: 1, homeTeam: 'Юг', awayTeam: 'Север', homeGoals: 2, awayGoals: 1,
      homeStats: { 1: stats(2, 0, 0) }, awayStats: { 2: stats(1, 0, 3) },
      homePlayers: [], awayPlayers: [],
    }
    const records = computeTournamentRecords([tournament('A', { playedMatchesList: [match, { ...match, matchNumber: 2 }] })])
    expect(records.goals).toMatchObject([{ goals: 4 }])
    expect(records.saves).toMatchObject([{ saves: 6 }])
    expect(records.teams).toMatchObject([{ teamName: 'Юг', wins: 2, goalDiff: 2, goalsFor: 4, goalsAgainst: 2 }])
  })
})

describe('Чтение рекордов из архива', () => {
  beforeEach(() => {
    invalidateTournamentRecords()
    vi.mocked(queryWithRetry).mockReset()
  })

  it('объединяет одновременные запросы и пересчитывает рекорды после изменения архива', async () => {
    vi.mocked(queryWithRetry).mockResolvedValueOnce([{
      id: 'old', tournament_date: '2025-08-01', players: JSON.stringify(players),
      stats: Buffer.from(JSON.stringify({ 1: stats(8, 1, 0) })), standings: [row('Юг', 5, 12, 3)],
    }]).mockResolvedValueOnce([])
    const [first, second] = await Promise.all([readTournamentRecords(), readTournamentRecords()])
    expect(first.goals).toMatchObject([{ goals: 8, date: '2025-08-01' }])
    expect(first.teams).toMatchObject([{ goalDiff: 9 }])
    expect(first).toEqual(second)
    expect(queryWithRetry).toHaveBeenCalledTimes(1)
    invalidateTournamentRecords()
    expect((await readTournamentRecords()).goals).toEqual([])
  })

  it('не кэширует ошибку соединения', async () => {
    vi.mocked(queryWithRetry).mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce([])
    await expect(readTournamentRecords()).rejects.toThrow('offline')
    expect((await readTournamentRecords()).teams).toEqual([])
  })
})
