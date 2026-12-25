import type { OpenGame, OpenGameListing } from '../../app/utils/openGame'
import { readTournamentReserves, reserveSeats } from '../../app/utils/tournamentReserves'
import { parseSelectedIds, parseVkListLimit } from './tournamentPaidPlayers'
import type { VkStartListRequestStored } from './vkStartListRequest'
import { vkListTeamMode } from './switchVkListMode'

export function confirmedOpenGame(request: VkStartListRequestStored | null, peerId: number, now: number): OpenGame | null {
  if (!request || request.peerId !== peerId || !request.sum) return null
  const age = now - Date.parse(request.requestedAt)
  if (!Number.isFinite(age) || age < 0 || age > 120_000) return null
  const match = /^s (\d{2})\.(\d{2})\.(\d{4}) (\d{2}:\d{2}) (prof|kz|saturn)$/.exec(request.commandText)
  if (!match) return null
  const [, day, month, year, time, venue] = match
  if (venue !== 'prof' && venue !== 'kz' && venue !== 'saturn') return null
  const date = `${year}-${month}-${day}`
  const startsAt = `${date}T${time}:00+03:00`
  const start = Date.parse(startsAt)
  if (!Number.isFinite(start) || start <= now || new Date(start + 3 * 3600_000).toISOString().slice(0, 16) !== `${date}T${time}`) return null
  return { venue, startsAt, price: request.sum }
}

export function openGameListing(
  game: OpenGame | null | undefined,
  state: Record<string, unknown> | undefined,
  now: number,
): OpenGameListing | null {
  if (!game || !(Date.parse(game.startsAt) > now) || !state) return null
  if (Number(state.step ?? 0) !== 0 || state.matchStatus === 'live' || state.matchStatus === 'finished') return null
  if (vkListTeamMode(state) !== false) return null
  const limit = parseVkListLimit(state.vkListLimit) ?? parseVkListLimit(state.vkListDefaultLimit)
  const taken = new Set(parseSelectedIds(state.selectedIds)).size + reserveSeats(readTournamentReserves(state.vkReserves))
  return {
    venue: game.venue,
    startsAt: game.startsAt,
    price: game.price,
    available: limit ? Math.max(0, limit - taken) : null,
  }
}
