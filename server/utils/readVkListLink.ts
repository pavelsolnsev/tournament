import { queryWithRetry } from './db'
import type { OpenGame } from '../../app/utils/openGame'

export async function readVkListLink() {
  const rows = await queryWithRetry<{ value: string }[]>(
    'SELECT value FROM app_state WHERE key_name = ?',
    ['tournament_vk_link'],
  )
  try {
    const link = JSON.parse(rows[0]?.value ?? 'null') as { peerId?: number; gameEventId?: string; openGame?: OpenGame } | null
    const peerId = link?.peerId
    const gameEventId = typeof link?.gameEventId === 'string' ? link.gameEventId.trim() : ''
    return typeof peerId === 'number' && Number.isFinite(peerId) && peerId !== 0 && gameEventId
      ? { peerId, gameEventId, openGame: link?.openGame }
      : null
  } catch {
    return null
  }
}
