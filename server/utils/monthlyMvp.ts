import type { MonthlyMvp, MonthlyMvpPlayer } from '../../app/types/monthlyMvp'
import type { Player } from '../../app/types/tournament'
import type { PlayedMatch, PlayerMatchStats } from '../../app/composables/tournament-standings/types'
import { displayPlayerLabelWithoutRating } from '../../app/composables/usePlayerDisplay'
import { mergeFinishedMatchIntoAggregate } from '../../app/composables/tournament-standings/aggregateTournamentPlayerStats'
import { mvpActionPoints } from '../../app/composables/tournament-standings/mvp'
import { round1 } from '../../app/composables/tournament-standings/ratingCalc'

const moscowMonthFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Europe/Moscow',
  year: 'numeric',
  month: '2-digit',
})

export function getMonthlyMvpPeriods(now = new Date()) {
  const parts = moscowMonthFormatter.formatToParts(now)
  const year = Number(parts.find(part => part.type === 'year')?.value)
  const month = Number(parts.find(part => part.type === 'month')?.value)
  const monthKey = (index: number) => new Date(Date.UTC(year, index, 1)).toISOString().slice(0, 7)
  return { current: monthKey(month - 1), previous: monthKey(month - 2) }
}

export type MonthlyMvpSnapshot = {
  aggregatePlayerStats?: Record<number, PlayerMatchStats>
  playedMatchesList?: PlayedMatch[]
  tournamentRatingDeltas?: Record<number, number>
  playerRatingDeltas?: Record<number, number>
}

type MonthlyTournament = {
  month: string
  players: Player[] | null
  snapshot: MonthlyMvpSnapshot | null
}

type MonthlyMvpCandidate = MonthlyMvpPlayer & { rating: number | null }

function readTournamentStats(snapshot: MonthlyMvpSnapshot | null): Record<number, PlayerMatchStats> {
  const aggregate = snapshot?.aggregatePlayerStats
  if (aggregate && Object.keys(aggregate).length) return aggregate
  const matches = snapshot?.playedMatchesList
  if (!Array.isArray(matches)) return {}
  return matches.reduce<Record<number, PlayerMatchStats>>((stats, match) =>
    mergeFinishedMatchIntoAggregate(stats, match.homeStats ?? {}, match.awayStats ?? {}), {})
}

function actionCount(value: unknown): number {
  const number = Number(value)
  return Number.isFinite(number) && number > 0 ? number : 0
}

function ratingAfterTournament(player: Player, snapshot: MonthlyMvpSnapshot | null): number | null {
  const rating = Number(player.rating)
  if (player.rating == null || !Number.isFinite(rating)) return null
  const delta = Number(snapshot?.tournamentRatingDeltas?.[player.id] ?? snapshot?.playerRatingDeltas?.[player.id] ?? 0)
  return round1(Math.min(200, Math.max(0, rating + (Number.isFinite(delta) ? delta : 0))))
}

function pickMonthlyMvp(players: Map<number, MonthlyMvpCandidate>): MonthlyMvpCandidate | undefined {
  return [...players.values()]
    .filter(player => player.points > 0)
    .sort((a, b) =>
      b.points - a.points ||
      b.goals - a.goals ||
      b.assists - a.assists ||
      b.saves - a.saves ||
      a.tournaments - b.tournaments ||
      (b.rating ?? 0) - (a.rating ?? 0) ||
      a.id - b.id,
    )[0]
}

export function computeMonthlyMvp(
  tournaments: MonthlyTournament[],
  month: string,
): MonthlyMvp {
  const totals = new Map<number, MonthlyMvpCandidate>()
  let hasTournaments = false

  for (const tournament of tournaments) {
    if (tournament.month !== month) continue
    hasTournaments = true
    if (!Array.isArray(tournament.players)) continue
    const stats = readTournamentStats(tournament.snapshot)

    for (const player of tournament.players) {
      const actions = stats[player.id]
      if (!actions) continue
      const id = Number(player.id)
      const summary = totals.get(id) ?? {
        id,
        name: displayPlayerLabelWithoutRating(player),
        photo: player.photo ?? null,
        goals: 0,
        assists: 0,
        saves: 0,
        tournaments: 0,
        points: 0,
        rating: null,
      }
      summary.rating ??= ratingAfterTournament(player, tournament.snapshot)
      summary.goals += actionCount(actions.goals)
      summary.assists += actionCount(actions.assists)
      summary.saves += actionCount(actions.saves)
      summary.tournaments++
      summary.points = mvpActionPoints(summary)
      totals.set(id, summary)
    }
  }

  const winner = pickMonthlyMvp(totals)
  if (!winner) return { month, hasTournaments, player: null }

  const { rating: _rating, ...player } = winner
  return { month, hasTournaments, player }
}
