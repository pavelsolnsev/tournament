import { readPlayersWithRatingTrends } from '../utils/playerRatingTrends'
import { ensurePlayerInjuryColumn } from '../utils/playerInjury'

export default defineEventHandler(async () => {
  try {
    await ensurePlayerInjuryColumn()
    const players = await readPlayersWithRatingTrends()
    return players.map(({ injured, ...player }) => ({ ...player, injured: injured === 1 }))
  } catch (error) {
    console.error('players.get error:', error)
    throw createError({ statusCode: 500, statusMessage: 'Failed to fetch players' })
  }
})
