import { normalizeTeamName } from './teamNames'

export type TournamentReserve = { id: string; seats: number; team: string; note: string; showNameInVk?: boolean }
export type ReservePlayerRow = { key: string; reserveId: string; seats: number; team: string; label: string; privateName: boolean }
export const resolveReservesMessage = 'Заполните или снимите резервные места в списке «В игре».'
export type ReserveAction =
  | { action: 'add'; seats: number; team: string; note: string; showNameInVk: boolean }
  | { action: 'publishName'; id: string; expectedSeats: number; name: string }
  | { action: 'release'; id: string; expectedSeats: number }
  | { action: 'claim'; id: string; expectedSeats: number; playerId: number }

export function reserveTeamKey(team: string) {
  return normalizeTeamName(team).toLowerCase()
}

export function reserveSeats(reserves: readonly TournamentReserve[], team = '') {
  const key = reserveTeamKey(team)
  return reserves.reduce((sum, item) => sum + (reserveTeamKey(item.team) === key ? item.seats : 0), 0)
}

export function vkReserveRows(reserves: readonly TournamentReserve[]) {
  return reserves.map(({ seats, team, note, showNameInVk }) => ({
    seats, team, name: showNameInVk === true ? note.trim() : '',
  }))
}

export function reservePlayerRows(reserves: readonly TournamentReserve[]): ReservePlayerRow[] {
  const rows: ReservePlayerRow[] = []
  for (const reserve of reserves) {
    const name = reserve.note.trim()
    for (let index = 0; index < reserve.seats; index++) {
      rows.push({
        key: `${reserve.id}:${index}`,
        reserveId: reserve.id,
        seats: reserve.seats,
        team: reserve.team,
        label: name || `Резервный игрок ${rows.length + 1}`,
        privateName: !!name && reserve.showNameInVk !== true,
      })
    }
  }
  return rows
}

export function filterReservePlayerRows(rows: ReservePlayerRow[], search: string) {
  const term = search.trim().toLowerCase()
  return rows.filter(reserve => [reserve.label, reserve.team].some(text => text.toLowerCase().includes(term)))
}

export function readTournamentReserves(value: unknown): TournamentReserve[] {
  if (!Array.isArray(value)) return []
  return value.filter((item): item is TournamentReserve =>
    item != null && typeof item.id === 'string' && Number.isInteger(item.seats) && item.seats > 0 && item.seats <= 200
    && typeof item.team === 'string' && typeof item.note === 'string',
  )
}
