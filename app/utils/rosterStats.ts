import type { PlayerMatchStats } from '~/composables/tournament-standings/types'
import { rankingStatAppearance } from './rankingStats'

export const rosterFields = [
  { key: 'goals', label: 'Голы', background: 'bg-violet-100 text-violet-900 dark:bg-violet-400/15 dark:text-violet-100', ...rankingStatAppearance('goals') },
  { key: 'assists', label: 'Ассисты', background: 'bg-blue-100 text-blue-900 dark:bg-blue-400/15 dark:text-blue-100', ...rankingStatAppearance('assists') },
  { key: 'saves', label: 'Сейвы', background: 'bg-pink-100 text-pink-900 dark:bg-pink-400/15 dark:text-pink-100', ...rankingStatAppearance('saves') },
] as const
export const rosterCards = [
  { key: 'yellows', label: 'Жёлтые карточки', color: 'bg-yellow-400' },
  { key: 'reds', label: 'Красные карточки', color: 'bg-red-500' },
] as const

export function playerMatchCards(stats?: PlayerMatchStats) {
  return rosterCards.flatMap(card => {
    const count = stats?.[card.key] ?? 0
    return count > 0 ? [{ ...card, count }] : []
  })
}
