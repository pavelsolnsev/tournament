import { queryWithRetry } from '../utils/db'
import type { TeamStanding } from '../../app/types/tournament'
import { isTemporaryTeamName } from '../../app/utils/teamDisplayName'
import { teamAvatarPrefix, teamStatsColumns } from '../utils/teamDirectory'
import { ensureTablesExist } from '../utils/initDb'

export default defineEventHandler(async () => {
  try {
    await ensureTablesExist()
    // Используем queryWithRetry — переподключается при обрыве соединения с MySQL.
    const rows = await queryWithRetry<Omit<TeamStanding, 'goal_difference'>[]>(
      `SELECT t.id, t.name, ${teamStatsColumns}, a.value AS avatar
       FROM teams t LEFT JOIN app_settings a ON a.key_name = CONCAT(?, t.id)
       ORDER BY t.name`,
      [teamAvatarPrefix],
    )
    if (!Array.isArray(rows)) return []
    return rows
      .filter(team => !isTemporaryTeamName(team.name))
      .map(team => ({ ...team, goal_difference: team.goals_scored - team.goals_conceded }))
  } catch (err) {
    console.error('teams.get error:', err)
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to fetch teams',
    })
  }
})
