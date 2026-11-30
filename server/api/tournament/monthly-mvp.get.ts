import type { Player } from '../../../app/types/tournament'
import { queryWithRetry } from '../../utils/db'
import { fetchPlayerPhotosByIds } from '../../utils/mergePlayerPhotosFromDb'
import { computeMonthlyMvp, getMonthlyMvpPeriods, type MonthlyMvpSnapshot } from '../../utils/monthlyMvp'
import { parseArchiveJson } from '../../utils/parseArchiveJson'

type MonthlyArchiveRow = {
  month_key: string
  players: string | Buffer | object | null
  snapshot: string | Buffer | object | null
}

export default defineEventHandler(async () => {
  const periods = getMonthlyMvpPeriods()
  const rows = await queryWithRetry<MonthlyArchiveRow[]>(
    `SELECT DATE_FORMAT(tournament_date, '%Y-%m') AS month_key, players, snapshot
     FROM tournament_archives
     WHERE tournament_date >= ? AND tournament_date < ?
     ORDER BY tournament_date DESC, created_at DESC, id`,
    [`${periods.previous}-01`, `${periods.current}-01`],
  )

  const mvp = computeMonthlyMvp(rows.map(row => ({
    month: row.month_key,
    players: parseArchiveJson<Player[]>(row.players),
    snapshot: parseArchiveJson<MonthlyMvpSnapshot>(row.snapshot),
  })), periods.previous)
  if (!mvp.player) return mvp

  const photos = await fetchPlayerPhotosByIds([mvp.player.id])
  if (photos.has(mvp.player.id)) mvp.player.photo = photos.get(mvp.player.id) ?? null
  return mvp
})
