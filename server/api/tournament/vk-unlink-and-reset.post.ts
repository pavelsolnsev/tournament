import { createError } from 'h3'
import { ensureTablesExist } from '../../utils/initDb'
import { emptyTournamentState } from '../../../app/utils/emptyTournamentState'
import { persistTournamentStatePutBody } from '../../utils/persistTournamentStatePutBody'
import { clearVkStartListRequest } from '../../utils/vkStartListRequest'
import { setVkListCloseRequested } from '../../utils/vkListCloseRequest'

// POST /api/tournament/vk-unlink-and-reset — полный админ: запросить у бота закрытие списка в ВК (как e!), сбросить турнир на сайте.
// Привязку tournament_vk_link не трогаем здесь: бот должен увидеть closeVkListRequested + linked в roster-snapshot, закрыть список и вызвать unlink-event.
export default defineEventHandler(async (event) => {
  await ensureTablesExist()

  const session = getCookie(event, 'admin_session')
  if (session !== 'full') {
    throw createError({ statusCode: 403, statusMessage: 'Forbidden: full admin only' })
  }

  await persistTournamentStatePutBody({ ...emptyTournamentState(), __fullReset: true }, 'server-reset')
  await setVkListCloseRequested()
  await clearVkStartListRequest()

  return { ok: true }
})
