import type { H3Event } from 'h3'
import { createError, getCookie, getRouterParam } from 'h3'
import { teamEditableStats, type TeamFields } from '../../app/utils/teamStatFields'
import { normalizeTeamName } from '../../app/utils/teamNames'
import { isTemporaryTeamName } from '../../app/utils/teamDisplayName'

export const teamStatsColumns = teamEditableStats.map(({ key }) => `COALESCE(${key}, 0) AS ${key}`).join(', ')
export const teamAvatarPrefix = 'team-avatar:'

export function teamEditorId(event: H3Event) {
  if (getCookie(event, 'admin_session') !== 'full') throw createError({ statusCode: 403 })
  const id = Number(getRouterParam(event, 'id'))
  if (!Number.isSafeInteger(id) || id <= 0) throw createError({ statusCode: 400 })
  return id
}

export function directoryTeamName(value: unknown) {
  const name = normalizeTeamName(typeof value === 'string' ? value : '')
  if (name.length < 2 || name.length > 100) {
    throw createError({ statusCode: 400, data: { message: 'Введите название команды длиной от 2 до 100 символов.' } })
  }
  return name
}

export function teamRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export function isTeamCount(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= 2147483647
}

export function teamDirectoryEdits(current: TeamFields, changes: unknown, original: unknown) {
  const fields = [{ key: 'name', title: 'Название' }, ...teamEditableStats] as const
  if (!teamRecord(changes) || !teamRecord(original) || Object.keys(changes).some(key => !fields.some(field => field.key === key))) {
    throw createError({ statusCode: 400 })
  }
  const edits: { key: keyof TeamFields; value: string | number }[] = []
  for (const { key, title } of fields) {
    if (!Object.hasOwn(changes, key)) continue
    if (current[key] !== original[key]) {
      throw createError({ statusCode: 409, data: { message: `Поле «${title}» уже изменилось. Откройте карточку заново.` } })
    }
    const value = changes[key]
    if (key === 'name') {
      const name = directoryTeamName(value)
      if (isTemporaryTeamName(name)) {
        throw createError({ statusCode: 400, data: { message: 'Укажите собственное название команды.' } })
      }
      edits.push({ key, value: name })
    } else {
      if (!isTeamCount(value)) {
        throw createError({ statusCode: 400, data: { message: `«${title}»: введите целое неотрицательное число.` } })
      }
      edits.push({ key, value })
    }
  }
  return edits
}
