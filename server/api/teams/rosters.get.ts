import type { TeamRosters } from '../../../app/types/teamRoster'
import { isTemporaryTeamName } from '../../../app/utils/teamDisplayName'
import { queryWithRetry } from '../../utils/db'
import { isAutomaticMainPlayer, readTeamMainPlayers } from '../../utils/teamMainPlayers'
import { rosterColumns, rosterMember, type PublicRosterRow } from '../../utils/teamRoster'

export default defineEventHandler(async () => {
  const rows = await queryWithRetry<Array<PublicRosterRow & { teamName: string }>>(
    `SELECT tp.team_id AS teamId, t.name AS teamName, ${rosterColumns},
      COALESCE(NULLIF(p.name, ''), NULLIF(tp.name, ''), 'Игрок') AS name, p.username, p.photo, p.rating
     FROM team_players tp
     INNER JOIN teams t ON t.id = tp.team_id
     LEFT JOIN players p ON p.id = tp.player_id
     ORDER BY tp.is_captain DESC, tp.is_main_player DESC, tournaments DESC, name, id`,
  )
  const automaticMainPlayers = rows.some(row => !row.mainPlayer)
    ? await readTeamMainPlayers().catch(error => {
        console.error('[teams/rosters] Failed to read team match counts:', error)
        return null
      })
    : null
  const rosters: TeamRosters = {}
  for (const { teamId, teamName, name, username, photo, rating, ...member } of rows) {
    if (isTemporaryTeamName(teamName)) continue
    const roster = rosters[teamId] ??= []
    roster.push({
      ...rosterMember(member),
      automaticMainPlayer: isAutomaticMainPlayer(automaticMainPlayers, teamName, member.id),
      name, username, photo, rating: rating == null ? null : Number(rating),
    })
  }
  return rosters
})
