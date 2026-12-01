import { describe, expect, it } from 'vitest'
import { displayPlayerLabelWithoutRating, getPlayerDisplayName, matchesPlayerSearch, playerLabelRatingParts } from '~/composables/usePlayerDisplay'

describe('отображение имени игрока', () => {
  it('использует один полный ник в подписях с рейтингом и без него', () => {
    const nick = 'VeryLongPlayerNicknameForRosterRows'
    const player = { id: 1, name: 'Имя игрока', username: `  @@${nick}  `, rating: 125 }

    expect(getPlayerDisplayName(player)).toBe(nick)
    expect(displayPlayerLabelWithoutRating(player)).toBe(nick)
    expect(playerLabelRatingParts(player)).toEqual({ name: nick, rating: '💎 125.0' })
  })

  it.each([null, '', '@', '  @@UnKnOwN  '])('показывает имя при незаполненном нике %s', (username) => {
    expect(displayPlayerLabelWithoutRating({ name: '  Имя игрока  ', username })).toBe('Имя игрока')
  })

  it('ищет по имени и по нику и пропускает служебный ник', () => {
    const player = { name: 'Имя игрока', username: '  @MatchPlayer  ' }

    expect(matchesPlayerSearch(player, 'ИМЯ')).toBe(true)
    expect(matchesPlayerSearch(player, ' @@MATCH ')).toBe(true)
    expect(matchesPlayerSearch(player, '')).toBe(true)
    expect(matchesPlayerSearch({ ...player, username: '@unknown' }, 'unknown')).toBe(false)
  })
})
