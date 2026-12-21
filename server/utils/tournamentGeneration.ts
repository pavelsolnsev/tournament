import { createError } from 'h3'

export function verifyTournamentGeneration(current: Record<string, unknown>, requestGeneration: unknown) {
  if ((current.tournamentGeneration ?? 0) !== (requestGeneration ?? 0)) {
    throw createError({
      statusCode: 409,
      statusMessage: 'Tournament state changed',
      data: { message: 'Турнир уже изменился. Обновите страницу и проверьте текущие данные.' },
    })
  }
}
