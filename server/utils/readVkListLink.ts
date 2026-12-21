import { queryWithRetry } from './db'

export async function readVkListLink() {
  const rows = await queryWithRetry<{ value: string }[]>(
    'SELECT value FROM app_state WHERE key_name = ?',
    ['tournament_vk_link'],
  )
  try {
    const link = JSON.parse(rows[0]?.value ?? 'null') as { peerId?: number; gameEventId?: string } | null
    const peerId = link?.peerId
    const gameEventId = typeof link?.gameEventId === 'string' ? link.gameEventId.trim() : ''
    return typeof peerId === 'number' && Number.isFinite(peerId) && peerId !== 0 && gameEventId
      ? { peerId, gameEventId }
      : null
  } catch {
    return null
  }
}
