import type { TournamentArchiveSnapshot } from '../../app/types/tournamentArchive'
import { archiveSideStats, type ArchivePlayerStats } from '../../app/utils/archiveMatchStats'
import { mergeFinishedMatchIntoAggregate } from '../../app/composables/tournament-standings/aggregateTournamentPlayerStats'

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
