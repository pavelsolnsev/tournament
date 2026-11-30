import type { ResultSetHeader } from 'mysql2'
import { getPool } from '../../utils/db'
import { teamEditorId } from '../../utils/teamDirectory'
import { saveTeamAvatar } from '../../utils/teamAvatar'
import { ensureTablesExist } from '../../utils/initDb'

export default defineEventHandler(async event => {
  const id = teamEditorId(event)
  await ensureTablesExist()
  const conn = await getPool().getConnection()
  try {
    await conn.beginTransaction()
    const [result] = await conn.execute<ResultSetHeader>('DELETE FROM teams WHERE id = ?', [id])
    if (!result.affectedRows) throw createError({ statusCode: 404, data: { message: 'Команды уже нет в базе.' } })
    await saveTeamAvatar(conn, id, null)
    await conn.commit()
    return { ok: true }
  } catch (error) {
    await conn.rollback()
    throw error
  } finally {
    conn.release()
  }
})
