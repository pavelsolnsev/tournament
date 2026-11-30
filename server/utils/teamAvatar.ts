import { access } from 'node:fs/promises'
import { resolve } from 'node:path'
import type { H3Event } from 'h3'
import type { RowDataPacket } from 'mysql2'
import type { PoolConnection } from 'mysql2/promise'
import { createError } from 'h3'
import { uploadedPlayerPhotoPattern } from '../../app/utils/playerPhotoUrl'
import { isTeamAvatarName } from '../../app/utils/teamAvatarUrl'
import { teamAvatarPrefix, teamRecord } from './teamDirectory'
import { preparePlayerPhoto } from './uploadedPlayerPhoto'

export function uploadedTeamAvatarDirectory(event: H3Event) {
  return resolve(useRuntimeConfig(event).teamPhotosDir || '.data/team-photos')
}

export async function prepareTeamAvatar(event: H3Event, input: unknown) {
  if (!teamRecord(input) || (input.original !== null && !isTeamAvatarName(input.original)) ||
    (input.value !== null && !isTeamAvatarName(input.value))) {
    throw createError({ statusCode: 400, data: { message: 'Выберите изображение из папки аватарок команды.' } })
  }
  const { original, value, upload } = input
  const photo = upload === undefined ? null : await preparePlayerPhoto(upload)
  if (!photo && value !== null && value !== original) {
    const candidates = uploadedPlayerPhotoPattern.test(value)
      ? [resolve(uploadedTeamAvatarDirectory(event), value)]
      : [resolve('public/team-photos', value), resolve('.output/public/team-photos', value)]
    const exists = await Promise.any(candidates.map(path => access(path))).then(() => true, () => false)
    if (!exists) throw createError({ statusCode: 400, data: { message: 'Файл аватарки не найден.' } })
  }
  return { original, value, photo }
}

export async function checkTeamAvatar(conn: PoolConnection, id: number, original: string | null) {
  const [[setting]] = await conn.execute<Array<RowDataPacket & { value: string }>>(
    'SELECT value FROM app_settings WHERE key_name = ? FOR UPDATE', [teamAvatarPrefix + id],
  )
  if ((setting?.value ?? null) !== original) {
    throw createError({ statusCode: 409, data: { message: 'Аватарка команды уже изменилась. Откройте карточку заново.' } })
  }
}

export async function saveTeamAvatar(conn: PoolConnection, id: number, avatar: string | null) {
  const key = teamAvatarPrefix + id
  if (avatar === null) {
    await conn.execute('DELETE FROM app_settings WHERE key_name = ?', [key])
  } else {
    await conn.execute(
      'INSERT INTO app_settings (key_name, value) VALUES (?, ?) ON DUPLICATE KEY UPDATE value = ?',
      [key, avatar, avatar],
    )
  }
}
