import type { RowDataPacket } from 'mysql2'
import type { PoolConnection } from 'mysql2/promise'
import { getPool, queryWithRetry } from './db'

const pendingRating = 'rating IS NOT NULL AND NOT (ROUND(rating, 1) <=> ROUND(rating_prev, 1))'

const playerListSql = `SELECT id, name, username, photo, goals, assists, saves, gamesPlayed,
  wins, draws, losses, rating, mvp, yellow_cards, is_injured AS injured, IF(rating IS NULL, 0, rating_trend) AS ratingTrend,
  (${pendingRating}) AS pendingRating FROM players ORDER BY name`

async function ensureRatingColumns(conn: PoolConnection) {
  const [columns] = await conn.query<RowDataPacket[]>(
    "SHOW COLUMNS FROM players WHERE Field IN ('rating_prev', 'rating_trend')",
  )
  const names = new Set(columns.map(column => column.Field))
  const additions = []
  if (!names.has('rating_prev')) additions.push('ADD COLUMN rating_prev DECIMAL(6,1) DEFAULT NULL')
  if (!names.has('rating_trend')) additions.push('ADD COLUMN rating_trend TINYINT NOT NULL DEFAULT 0')
  if (additions.length) await conn.query('ALTER TABLE players ' + additions.join(', '))
}

export async function syncPlayerRatingTrends(conn: PoolConnection) {
  const [pending] = await conn.query<RowDataPacket[]>(
    `SELECT rating_prev FROM players WHERE ${pendingRating} FOR UPDATE`,
  )
  if (!pending.length) return
  if (pending.some(row => row.rating_prev != null)) {
    await conn.query(`UPDATE players
      SET rating_trend = COALESCE(SIGN(ROUND(rating, 1) - ROUND(rating_prev, 1)), 0),
          rating_prev = COALESCE(ROUND(rating, 1), rating_prev)
      WHERE (${pendingRating}) OR rating_trend <> 0`)
  } else {
    await conn.query('UPDATE players SET rating_prev = ROUND(rating, 1), rating_trend = 0 WHERE rating_prev IS NULL AND rating IS NOT NULL')
  }
}

export async function withPlayerTransaction<T>(work: (conn: PoolConnection) => Promise<T>, trackRatings = true): Promise<T> {
  const conn = await getPool().getConnection()
  let locked = false
  let reusable = true
  try {
    if (trackRatings) {
      const [[lock]] = await conn.query<RowDataPacket[]>("SELECT GET_LOCK('rfoi_rating_trend', 5) AS acquired")
      if (Number(lock?.acquired) !== 1) throw new Error('Rating update lock unavailable')
      locked = true
      await ensureRatingColumns(conn)
    }
    await conn.beginTransaction()
    try {
      if (trackRatings) await syncPlayerRatingTrends(conn)
      const result = await work(conn)
      await conn.commit()
      return result
    } catch (error) {
      await conn.rollback()
      throw error
    }
  } finally {
    if (locked) {
      try {
        await conn.query("SELECT RELEASE_LOCK('rfoi_rating_trend')")
      } catch {
        reusable = false
      }
    }
    if (reusable) conn.release()
    else conn.destroy()
  }
}

export async function readPlayersWithRatingTrends() {
  let rows: RowDataPacket[] | undefined
  try {
    rows = await queryWithRetry<RowDataPacket[]>(playerListSql)
  } catch (error) {
    if ((error as { code?: string }).code !== 'ER_BAD_FIELD_ERROR') throw error
  }
  if (!rows || rows.some(row => row.pendingRating)) {
    rows = await withPlayerTransaction(async conn => {
      const [players] = await conn.query<RowDataPacket[]>(playerListSql)
      return players
    })
  }
  for (const row of rows) delete row.pendingRating
  return rows
}
