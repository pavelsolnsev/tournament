import { ensureTablesExist } from '../../utils/initDb'
import { readVkListLink } from '../../utils/readVkListLink'
import { switchVkListMode } from '../../utils/switchVkListMode'
import { parseVkTeamSlots, readTournamentStateRow } from '../../utils/tournamentPaidPlayers'
import { writeTournamentStateCas } from '../../utils/tournamentStateCas'
import { readVkListClosePending } from '../../utils/vkListCloseRequest'

export default defineEventHandler(async event => {
  if (getCookie(event, 'admin_session') !== 'full') throw createError({ statusCode: 403 })
  const body = await readBody<Record<string, unknown>>(event)
  if (typeof body?.gameEventId !== 'string' || !body.gameEventId.trim() || (body.mode !== 'teams' && body.mode !== 'flat')) {
    throw createError({ statusCode: 400 })
  }

  const teamMode = body.mode === 'teams'
  const slots = parseVkTeamSlots(body.teams)
  if (teamMode && (!Array.isArray(body.teams) || !slots.length || slots.length !== body.teams.length)) {
    throw createError({ statusCode: 400, data: { message: 'Введите от 1 до 9 разных названий команд.' } })
  }

  await ensureTablesExist()
  for (let attempt = 0; attempt < 8; attempt++) {
    const previous = await readTournamentStateRow()
    const [link, closing] = await Promise.all([readVkListLink(), readVkListClosePending()])
    if (!previous || link?.gameEventId !== body.gameEventId || closing) {
      throw createError({ statusCode: 409, data: { message: 'Список ВК изменился. Обновите статус списка.' } })
    }
    const state = switchVkListMode(previous.json, teamMode, slots)
    if (await writeTournamentStateCas(previous.raw, state)) return { ok: true }
  }
  throw createError({ statusCode: 409, data: { message: 'Список обновился одновременно. Повторите действие.' } })
})
