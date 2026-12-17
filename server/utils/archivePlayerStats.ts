import type { Player } from '../../app/types/tournament'
import type { TournamentArchiveSnapshot } from '../../app/types/tournamentArchive'
import { archiveSideStats, type ArchivePlayerStats } from '../../app/utils/archiveMatchStats'
import { mergeFinishedMatchIntoAggregate } from '../../app/composables/tournament-standings/aggregateTournamentPlayerStats'
import { round1 } from '../../app/composables/tournament-standings/ratingCalc'

export function ratingAfterTournament(player: Player, snapshot: Partial<TournamentArchiveSnapshot> | null): number | null {
  const rating = Number(player.rating)
  if (player.rating == null || !Number.isFinite(rating)) return null
  const delta = Number(snapshot?.tournamentRatingDeltas?.[player.id] ?? snapshot?.playerRatingDeltas?.[player.id] ?? 0)
  return round1(Math.min(200, Math.max(0, rating + (Number.isFinite(delta) ? delta : 0))))
}

export function readTournamentStats(snapshot: Partial<TournamentArchiveSnapshot> | null): ArchivePlayerStats {
  const aggregate = snapshot?.aggregatePlayerStats
  if (aggregate && Object.keys(aggregate).length) return aggregate
  const matches = snapshot?.playedMatchesList
  if (!Array.isArray(matches)) return {}
  return matches.reduce<ArchivePlayerStats>((stats, match) => mergeFinishedMatchIntoAggregate(
    stats, archiveSideStats(match.homeStats, match.homePlayers), archiveSideStats(match.awayStats, match.awayPlayers),
  ), {})
}

export function actionCount(value: unknown): number {
  const number = Number(value)
  return Number.isFinite(number) && number > 0 ? number : 0
}
