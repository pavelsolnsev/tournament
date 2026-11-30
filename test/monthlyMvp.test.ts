import { describe, expect, it } from 'vitest'
import { computeMonthlyMvp, getMonthlyMvpPeriods } from '../server/utils/monthlyMvp'
import type { PlayerMatchStats } from '~/composables/tournament-standings/types'

const month = '2026-11'
const players = [
  { id: 1, name: 'Иван', username: null, rating: 80 },
  { id: 2, name: 'Алексей', username: 'Alex', rating: 100 },
]

function stats(goals: number, assists: number, saves: number): PlayerMatchStats {
  return { goals, assists, saves, yellows: 0, reds: 0 }
}

function tournament(month: string, aggregatePlayerStats: Record<number, PlayerMatchStats>) {
  return { month, players, snapshot: { aggregatePlayerStats } }
}

describe('getMonthlyMvpPeriods', () => {
  it('rolls the month over at Moscow midnight, including the new year', () => {
    expect(getMonthlyMvpPeriods(new Date('2026-12-31T20:59:59Z'))).toEqual({
      current: '2026-12', previous: '2026-11',
    })
    expect(getMonthlyMvpPeriods(new Date('2026-12-31T21:00:00Z'))).toEqual({
      current: '2027-01', previous: '2026-12',
    })
  })
})

describe('computeMonthlyMvp', () => {
  it('adds actions from multiple tournaments by player ID and keeps other months separate', () => {
    const result = computeMonthlyMvp([
      tournament('2026-11', { 1: stats(2, 1, 1), 2: stats(0, 0, 4) }),
      tournament('2026-11', { 1: stats(1, 0, 2), 2: stats(0, 0, 3) }),
      tournament('2026-10', { 2: stats(15, 0, 0) }),
      tournament('2026-12', { 2: stats(30, 0, 0) }),
    ], month)
    expect(result).toEqual({
      month: '2026-11',
      hasTournaments: true,
      player: { id: 1, name: 'Иван', photo: null, goals: 3, assists: 1, saves: 3, tournaments: 2, points: 5.5 },
    })
  })

  it('uses goals and then assists when weighted points are equal', () => {
    const goalsTie = computeMonthlyMvp([
      tournament('2026-11', { 1: stats(1, 2, 0), 2: stats(2, 0, 2) }),
    ], month)
    const assistsTie = computeMonthlyMvp([
      tournament('2026-11', { 1: stats(1, 1, 2), 2: stats(1, 2, 0) }),
    ], month)
    expect(goalsTie.player?.id).toBe(2)
    expect(assistsTie.player?.id).toBe(2)
  })

  it('prefers fewer tournaments at equal action totals, including tournaments with zero actions', () => {
    const result = computeMonthlyMvp([
      tournament(month, { 1: stats(1, 1, 2), 2: stats(1, 1, 2) }),
      tournament(month, { 2: stats(0, 0, 0) }),
    ], month)
    expect(result.player).toMatchObject({ id: 1, points: 3, tournaments: 1 })
  })

  it('uses the higher closing rating when both action totals and tournament counts match', () => {
    const latest = tournament(month, { 1: stats(2, 1, 1), 2: stats(2, 1, 1) })
    const finishDeltas = { 1: 30, 2: 0 }
    const older = {
      ...tournament(month, { 1: stats(1, 0, 0), 2: stats(1, 0, 0) }),
      players: [players[0]!, { ...players[1]!, rating: 140 }],
    }
    const laterMonth = tournament('2026-12', { 2: stats(99, 0, 0) })
    const winner = computeMonthlyMvp([
      laterMonth,
      { ...latest, snapshot: { ...latest.snapshot, tournamentRatingDeltas: finishDeltas } },
      older,
    ], month)
    expect(winner.player).toMatchObject({ id: 1, tournaments: 2 })
    expect(computeMonthlyMvp([latest, older], month).player?.id).toBe(2)
  })

  it('stays empty in an archived month with no positive result even if other months have results', () => {
    const result = computeMonthlyMvp([
      tournament(month, { 1: stats(0, 0, 0) }),
      tournament('2026-10', { 2: stats(1, 1, 2) }),
      tournament('2026-12', { 2: stats(4, 0, 0) }),
    ], month)
    expect(result).toEqual({
      month, hasTournaments: true, player: null,
    })
  })

  it('reports when there are no tournaments in the selected month', () => {
    const result = computeMonthlyMvp([tournament('2026-12', { 1: stats(1, 0, 0) })], month)
    expect(result).toEqual({
      month, hasTournaments: false, player: null,
    })
  })

  it('uses archived match statistics if the tournament totals are missing', () => {
    const result = computeMonthlyMvp([{
      month: '2026-11',
      players,
      snapshot: {
        playedMatchesList: [{
          matchNumber: 1, homeTeam: 'А', awayTeam: 'Б', homeGoals: 1, awayGoals: 0,
          homePlayers: [], awayPlayers: [],
          homeStats: { 1: stats(1, 0, 1) }, awayStats: { 2: stats(0, 0, 2) },
        }],
      },
    }], month)
    expect(result).toMatchObject({ player: { id: 1, points: 1.5, tournaments: 1 } })
  })
})
