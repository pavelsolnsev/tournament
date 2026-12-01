import type { Player } from '~/types/tournament'

type PlayerIdentity = Pick<Player, 'name' | 'username'>

/** Округляем до одного знака после запятой — так рейтинг читается на табло и в списках. */
export function formatPlayerRatingDisplay(ratingValue: number): string {
  return (Math.round(ratingValue * 10) / 10).toFixed(1)
}

/** Иконка уровня рейтинга (пороги считаем по целому — как раньше). */
export function ratingTierEmoji(ratingRounded: number): string {
  if (ratingRounded < 10) return '⭐️'
  if (ratingRounded < 30) return '💫'
  if (ratingRounded < 60) return '✨'
  if (ratingRounded < 100) return '🌠'
  if (ratingRounded < 150) return '💎'
  return '🏆'
}

export function formatPlayerRatingLabel(rating: number | null | undefined): string | null {
  if (rating == null || !Number.isFinite(Number(rating))) return null
  return `${ratingTierEmoji(Math.round(rating))} ${formatPlayerRatingDisplay(rating)}`
}

/** Все эмодзи уровня из ratingTierEmoji — нужны, чтобы срезать старые подписи с рейтингом в конце строки. */
const RATING_TIER_EMOJI_ALTERNATION = ['⭐️', '💫', '✨', '🌠', '💎', '🏆']
  .map((e) => e.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
  .join('|')

/**
 * Убирает суффикс рейтинга из сохранённой подписи игрока.
 * Поддерживает два формата, которые использовались в разное время:
 *   - новый:  «Ник ⭐️ 45»   (эмодзи уровня + число)
 *   - старый: «Ник (45)»     (число в скобках)
 */
export function stripRatingFromDisplayLabel(label: string): string {
  const t = label.trimEnd()
  if (!t) return '—'
  // Сначала пробуем новый формат: пробел + эмодзи уровня + пробел + число (целое или с десятичной частью).
  const reNew = new RegExp(`^(.*)\\s+(?:${RATING_TIER_EMOJI_ALTERNATION})\\s+\\d+(?:\\.\\d)?$`)
  const mNew = t.match(reNew)
  if (mNew) return mNew[1]!.trimEnd() || '—'
  // Затем старый формат: пробел + «(число)» в конце строки.
  const reOld = /^(.*)\s+\(\d+\)$/
  const mOld = t.match(reOld)
  if (mOld) return mOld[1]!.trimEnd() || '—'
  return t
}

export function getPlayerDisplayName(player: PlayerIdentity): string {
  const nick = player.username?.trim().replace(/^@+/, '').trim()
  return nick && nick.toLowerCase() !== 'unknown' ? nick : player.name?.trim() || ''
}

export function matchesPlayerSearch(player: PlayerIdentity, search: string): boolean {
  const term = search.trim().toLowerCase()
  const nick = term.replace(/^@+/, '').trim()
  return !term || Boolean(player.name?.toLowerCase().includes(term)) ||
    Boolean(nick && getPlayerDisplayName(player).toLowerCase().includes(nick))
}

/** Подпись игрока без рейтинга — для деталей сыгранного матча и похожих мест. */
export function displayPlayerLabelWithoutRating(player: PlayerIdentity): string {
  return getPlayerDisplayName(player) || '—'
}

/** Части подписи для вёрстки: имя можно сжимать (truncate), рейтинг — всегда целиком справа. */
export function playerLabelRatingParts(p: Player): { name: string; rating: string | null } {
  return { name: displayPlayerLabelWithoutRating(p), rating: formatPlayerRatingLabel(Number(p.rating)) }
}

export function usePlayerDisplay() {
  function displayPlayerLabel(p: Player) {
    const { name, rating } = playerLabelRatingParts(p)
    return rating ? `${name} ${rating}` : name
  }

  return {
    displayPlayerLabel,
    displayPlayerLabelWithoutRating,
    playerLabelRatingParts,
    ratingTierEmoji,
    formatPlayerRatingDisplay,
  }
}
