import { withPlayerTransaction } from '../../utils/playerRatingTrends'

// Только администратор может сбрасывать статистику — это необратимая операция.
export default defineEventHandler(async (event) => {
  const session = getCookie(event, 'admin_session')
  // Simple10: Reset статистики — опасная операция, доступна только полному админу (full).
  if (session !== 'full') {
    throw createError({ statusCode: 403, statusMessage: 'Forbidden: full admin only' })
  }

  try {
    return await withPlayerTransaction(async conn => {
      const [playersResult] = await conn.query(`UPDATE players
       SET
         goals = 0,
         assists = 0,
         saves = 0,
         gamesPlayed = 0,
         wins = 0,
         draws = 0,
         losses = 0,
         rating = 0,
         rating_prev = 0,
         rating_trend = 0,
         mvp = 0,
         yellow_cards = 0`)

      const [teamsResult] = await conn.query(`UPDATE teams
       SET
         tournament_count = 0,
         points = 0,
         wins = 0,
         draws = 0,
         losses = 0,
         goals_scored = 0,
         goals_conceded = 0,
         trophies = 0`)
      const [teamPlayersResult] = await conn.query('DELETE FROM team_players')
      return { ok: true, playersResult, teamsResult, teamPlayersResult }
    })
  } catch (err) {
    console.error('players/reset.post error:', err)
    throw createError({ statusCode: 500, statusMessage: 'Failed to reset players stats' })
  }
})

