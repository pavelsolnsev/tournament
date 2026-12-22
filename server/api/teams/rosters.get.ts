import type { TeamRosters } from '../../../app/types/teamRoster'
import { isTemporaryTeamName } from '../../../app/utils/teamDisplayName'
import { queryWithRetry } from '../../utils/db'
import { ensurePlayerInjuryColumn } from '../../utils/playerInjury'
import { getTeamPlayerMatchCount, isAutomaticMainPlayer, readTeamPlayerMatches } from '../../utils/teamPlayerMatches'
import { ensureMainPlayerOverrideColumn, rosterColumns, rosterMember, type PublicRosterRow } from '../../utils/teamRoster'

export default defineEventHandler(async () => {
  await Promise.all([ensurePlayerInjuryColumn(), ensureMainPlayerOverrideColumn()])
  const rows = await queryWithRetry<Array<PublicRosterRow & { teamName: string }>>(
    `SELECT tp.team_id AS teamId, t.name AS teamName, ${rosterColumns},
      COALESCE(NULLIF(p.name, ''), NULLIF(tp.name, ''), 'Игрок') AS name, p.username, p.photo, p.rating, p.is_injured AS injured
     FROM team_players tp
     INNER JOIN teams t ON t.id = tp.team_id
     LEFT JOIN players p ON p.id = tp.player_id
     ORDER BY tp.is_captain DESC, COALESCE(tp.main_player_override, tp.is_main_player) DESC, tournaments DESC, name, id`,
  )
  const matchCounts = rows.length
    ? await readTeamPlayerMatches().catch(error => {
        console.error('[teams/rosters] Failed to read team match counts:', error)
        return null
      })
    : null
  const rosters: TeamRosters = {}
  for (const { teamId, teamName, name, username, photo, rating, injured, ...member } of rows) {
    if (isTemporaryTeamName(teamName)) continue
    const roster = rosters[teamId] ??= []
    const teamMatches = getTeamPlayerMatchCount(matchCounts, teamName, member.id)
    roster.push({
      ...rosterMember(member),
      teamMatches,
      automaticMainPlayer: isAutomaticMainPlayer(teamMatches),
      injured: injured === 1,
      name, username, photo, rating: rating == null ? null : Number(rating),
    })
  }
  return rosters
})
