import { createError, isError } from 'h3'
import { syncPlayerRatingTrends, withPlayerTransaction } from '../../utils/playerRatingTrends'
import { lockTournamentForFinish, resetArchivedTournament } from '../../utils/finishTournamentState'
import { hasPlayedTournamentMatches } from '../../utils/mergeStandingsHistoryForPersist'
import { setVkListCloseRequested } from '../../utils/vkListCloseRequest'
import { savePlayersToDb } from './save-players'
import { saveTeamsToDb } from './save-teams'
import { saveTournamentArchive } from '../../utils/saveTournamentArchive'
import { invalidateTeamPlayerMatches } from '../../utils/teamPlayerMatches'
import { invalidateTournamentRecords } from '../../utils/readTournamentRecords'
import type { PlayerTournamentData } from './save-players'
import type { TeamTournamentData } from './save-teams'
import type { SavedStandingsSnapshot } from '../../../app/composables/useTournamentWizard'
import type { Player } from '../../../app/types/tournament'

type FinishTournamentBody = {
  tournamentGeneration?: number
  players: PlayerTournamentData[]
  teams: TeamTournamentData[]
  // Данные для архива — название, дата, место, формат и снапшот турнира.
  tournamentName: string
  tournamentDate: string
  venueLabel: string
  formatLabel: string
  snapshot: SavedStandingsSnapshot
  allPlayers: Player[]
  assignmentByPlayerId: Record<number, string>
  teamColors: Record<string, number>
}

// Завершение турнира: сохраняем игроков и команды в одной транзакции.
// Если что-то упадёт — откатываем всё целиком (данные не запишутся частично).
// Только администратор может завершить турнир.
export default defineEventHandler(async (event) => {
  const session = getCookie(event, 'admin_session')
  // Simple10: Завершить турнир может только полный админ (full).
  if (session !== 'full') {
    throw createError({ statusCode: 403, statusMessage: 'Forbidden: full admin only' })
  }

  const body = await readBody<FinishTournamentBody>(event)

  // Проверяем входные данные перед тем как открывать транзакцию.
  if (!Array.isArray(body?.players) || !Array.isArray(body?.teams)) {
    throw createError({ statusCode: 400, statusMessage: 'players and teams arrays are required' })
  }

  if (body.players.length === 0) {
    throw createError({ statusCode: 400, statusMessage: 'No players to save — tournament has no participants' })
  }
  if (!hasPlayedTournamentMatches(body.snapshot)) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Match protocol is required',
      data: { message: 'Для завершения турнира нужен протокол со сыгранными матчами.' },
    })
  }

  try {
    const result = await withPlayerTransaction(async conn => {
      const { snapshot, nextGeneration } = await lockTournamentForFinish(conn, body)
      await savePlayersToDb(body.players, conn)
      await syncPlayerRatingTrends(conn)
      const savedTeams = await saveTeamsToDb(body.teams, conn)
      const archiveId = await saveTournamentArchive({
        tournamentName: body.tournamentName,
        tournamentDate: body.tournamentDate,
        venueLabel: body.venueLabel ?? '',
        formatLabel: body.formatLabel ?? '',
        snapshot,
        players: body.allPlayers,
        assignmentByPlayerId: body.assignmentByPlayerId,
        teamColors: body.teamColors,
      }, conn)
      await resetArchivedTournament(conn, nextGeneration)
      return { ok: true, savedPlayers: body.players.length, savedTeams, archiveId }
    })
    invalidateTeamPlayerMatches()
    invalidateTournamentRecords()

    // Просим бота закрыть список в ВК (как e!), если был открыт.
    await setVkListCloseRequested().catch((e) => console.error('[tournament/finish] vk list close flag:', e))

    return result
  } catch (err) {
    if (isError(err) && err.statusCode === 409) throw err
    console.error('tournament/finish error:', err)
    throw createError({ statusCode: 500, statusMessage: 'Failed to save tournament data' })
  }
})
