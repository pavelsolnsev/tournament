import { readPlayersWithRatingTrends } from '../utils/playerRatingTrends'

export default defineEventHandler(async () => {
  try {
    return await readPlayersWithRatingTrends()
  } catch (error) {
    console.error('players.get error:', error)
    throw createError({ statusCode: 500, statusMessage: 'Failed to fetch players' })
  }
})
