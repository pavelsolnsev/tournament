import type { SavedStandingsSnapshot } from '../../../app/composables/useTournamentWizard'
import type { Player } from '../../../app/types/tournament'
import type { ArchiveListRow } from '../../../app/composables/tournamentsArchiveTypes'
import { queryWithRetry } from '../../utils/db'
import { computeArchiveTournamentMvp } from '../../utils/computeArchiveTournamentMvp'
import { applyPlayerPhotosMap, fetchPlayerPhotosByIds } from '../../utils/mergePlayerPhotosFromDb'
import { resolveTeamColorIndexFor } from '../../../app/utils/teamNames'
import { parseArchiveJson } from '../../utils/parseArchiveJson'
import { emptyTournamentRecords, includeTournamentRecords, tournamentRecordEntry } from '../../utils/tournamentPersonalHistory'
import { tournamentArchiveHighlights } from '../../utils/tournamentArchiveHighlights'

// Строка из БД до обогащения — подтягиваем JSON для расчёта MVP.
type TournamentArchiveDbRow = {
  id: string
  tournament_name: string
  tournament_date: string
  venue_label: string
  format_label: string
  created_at: string
  champion_team_name: string | null
  snapshot: string | Buffer | object
  players: string | Buffer | object
  teams: string | Buffer | object
  team_colors: string | Buffer | object
}

// Возвращает список завершённых турниров для страницы архива.
// Сортируем по дате убыванию — последний сыгранный идёт первым.
export default defineEventHandler(async () => {
  try {
    const rows = await queryWithRetry<TournamentArchiveDbRow[]>(
      `SELECT
         a.id,
         a.tournament_name,
         DATE_FORMAT(a.tournament_date, '%Y-%m-%d') AS tournament_date,
         a.venue_label,
         a.format_label,
         a.created_at,
         a.snapshot,
         a.players,
         a.teams,
         a.team_colors,
         (
           SELECT jt.team_name
           FROM JSON_TABLE(
             CAST(a.snapshot AS JSON),
             '$.standingsRows[*]' COLUMNS (
               place_num INT PATH '$.place',
               team_name VARCHAR(512) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci PATH '$.teamName'
             )
           ) AS jt
           WHERE jt.place_num = 1
           LIMIT 1
         ) AS champion_team_name
       FROM tournament_archives a
       ORDER BY a.tournament_date DESC, a.created_at DESC, a.id`,
    )

    if (!Array.isArray(rows)) return []

    const parsed = rows.map((row) => ({
      row,
      snapshot: parseArchiveJson<SavedStandingsSnapshot>(row.snapshot),
      players: parseArchiveJson<Player[]>(row.players),
      assignment: parseArchiveJson<Record<string, string>>(row.teams),
      teamColors: parseArchiveJson<Record<string, number>>(row.team_colors),
    }))

    const allPlayerIds: number[] = []
    for (const p of parsed) {
      for (const pl of p.players ?? []) {
        if (Number.isFinite(pl.id)) allPlayerIds.push(pl.id)
      }
    }
    const photoById = await fetchPlayerPhotosByIds(allPlayerIds)

    const out: ArchiveListRow[] = []
    const previousRecords = emptyTournamentRecords()

    for (const { row, snapshot, players: playersRaw, assignment, teamColors } of parsed.reverse()) {
      let mvp_player_id: number | null = null
      let mvp_player_name: string | null = null
      let mvp_photo: string | null = null
      let mvp_team_name: string | null = null
      let mvp_team_color: number | null = null
      let champion_team_color: number | null = null

      const players = playersRaw?.length ? applyPlayerPhotosMap(playersRaw, photoById) : (playersRaw ?? [])
      let highlights: ArchiveListRow['highlights'] = []
      if (snapshot) {
        const entry = tournamentRecordEntry({
          id: row.id,
          date: row.tournament_date,
          players,
          snapshot,
          assignmentByPlayerId: assignment ?? {},
          teamColors: teamColors ?? {},
        })
        highlights = tournamentArchiveHighlights(
          entry, previousRecords, snapshot.standingsRows ?? [], snapshot.playedMatchesList ?? [], teamColors ?? {},
        )
        includeTournamentRecords(previousRecords, entry)
      }

      if (snapshot && players?.length && assignment && typeof assignment === 'object') {
        const mvp = computeArchiveTournamentMvp(snapshot, players, assignment, teamColors)
        if (mvp) {
          mvp_player_id = mvp.player_id
          mvp_player_name = mvp.name
          mvp_photo = mvp.photo
          mvp_team_name = mvp.team_name || null
          mvp_team_color = mvp.team_color_index
        }
      }

      // Цвет команды-чемпиона — той же логикой, что и живой итог (а не по номеру в имени).
      const championName = (row.champion_team_name ?? '').trim()
      if (championName && snapshot) {
        champion_team_color = resolveTeamColorIndexFor(
          championName,
          teamColors,
          snapshot.standingsRows ?? [],
          snapshot.playedMatchesList ?? [],
        )
      }

      out.push({
        id: row.id,
        tournament_name: row.tournament_name,
        tournament_date: row.tournament_date,
        venue_label: row.venue_label,
        format_label: row.format_label,
        created_at: row.created_at,
        champion_team_name: row.champion_team_name,
        champion_team_color,
        mvp_player_id,
        mvp_player_name,
        mvp_photo,
        mvp_team_name,
        mvp_team_color,
        highlights,
      })
    }

    return out.reverse()
  } catch (err) {
    console.error('[tournaments/index] error:', err)
    throw createError({ statusCode: 500, statusMessage: 'Failed to fetch tournament archives' })
  }
})
