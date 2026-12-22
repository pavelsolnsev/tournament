import type { RowDataPacket } from 'mysql2'
import { unlink } from 'node:fs/promises'
import type { TeamFields } from '../../../app/utils/teamStatFields'
import { isTemporaryTeamName } from '../../../app/utils/teamDisplayName'
import { getPool } from '../../utils/db'
import { teamDirectoryEdits, teamEditorId, teamRecord, teamStatsColumns } from '../../utils/teamDirectory'
import { ensureMainPlayerOverrideColumn, lockRosterPlayers, readTeamRosterEdit, updateTeamRoster } from '../../utils/teamRoster'
import { checkTeamAvatar, prepareTeamAvatar, saveTeamAvatar, uploadedTeamAvatarDirectory } from '../../utils/teamAvatar'
import { readPlayerEditBody, storeAvatarPhoto } from '../../utils/uploadedPlayerPhoto'
import { ensureTablesExist } from '../../utils/initDb'
import { ensurePlayerInjuryColumn, savePlayerInjuries } from '../../utils/playerInjury'

export default defineEventHandler(async event => {
  const id = teamEditorId(event)
  const body = await readPlayerEditBody(event)
  if (!teamRecord(body)) throw createError({ statusCode: 400 })
  const roster = body.roster === undefined ? null : readTeamRosterEdit(body.roster, id)
  if (roster) await ensureMainPlayerOverrideColumn()
  const injuries = roster?.injuries ?? {}
  if (Object.keys(injuries).length) await ensurePlayerInjuryColumn()
  const avatar = body.avatar === undefined ? null : await prepareTeamAvatar(event, body.avatar)
  if (avatar) await ensureTablesExist()
  const destinationIds = new Set(Object.values(roster?.outgoing ?? {}))
  const conn = await getPool().getConnection()
  let uploadedPath: string | undefined
  let committing = false
  try {
    await conn.beginTransaction()
    const players = roster ? await lockRosterPlayers(conn, roster) : []
    const [teams] = await conn.query<Array<RowDataPacket & TeamFields & { id: number }>>(
      `SELECT id, name, ${teamStatsColumns} FROM teams WHERE id IN (?) ORDER BY id FOR UPDATE`, [[id, ...destinationIds]],
    )
    const team = teams.find(row => row.id === id)
    if (!team) throw createError({ statusCode: 404, data: { message: 'Команды уже нет в базе.' } })
    const destinations = new Map(teams
      .filter(row => destinationIds.has(row.id) && !isTemporaryTeamName(row.name))
      .map(row => [row.id, row]))
    if (destinations.size !== destinationIds.size) {
      throw createError({ statusCode: 409, data: { message: 'Команда назначения больше недоступна. Откройте карточку заново.' } })
    }
    const edits = teamDirectoryEdits(team, body.changes, body.original)
    if (!edits.length && !roster && !avatar) throw createError({ statusCode: 400 })
    if (avatar) await checkTeamAvatar(conn, id, avatar.original)
    const name = edits.find(edit => edit.key === 'name')?.value
    if (edits.length) {
      const assignments = edits.map(({ key }) => `\`${key}\` = ?`).join(', ')
      await conn.execute(`UPDATE teams SET ${assignments} WHERE id = ?`, [...edits.map(edit => edit.value), id])
    }
    if (roster) await updateTeamRoster(conn, { id, name: typeof name === 'string' ? name : team.name }, roster, players, destinations)
    await savePlayerInjuries(conn, injuries)
    if (typeof name === 'string') {
      await conn.execute('UPDATE team_players SET team_name = ? WHERE team_id = ?', [name, id])
    }
    if (avatar) {
      let value = avatar.value
      if (avatar.photo) {
        const stored = await storeAvatarPhoto(uploadedTeamAvatarDirectory(event), avatar.photo, typeof name === 'string' ? name : team.name)
        uploadedPath = stored.path
        value = stored.name
      }
      await saveTeamAvatar(conn, id, value)
    }
    committing = true
    await conn.commit()
    return { ok: true }
  } catch (error) {
    try {
      await conn.rollback()
    } finally {
      if (uploadedPath && !committing) await unlink(uploadedPath).catch(() => {})
    }
    const code = (error as { code?: string }).code
    if (code === 'ER_DUP_ENTRY') {
      throw createError({ statusCode: 409, data: { message: 'Название или состав уже изменились. Проверьте название и откройте карточку заново.' } })
    }
    if (code === 'ER_LOCK_DEADLOCK' || code === 'ER_LOCK_WAIT_TIMEOUT') {
      throw createError({ statusCode: 409, data: { message: 'Данные команды обновляются. Попробуйте сохранить ещё раз.' } })
    }
    throw error
  } finally {
    conn.release()
  }
})
