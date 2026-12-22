import { getPlayerDisplayName } from '~/composables/usePlayerDisplay'
import type { Player } from '~/types/tournament'

const collator = new Intl.Collator('ru', { sensitivity: 'base', numeric: true })

type PlayerLeaderStat = 'goals' | 'assists' | 'saves' | 'mvp' | 'gamesPlayed' | 'rating' | 'goalContributions'

export function rankPlayersByRating(players: readonly Player[]) {
  return players
    .filter(player => Number.isFinite(Number(player.rating)) && Number(player.rating) > 0 && Number(player.gamesPlayed ?? 1) > 0)
    .sort((a, b) => Number(b.rating) - Number(a.rating))
}

function playerStatRow(player: Player, stat: PlayerLeaderStat) {
  const total = stat === 'goalContributions'
    ? Number(player.goals ?? 0) + Number(player.assists ?? 0)
    : Number(player[stat])
  return { player, name: getPlayerDisplayName(player) || '—', total }
}

export function findPlayerStatLeader(players: readonly Player[], stat: PlayerLeaderStat) {
  if (stat === 'rating') {
    const [player] = rankPlayersByRating(players)
    return player ? playerStatRow(player, stat) : undefined
  }

  return players
    .map(player => playerStatRow(player, stat))
    .filter(({ total }) => Number.isFinite(total) && total > 0)
    .sort((a, b) =>
      b.total - a.total ||
      Number(b.player.rating ?? 0) - Number(a.player.rating ?? 0) ||
      collator.compare(a.name, b.name) ||
      a.player.id - b.player.id,
    )[0]
}
