import type { PoolConnection } from 'mysql2/promise'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ensurePlayerInjuryColumn, savePlayerInjuries } from '../server/utils/playerInjury'
import { lockRosterPlayers, readTeamRosterEdit } from '../server/utils/teamRoster'

const queryWithRetry = vi.hoisted(() => vi.fn())
vi.mock('../server/utils/db', () => ({ queryWithRetry }))
afterEach(() => vi.resetAllMocks())

const member = { id: 1, tournaments: 8, captain: true, mainPlayer: true }
const edit = { original: [member], members: [member], transfers: {} }
const injury = { original: false, value: true }

describe('отметка о травме в составе команды', () => {
  it('добавляет колонку для старой базы один раз при параллельных запросах', async () => {
    queryWithRetry.mockResolvedValueOnce([]).mockRejectedValueOnce({ code: 'ER_DUP_FIELDNAME' })

    await Promise.all([ensurePlayerInjuryColumn(), ensurePlayerInjuryColumn()])
    await ensurePlayerInjuryColumn()

    expect(queryWithRetry).toHaveBeenCalledTimes(2)
    expect(queryWithRetry).toHaveBeenLastCalledWith(expect.stringContaining('is_injured TINYINT NOT NULL DEFAULT 0'))
  })

  it('принимает изменение отметки для участника и для игрока при переводе', () => {
    expect(readTeamRosterEdit(edit, 1).injuries).toEqual({})
    expect(readTeamRosterEdit({ ...edit, injuries: { 1: injury } }, 1).injuries).toEqual({ 1: injury })
    expect(readTeamRosterEdit({ ...edit, members: [], outgoing: { 1: 2 }, injuries: { 1: injury } }, 1).injuries).toEqual({ 1: injury })
    expect(() => readTeamRosterEdit({ ...edit, injuries: { 2: injury } }, 1)).toThrow()
    expect(() => readTeamRosterEdit({ ...edit, injuries: { 1: { ...injury, value: 'true' } } }, 1)).toThrow()
  })

  it('блокирует профиль при редактировании травмы без вставки игрока в состав', async () => {
    const query = vi.fn().mockResolvedValue([[{ id: 1, name: 'Игрок', username: null }]])
    const conn = { query } as unknown as PoolConnection

    expect(await lockRosterPlayers(conn, readTeamRosterEdit({ ...edit, injuries: { 1: injury } }, 1))).toEqual([])
    expect(query).toHaveBeenCalledWith(expect.stringContaining('FOR UPDATE'), [[1]])
  })

  it('сохраняет и снимает отметку на профиле, проверяя предыдущее значение', async () => {
    const execute = vi.fn().mockResolvedValueOnce([{ affectedRows: 1 }]).mockResolvedValueOnce([{ affectedRows: 1 }])
      .mockResolvedValueOnce([{ affectedRows: 0 }])
    const conn = { execute } as unknown as PoolConnection

    await savePlayerInjuries(conn, { 1: injury })
    await savePlayerInjuries(conn, { 1: { original: true, value: false } })
    expect(execute).toHaveBeenNthCalledWith(1, expect.stringContaining('WHERE id = ? AND is_injured = ?'), [1, 1, 0])
    expect(execute).toHaveBeenNthCalledWith(2, expect.stringContaining('UPDATE players'), [0, 1, 1])
    await expect(savePlayerInjuries(conn, { 1: injury })).rejects.toMatchObject({ statusCode: 409 })
  })
})
