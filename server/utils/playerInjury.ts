import type { ResultSetHeader, RowDataPacket } from 'mysql2'
import type { PoolConnection } from 'mysql2/promise'
import { createError } from 'h3'
import type { PlayerInjuryEdit } from '../../app/types/teamRoster'
import { queryWithRetry } from './db'

let columnReady: Promise<void> | undefined

async function addPlayerInjuryColumn() {
  const columns = await queryWithRetry<RowDataPacket[]>("SHOW COLUMNS FROM players WHERE Field = 'is_injured'")
  if (columns.length) return
  try {
    await queryWithRetry('ALTER TABLE players ADD COLUMN is_injured TINYINT NOT NULL DEFAULT 0')
  } catch (error) {
    if ((error as { code?: string }).code !== 'ER_DUP_FIELDNAME') throw error
  }
}

export function ensurePlayerInjuryColumn(): Promise<void> {
  return columnReady ??= addPlayerInjuryColumn().catch(error => {
    columnReady = undefined
    throw error
  })
}

export async function savePlayerInjuries(conn: PoolConnection, injuries: Record<number, PlayerInjuryEdit>) {
  for (const [id, { original, value }] of Object.entries(injuries)) {
    const [result] = await conn.execute<ResultSetHeader>(
      'UPDATE players SET is_injured = ? WHERE id = ? AND is_injured = ?',
      [Number(value), Number(id), Number(original)],
    )
    if (result.affectedRows !== 1) {
      throw createError({ statusCode: 409, data: { message: 'Отметка о травме уже изменилась или игрок удалён. Откройте карточку заново.' } })
    }
  }
}
