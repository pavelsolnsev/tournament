import { queryWithRetry } from '../../utils/db'
import { ensureTablesExist } from '../../utils/initDb'
import { readPreviousTournamentRecords } from '../../utils/readTournamentRecords'
import type { SavedTournamentContext } from '../../../app/composables/tournament-wizard/savedContextTypes'

// API: GET /api/tournament/state — возвращает текущее состояние турнира из базы данных.
export default defineEventHandler(async (event) => {
  setResponseHeader(event, 'Cache-Control', 'private, no-store')
  await ensureTablesExist()

  // Читаем сохранённое состояние турнира из базы (с retry при обрыве соединения).
  const rows = await queryWithRetry<Array<{ value: string }>>(
    'SELECT value FROM app_state WHERE key_name = ?',
    ['tournament'],
  )

  // Если состояние ещё не сохранялось — возвращаем null.
  if (rows.length === 0) return { state: null }

  try {
    // Парсим JSON-строку обратно в объект.
    const rawValue = rows[0]?.value
    if (!rawValue) return { state: null }
    const state = JSON.parse(rawValue) as SavedTournamentContext | null
    if (getCookie(event, 'admin_session') !== 'full') delete state?.vkReserves
    if (state?.matchStatus === 'finished' && state.standingsSnapshot?.playedMatchesList?.length) {
      state.previousRecords = await readPreviousTournamentRecords({
        date: String(state.tournamentDate || new Date().toISOString()).slice(0, 10),
      })
    }
    return { state }
  } catch {
    return { state: null }
  }
})
