import { beforeEach, describe, expect, it, vi } from 'vitest'
import { persistTournamentStatePutBody } from '../server/utils/persistTournamentStatePutBody'

// Мокаем только доступ к БД (vi.mock / vi.hoisted поднимаются выше импортов) — логика настоящая.
const { queryMock } = vi.hoisted(() => ({ queryMock: vi.fn() }))
vi.mock('../server/utils/db', () => ({ queryWithRetry: queryMock }))

/** Состояние в БД сразу после создания турнирного списка в ВК: команды есть, игроков ещё нет. */
function prevStateFreshVkTrList() {
  return {
    step: 0,
    tournamentName: '',
    tournamentDate: '',
    venueLabel: '',
    formatLabel: '',
    selectedIds: [],
    paidPlayerIds: [],
    vkTeamLabelByPlayerId: {},
    vkTeamSlots: ['Красные', 'Синие'],
    vkTeamLimits: {},
    vkListTournament: true,
    standingsSnapshot: null,
    matchStatus: 'upcoming',
  }
}

/** Тело PUT из мастера на шаге «Игроки», когда в список ВК ещё никто не записался. */
function putBodyFromWizard(extra: Record<string, unknown> = {}) {
  return {
    step: 0,
    tournamentName: '',
    tournamentDate: '',
    venueLabel: '',
    formatLabel: '',
    selectedIds: [],
    vkTeamLabelByPlayerId: {},
    vkTeamSlots: ['Красные', 'Синие'],
    vkTeamLimits: {},
    assignmentByPlayerId: {},
    confirmedTeamNames: [],
    teamColors: {},
    standingsSnapshot: null,
    matchStatus: 'upcoming',
    liveHomeTeam: '',
    liveAwayTeam: '',
    ...extra,
  } as Record<string, unknown>
}

let savedJson: Record<string, unknown> | null = null

/** Подменяем БД: SELECT отдаёт prev, INSERT запоминает то, что реально запишется. */
function mockDb(prev: Record<string, unknown> | null) {
  savedJson = null
  queryMock.mockReset()
  queryMock.mockImplementation(async (sql: string, params: unknown[]) => {
    if (String(sql).trim().toUpperCase().startsWith('SELECT')) {
      return prev ? [{ value: JSON.stringify(prev) }] : []
    }
    savedJson = JSON.parse(String(sql.startsWith('UPDATE') ? params[0] : params[1])) as Record<string, unknown>
    return { affectedRows: 1 }
  })
}

describe('persistTournamentStatePutBody — настройки списка ВК', () => {
  it('preserves server-managed reserves and refuses changes that would invalidate them', async () => {
    const reserve = { id: 'r', seats: 2, team: 'Красные', note: 'Гости' }
    const state = { ...prevStateFreshVkTrList(), vkReserves: [reserve] }
    mockDb(state)
    await persistTournamentStatePutBody(putBodyFromWizard({ vkReserves: [] }))
    expect(savedJson?.vkReserves).toEqual([reserve])
    for (const change of [
      { step: 1 }, { step: 2 }, { matchStatus: 'live' }, { matchStatus: 'finished' },
      { __fullReset: true }, { vkTeamSlots: ['Синие'], rosterRev: 1 },
    ]) {
      mockDb(state)
      await expect(persistTournamentStatePutBody(putBodyFromWizard(change))).rejects.toMatchObject({ statusCode: 409 })
      expect(savedJson).toBeNull()
    }
  })
  beforeEach(() => {
    mockDb(prevStateFreshVkTrList())
  })

  it('переименовывает команду вместе с составом, очередью, лимитом и резервом', async () => {
    const reserve = { id: 'r', seats: 1, team: 'Красные', note: 'Гости' }
    mockDb({
      ...prevStateFreshVkTrList(), rosterRev: 3, selectedIds: [3, 2, 1], paidPlayerIds: [3],
      vkTeamLabelByPlayerId: { 3: 'Красные', 2: 'Синие', 1: 'красные' },
      assignmentByPlayerId: { 3: 'Красные', 2: 'Синие' },
      confirmedTeamNames: ['Красные', 'Синие'], teamColors: { Красные: 0, Синие: 1 },
      vkTeamLimits: { красные: 2, синие: 5 }, vkReserves: [reserve],
    })
    await persistTournamentStatePutBody(putBodyFromWizard({
      rosterRev: 2, selectedIds: [3, 2], __renameVkTeamSlot: { from: 'Красные', to: '  ФК   Восток ' },
    }))
    expect(savedJson).toMatchObject({
      rosterRev: 4, selectedIds: [3, 2, 1], paidPlayerIds: [3],
      vkTeamSlots: ['ФК Восток', 'Синие'],
      vkTeamLabelByPlayerId: { 3: 'ФК Восток', 2: 'Синие', 1: 'ФК Восток' },
      assignmentByPlayerId: { 3: 'ФК Восток', 2: 'Синие' },
      confirmedTeamNames: ['ФК Восток', 'Синие'],
      vkReserves: [{ ...reserve, team: 'ФК Восток' }],
    })
    expect(savedJson?.teamColors).toEqual({ 'ФК Восток': 0, Синие: 1 })
    expect(savedJson?.vkTeamLimits).toEqual({ 'фк восток': 2, синие: 5 })
    expect(savedJson?.__renameVkTeamSlot).toBeUndefined()
  })

  it('разрешает смену регистра у пустой команды', async () => {
    await persistTournamentStatePutBody(putBodyFromWizard({
      __renameVkTeamSlot: { from: 'Синие', to: 'СИНИЕ' },
    }))
    expect(savedJson?.vkTeamSlots).toEqual(['Красные', 'СИНИЕ'])
  })

  it('при конкурентной записи из ВК повторяет переименование с учётом нового игрока', async () => {
    const initial = prevStateFreshVkTrList()
    const afterJoin = { ...initial, selectedIds: [9], vkTeamLabelByPlayerId: { 9: 'Красные' }, rosterRev: 1 }
    queryMock.mockResolvedValueOnce([{ value: JSON.stringify(initial) }])
      .mockResolvedValueOnce({ affectedRows: 0 })
      .mockResolvedValueOnce([{ value: JSON.stringify(afterJoin) }])
    await persistTournamentStatePutBody(putBodyFromWizard({
      __renameVkTeamSlot: { from: 'Красные', to: 'Восток' },
    }))
    expect(savedJson?.vkTeamLabelByPlayerId).toEqual({ 9: 'Восток' })
    expect(savedJson?.selectedIds).toEqual([9])
    expect(savedJson?.rosterRev).toBe(2)
  })

  it.each([
    ['Красные', '   ', 400], ['Красные', 'я'.repeat(41), 400],
    ['Красные', ' сИние ', 409], ['Удалённая', 'Новая', 409],
  ])('отклоняет переименование «%s» в «%s»', async (from, to, statusCode) => {
    const body = putBodyFromWizard({ __renameVkTeamSlot: { from, to } })
    await expect(persistTournamentStatePutBody(body)).rejects.toMatchObject({ statusCode })
    expect(savedJson).toBeNull()
  })

  it('сохраняет результаты текущего турнира под именем из справочника', async () => {
    await persistTournamentStatePutBody(putBodyFromWizard({
      __renameVkTeamSlot: { from: 'Красные', to: 'рфои', directoryName: 'РФОИ' },
      standingsSnapshot: {
        standingsRows: [{ teamName: 'Красные', wins: 1 }],
        playedMatchesList: [{ homeTeam: 'Красные', awayTeam: 'Синие', homeGoals: 2 }],
        currentAwayTeam: 'Красные', teamGamesCount: { Красные: 1 },
        matchHistory: { Красные: { Синие: 1 }, Синие: { Красные: 1 } },
      },
    }))
    expect(savedJson?.vkTeamSlots).toEqual(['рфои', 'Синие'])
    expect(savedJson?.standingsSnapshot).toMatchObject({
      standingsRows: [{ teamName: 'РФОИ', wins: 1 }],
      playedMatchesList: [{ homeTeam: 'РФОИ', awayTeam: 'Синие', homeGoals: 2 }],
      currentAwayTeam: 'РФОИ', teamGamesCount: { РФОИ: 1 },
      matchHistory: { РФОИ: { Синие: 1 }, Синие: { РФОИ: 1 } }, historyRev: 2,
    })
  })

  it('смена лимита команды при пустом составе не сбрасывает турнирный список ВК', async () => {
    await persistTournamentStatePutBody(putBodyFromWizard({ vkTeamLimits: { красные: 6 } }))

    expect(savedJson?.vkListTournament).toBe(true)
    expect(savedJson?.vkTeamSlots).toEqual(['Красные', 'Синие'])
    expect(savedJson?.vkTeamLimits).toEqual({ красные: 6 })
  })

  it('устаревшая вкладка без слотов не стирает команды из БД', async () => {
    await persistTournamentStatePutBody(putBodyFromWizard({ vkTeamSlots: [] }))

    expect(savedJson?.vkListTournament).toBe(true)
    expect(savedJson?.vkTeamSlots).toEqual(['Красные', 'Синие'])
  })

  it('запаздывающий PUT не перезаписывает настройки после переключения режима', async () => {
    mockDb({ ...prevStateFreshVkTrList(), vkListTournament: false, vkTeamSlots: [], vkListLimit: 20 })
    await persistTournamentStatePutBody(putBodyFromWizard({ vkListTournament: true, rosterRev: 5 }))
    expect(savedJson).toMatchObject({ vkListTournament: false, vkTeamSlots: [], vkListLimit: 20 })

    mockDb({ ...prevStateFreshVkTrList(), vkTeamSlots: ['Восток'], vkListLimit: 18 })
    await persistTournamentStatePutBody(putBodyFromWizard({
      vkListTournament: false, rosterRev: 5, vkListLimit: 10, __vkTeamSlotsAuthoritative: true,
    }))
    expect(savedJson).toMatchObject({ vkListTournament: true, vkTeamSlots: ['Восток'], vkListLimit: 18 })
  })

  it('явное удаление последней команды на сайте сохраняет пустой список слотов', async () => {
    await persistTournamentStatePutBody(
      // rosterRev выше сохранённой — вкладка сама правила состав списка, значит её слоты авторитетны.
      putBodyFromWizard({ vkTeamSlots: [], rosterRev: 1, __vkTeamSlotsAuthoritative: true }),
    )

    expect(savedJson?.vkTeamSlots).toEqual([])
    expect(savedJson?.vkListTournament).toBe(true)
    expect(savedJson?.__vkTeamSlotsAuthoritative).toBeUndefined()
  })

  it('полный сброс (__fullReset) чистит режим, слоты и лимиты', async () => {
    await persistTournamentStatePutBody(
      putBodyFromWizard({ vkTeamSlots: [], vkTeamLimits: {}, __fullReset: true }),
    )

    expect(savedJson?.vkListTournament).toBe(false)
    expect(savedJson?.vkTeamSlots).toEqual([])
    expect(savedJson?.vkTeamLimits).toEqual({})
    expect(savedJson?.__fullReset).toBeUndefined()
  })
})

describe('persistTournamentStatePutBody — состав турнира', () => {
  /** В БД: идёт турнир, админ только что добавил игрока 3 (версия ростера 4). */
  const prevWithThreePlayers = {
    step: 2,
    tournamentName: 'Пятничный',
    tournamentDate: '2026-09-11',
    venueLabel: '',
    formatLabel: '',
    rosterRev: 4,
    selectedIds: [1, 2, 3],
    paidPlayerIds: [3],
    assignmentByPlayerId: { 1: 'Красные', 2: 'Синие', 3: 'Красные' },
    vkTeamLabelByPlayerId: { 3: 'Красные' },
    vkTeamSlots: ['Красные', 'Синие'],
    vkListTournament: true,
    standingsSnapshot: null,
    matchStatus: 'live',
  } as Record<string, unknown>

  /** Тело PUT судьи: он отмечает статистику, состав у него ещё старый. */
  function judgeStatePut(overrides: Record<string, unknown> = {}) {
    return {
      step: 2,
      tournamentName: 'Пятничный',
      tournamentDate: '2026-09-11',
      venueLabel: '',
      formatLabel: '',
      rosterRev: 3,
      selectedIds: [1, 2],
      assignmentByPlayerId: { 1: 'Красные', 2: 'Синие' },
      vkTeamLabelByPlayerId: {},
      vkTeamSlots: ['Красные', 'Синие'],
      confirmedTeamNames: ['Красные', 'Синие'],
      teamColors: {},
      standingsSnapshot: null,
      matchStatus: 'live',
      liveHomeTeam: 'Красные',
      liveAwayTeam: 'Синие',
      ...overrides,
    } as Record<string, unknown>
  }

  it('отметка судьи не выкидывает игрока, которого админ добавил во время турнира', async () => {
    mockDb(prevWithThreePlayers)

    await persistTournamentStatePutBody(judgeStatePut())

    expect(savedJson?.selectedIds).toEqual([1, 2, 3])
    expect(savedJson?.paidPlayerIds).toEqual([3])
    expect(savedJson?.vkTeamLabelByPlayerId).toEqual({ '3': 'Красные' })
  })

  it('админ заявил новую версию ростера — его состав сохраняется', async () => {
    mockDb(prevWithThreePlayers)

    await persistTournamentStatePutBody(judgeStatePut({ rosterRev: 5, selectedIds: [1, 3] }))

    expect(savedJson?.selectedIds).toEqual([1, 3])
    expect(savedJson?.rosterRev).toBe(5)
  })
})

describe('persistTournamentStatePutBody — защита протокола', () => {
  const protocol = {
    playedMatchesList: [{ matchNumber: 1, homeTeam: 'Красные', awayTeam: 'Синие', homeGoals: 2, awayGoals: 0 }],
    historyRev: 3,
  }
  const completed = putBodyFromWizard({
    step: 2,
    tournamentDate: '2026-12-18',
    selectedIds: [1, 2],
    confirmedTeamNames: ['Красные', 'Синие'],
    standingsSnapshot: protocol,
    matchStatus: 'finished',
  })

  it.each([null, undefined, { playedMatchesList: [], historyRev: 4 }])(
    'оставляет сыгранные матчи и статус, если клиент прислал пустой протокол (%j)',
    async standingsSnapshot => {
      mockDb(completed)

      await persistTournamentStatePutBody({ ...completed, step: 0, standingsSnapshot, matchStatus: 'upcoming' })

      expect(savedJson).toMatchObject({ step: 2, standingsSnapshot: protocol, matchStatus: 'finished' })
    },
  )

  it.each(['wizard', 'server-reset'] as const)('блокирует сброс с матчами из %s', async source => {
    mockDb(completed)
    await expect(persistTournamentStatePutBody(putBodyFromWizard({ __fullReset: true }), source))
      .rejects.toMatchObject({ statusCode: 409, statusMessage: 'Tournament has played matches' })
    expect(savedJson).toBeNull()
  })

  it('запрещает автосохранению старой вкладки вернуть архивированный турнир', async () => {
    mockDb(putBodyFromWizard({ tournamentGeneration: 1 }))
    await expect(persistTournamentStatePutBody(completed))
      .rejects.toMatchObject({ statusCode: 409, statusMessage: 'Tournament state changed' })
    expect(savedJson).toBeNull()
    await persistTournamentStatePutBody(putBodyFromWizard({ tournamentGeneration: 1, tournamentName: 'Новый турнир' }))
    expect(savedJson).toMatchObject({ tournamentGeneration: 1, tournamentName: 'Новый турнир' })
  })

  it('перепроверяет турнир, если завершение произошло между чтением и записью автосохранения', async () => {
    queryMock.mockReset()
    queryMock
      .mockResolvedValueOnce([{ value: JSON.stringify(completed) }])
      .mockResolvedValueOnce({ affectedRows: 0 })
      .mockResolvedValueOnce([{ value: JSON.stringify(putBodyFromWizard({ tournamentGeneration: 1 })) }])

    await expect(persistTournamentStatePutBody({ ...completed, tournamentName: 'Из старой вкладки' }))
      .rejects.toMatchObject({ statusCode: 409, statusMessage: 'Tournament state changed' })
    expect(queryMock).toHaveBeenCalledTimes(3)
  })
})
