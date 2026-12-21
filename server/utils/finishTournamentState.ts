import { isDeepStrictEqual } from 'node:util'
import { createError } from 'h3'
import type { RowDataPacket } from 'mysql2'
import type { PoolConnection } from 'mysql2/promise'
import type { SavedStandingsSnapshot, SavedTournamentContext } from '../../app/composables/tournament-wizard/savedContextTypes'
import { emptyTournamentState } from '../../app/utils/emptyTournamentState'
import { readTournamentReserves } from '../../app/utils/tournamentReserves'
import { hasPlayedTournamentMatches, standingsHistoryRev } from './mergeStandingsHistoryForPersist'
import { verifyTournamentGeneration } from './tournamentGeneration'
import { throwUnresolvedReserves } from './tournamentReservePolicy'

type FinishState = Pick<SavedTournamentContext, 'tournamentDate' | 'assignmentByPlayerId' | 'tournamentGeneration'> & {
  snapshot: SavedStandingsSnapshot
}

export async function lockTournamentForFinish(conn: PoolConnection, input: FinishState) {
  const [[row]] = await conn.query<RowDataPacket[]>(
    'SELECT value FROM app_state WHERE key_name = ? FOR UPDATE',
    ['tournament'],
  )
  const state = row ? JSON.parse(row.value) as SavedTournamentContext : null
  const saved = state?.standingsSnapshot
  if (state) verifyTournamentGeneration(state, input.tournamentGeneration)
  if (!state || !saved || !hasPlayedTournamentMatches(saved)) {
    throw createError({
      statusCode: 409,
      statusMessage: 'No playable tournament to finish',
      data: { message: 'В базе нет сыгранных матчей для завершения. Обновите страницу и проверьте протокол.' },
    })
  }

  const sent = input.snapshot
  if (
    (state.tournamentDate && state.tournamentDate !== input.tournamentDate) ||
    standingsHistoryRev(saved) !== standingsHistoryRev(sent) ||
    !isDeepStrictEqual(state.assignmentByPlayerId, input.assignmentByPlayerId) ||
    !isDeepStrictEqual(saved.playedMatchesList, sent.playedMatchesList) ||
    !isDeepStrictEqual(saved.standingsRows, sent.standingsRows) ||
    !isDeepStrictEqual(saved.aggregatePlayerStats, sent.aggregatePlayerStats) ||
    !isDeepStrictEqual(saved.playerRatingDeltas, sent.playerRatingDeltas)
  ) {
    throw createError({
      statusCode: 409,
      statusMessage: 'Tournament results changed',
      data: { message: 'Результаты обновились. Обновите страницу, проверьте протокол и повторите завершение.' },
    })
  }
  if (readTournamentReserves(state.vkReserves).length) throwUnresolvedReserves()

  return {
    snapshot: { ...saved, tournamentRatingDeltas: sent.tournamentRatingDeltas },
    nextGeneration: (state.tournamentGeneration ?? 0) + 1,
  }
}

export async function resetArchivedTournament(conn: PoolConnection, tournamentGeneration: number) {
  const emptyState = emptyTournamentState(tournamentGeneration)
  await conn.execute('UPDATE app_state SET value = ? WHERE key_name = ?', [JSON.stringify(emptyState), 'tournament'])
}
