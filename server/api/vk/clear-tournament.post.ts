import { ensureTablesExist } from '../../utils/initDb'
import { emptyTournamentState } from '../../../app/utils/emptyTournamentState'
import { persistTournamentStatePutBody } from '../../utils/persistTournamentStatePutBody'
import { requireVkBotToken } from '../../utils/vkBotAuth'

// POST /api/vk/clear-tournament — полный сброс состояния турнира в БД (как «Очистить данные» в мастере). Вызывается ботом при e!.

export default defineEventHandler(async (event) => {
  await ensureTablesExist()
  requireVkBotToken(event)

  await persistTournamentStatePutBody({ ...emptyTournamentState(), __fullReset: true }, 'server-reset')
  return { ok: true }
})
