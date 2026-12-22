import { beforeEach, describe, expect, it, vi } from 'vitest'
import { computeTournamentRecords, type RecordTournament } from '../server/utils/tournamentRecords'
import { invalidateTournamentRecords, readPreviousTournamentRecords, readTournamentRecords } from '../server/utils/readTournamentRecords'
import { queryWithRetry } from '../server/utils/db'
import { emptyTournamentRecords, includeTournamentRecords, tournamentRecordEntry } from '../server/utils/tournamentPersonalHistory'
import { tournamentArchiveHighlights } from '../server/utils/tournamentArchiveHighlights'

vi.mock('../server/utils/db', () => ({ queryWithRetry: vi.fn() }))

const players = [{ id: 1, name: 'Иван', username: null }, { id: 2, name: 'Пётр', username: '@Петя' }]
function stats(goals: number, assists: number, saves: number) {
  return { goals, assists, saves, yellows: 0, reds: 0 }
}

function row(teamName: string, wins: number, goalsFor: number, goalsAgainst: number) {
  return { teamName, wins, goalsFor, goalsAgainst, goalDiff: goalsFor - goalsAgainst, draws: 1, losses: 2, played: wins + 3, place: 1, points: 3 * wins + 1 }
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

  it('из трёх игроков с восемью передачами выбирает лучшего по итоговому рейтингу даже при худшем месте команды', () => {
    const event = tournament('A', {
      aggregatePlayerStats: { 1: stats(4, 8, 1), 2: stats(4, 8, 1), 3: stats(4, 8, 1) },
      playerRatingDeltas: { 1: 6, 2: 0, 3: 0 },
      tournamentRatingDeltas: { 1: -1, 2: 2.1, 3: 1 },
      standingsRows: [row('Север', 5, 15, 4), { ...row('Юг', 3, 12, 8), place: 2 }],
    })
    event.players = [
      { ...players[0]!, rating: 142 },
      { ...players[1]!, rating: 140 },
      { id: 3, name: 'Олег', username: null, rating: 141 },
    ]
    event.assignmentByPlayerId = { 1: 'Север', 2: 'Юг', 3: 'Север' }
    const records = computeTournamentRecords([event])
    expect(records.assists).toMatchObject([{ playerId: 2, assists: 8 }])
    expect(records.goals).toMatchObject([{ playerId: 2 }])
    expect(records.saves).toMatchObject([{ playerId: 2 }])
    expect(records.goalContributions).toMatchObject([{ playerId: 2 }])
  })

  it('при равенстве рейтингов сравнивает место, очки, разницу и забитые команды до личных действий', () => {
    const makeEvent = (id: string, team: ReturnType<typeof row>, goals = 0) => ({
      ...tournament(id, { standingsRows: [team], aggregatePlayerStats: { 1: stats(goals, 8, 0) } }),
      assignmentByPlayerId: { 1: ' ЮГ ' },
    })
    const events = [
      makeEvent('second', { ...row('Юг', 8, 21, 2), place: 2 }, 5),
      makeEvent('points', row('Юг', 5, 20, 3), 4),
      makeEvent('diff', row('Юг', 6, 19, 9), 3),
      makeEvent('scored', row('Юг', 6, 15, 4), 2),
      makeEvent('winner', row('Юг', 6, 16, 5), 1),
      makeEvent('actions', row('Юг', 6, 16, 5)),
    ]
    for (const order of [events, [...events].reverse()]) {
      expect(computeTournamentRecords(order).assists).toMatchObject([{ tournamentId: 'winner' }])
    }
  })

  it('при полном равенстве оставляет разных игроков и показывает повторный рекорд одного игрока один раз', () => {
    const snapshot = { aggregatePlayerStats: { 1: stats(1, 8, 3), 2: stats(1, 8, 3) } }
    const records = computeTournamentRecords([tournament('new', snapshot), tournament('old', snapshot)])
    expect(records.assists).toMatchObject([{ playerId: 1, tournamentId: 'new' }, { playerId: 2, tournamentId: 'new' }])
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

describe('Отметки на карточках архива', () => {
  it('выделяет турнир с новым максимумом, даже если его превзошли позже', () => {
    const previous = emptyTournamentRecords()
    const event = (id: string, goals: number) => tournamentRecordEntry(tournament(id, {
      aggregatePlayerStats: { 1: stats(goals, 3, 2), 2: stats(0, 0, 8) },
    }))
    const baseline = event('old', 5)
    expect(tournamentArchiveHighlights(baseline, previous, [])).toEqual([])
    includeTournamentRecords(previous, baseline)
    const current = { ...event('current', 6), mvpId: 2 }
    expect(tournamentArchiveHighlights(current, previous, [])).toEqual([
      { kind: 'record', label: '2 новых рекорда', detail: 'Голы 5 → 6' },
    ])
    includeTournamentRecords(previous, current)
    expect(tournamentArchiveHighlights({ ...current, mvpId: undefined }, previous, [])).toEqual([])
    expect(tournamentArchiveHighlights({ ...event('future', 7), mvpId: 2 }, previous, [])).toEqual([
      { kind: 'record', label: '3 новых рекорда', detail: 'Голы 6 → 7' },
    ])
  })

  it('отмечает равенство очков первых двух сыгравших команд', () => {
    const previous = emptyTournamentRecords()
    const standings = [row('Юг', 3, 8, 1), { ...row('Север', 3, 7, 2), place: 2 }]
    const event = tournamentRecordEntry(tournament('equal', { standingsRows: standings }))
    expect(tournamentArchiveHighlights(event, previous, standings)).toEqual([{
      kind: 'title-tiebreak', label: 'Титул по дополнительным показателям', detail: 'У лидеров по 10 очков',
    }])
    const runnerUp = standings[1]!
    expect(tournamentArchiveHighlights(event, previous, [standings[0]!, { ...runnerUp, played: 0 }])).toEqual([])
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

  it('учитывает составы и оба формата изменения рейтинга из архива', async () => {
    vi.mocked(queryWithRetry).mockResolvedValueOnce([{
      id: 'A', tournament_date: '2026-01-01',
      players: [{ ...players[0]!, rating: 120 }, { ...players[1]!, rating: 119 }],
      teams: JSON.stringify({ 1: 'Юг', 2: 'Север' }),
      stats: { 1: stats(0, 8, 0), 2: stats(0, 8, 0) },
      tournament_deltas: JSON.stringify({ 1: 1 }), match_deltas: { 1: 3, 2: 2 },
      standings: [row('Север', 4, 8, 5), { ...row('Юг', 3, 8, 5), place: 2 }],
    }])
    expect((await readTournamentRecords()).assists).toMatchObject([{ playerId: 2 }])
  })

  it('берёт общие максимумы и количество MVP из более ранних турниров, включая сыгранные в тот же день', async () => {
    const archived = (id: string, date: string, standings: ReturnType<typeof row>[], goals: number, playerId: number) => ({
      id, tournament_date: date, standings, stats: { [playerId]: stats(goals, 3, 2) },
      players: players.filter(player => player.id === playerId),
    })
    vi.mocked(queryWithRetry).mockResolvedValueOnce([
      archived('future', '2026-02-01', [row('Юг', 9, 38, 0)], 9, 1),
      archived('current', '2026-01-30', [row('Юг', 7, 30, 1)], 6, 2),
      archived('earlier', '2026-01-30', [row('Запад', 7, 12, 1)], 5, 1),
      archived('older', '2026-01-01', [row('Синие', 3, 15, 12)], 4, 1),
    ])
    expect(await readPreviousTournamentRecords({ archiveId: 'current' })).toEqual({
      players: { goals: 5, assists: 3, saves: 2, goalContributions: 8 },
      teams: { wins: 7, points: 22, goalsFor: 15, goalDiff: 11 },
      mvp: { best: 2, counts: { 1: 2 } },
    })
    expect(await readPreviousTournamentRecords({ date: '2026-01-01' })).toEqual({
      players: { goals: 4, assists: 3, saves: 2, goalContributions: 7 },
      teams: { wins: 3, points: 10, goalsFor: 15, goalDiff: 3 },
      mvp: { best: 1, counts: { 1: 1 } },
    })
    expect(await readPreviousTournamentRecords({ archiveId: 'older' })).toEqual({
      players: {}, teams: {}, mvp: { best: 0, counts: {} },
    })
    expect(queryWithRetry).toHaveBeenCalledTimes(1)
  })

  it('не кэширует ошибку соединения', async () => {
    vi.mocked(queryWithRetry).mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce([])
    await expect(readTournamentRecords()).rejects.toThrow('offline')
    expect((await readTournamentRecords()).teams).toEqual([])
  })
})
