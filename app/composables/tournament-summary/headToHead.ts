import { aggregateHeadToHeadPair } from '~/composables/tournament-standings/standings'
import type { PlayedMatch } from '~/composables/tournament-standings/types'

export function buildHeadToHead(matches: readonly PlayedMatch[]) {
  const pairs = new Map<string, { teamA: string; teamB: string; matches: PlayedMatch[] }>()
  for (const match of matches) {
    const { homeTeam, awayTeam } = match
    if (!homeTeam || !awayTeam || homeTeam === awayTeam) continue

    const id = JSON.stringify([homeTeam, awayTeam].sort())
    const pair = pairs.get(id)
    if (pair) pair.matches.push(match)
    else pairs.set(id, { teamA: homeTeam, teamB: awayTeam, matches: [match] })
  }
  return [...pairs.entries()].map(([id, pair]) => ({
    id,
    ...pair,
    ...aggregateHeadToHeadPair(pair.teamA, pair.teamB, pair.matches),
  }))
}

export type HeadToHeadPair = ReturnType<typeof buildHeadToHead>[number]
