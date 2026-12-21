import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import PlayedMatches from '~/components/organisms/tournament/StepStandingsPlayedMatches.vue'
import type { PlayedMatch } from '~/composables/tournament-standings/types'
import { displayPlayerLabelWithoutRating } from '~/composables/usePlayerDisplay'
import type { UpdateArchiveMatch } from '~/utils/archiveMatchStats'

function renderMatches(readonly: boolean, updateArchiveMatch?: UpdateArchiveMatch) {
  const home = { id: 1, name: 'Иван Салов', username: null }
  const away = { id: 2, name: 'Илья Иванов', username: 'Илья' }
  const match: PlayedMatch = {
    matchNumber: 7, homeTeam: 'Команда 1', awayTeam: 'АСБИ', homeGoals: 2, awayGoals: 0,
    homePlayers: [{ playerId: 1, name: 'Иван Салов ⭐️ 6.3', eventsLabel: '⚽ 2' }],
    awayPlayers: [{ playerId: 2, name: 'Илья Иванов', eventsLabel: '🧤 4' }],
    homeStats: { 1: { goals: 2, assists: 0, saves: 0, yellows: 1, reds: 0 } },
    awayStats: {},
  }
  const updatePlayedMatch = vi.fn()
  const deletePlayedMatch = vi.fn()
  const page = mount(PlayedMatches, {
    props: {
      playedMatchesList: [match], readonly, updateArchiveMatch, updatePlayedMatch, deletePlayedMatch,
      teamMarker: name => name === 'АСБИ' ? '🔵' : '🔴',
      playersByTeam: name => name === 'АСБИ' ? [away] : [home],
      displayPlayerLabel: displayPlayerLabelWithoutRating,
      playerAvatarsById: { 2: { name: 'Илья', photo: null } },
    },
    global: { stubs: { Teleport: true, AtomsPitchDecoration: true, AtomsTeamMarkerOrLogo: true, AtomsPlayerAvatar: true, AtomsRankingStatIcon: true } },
  })
  const button = (text: string) => page.findAll('button').find(el => el.text() === text)!
  return { page, button, match, updatePlayedMatch, deletePlayedMatch }
}

afterEach(() => vi.unstubAllGlobals())

describe('Результаты матчей', () => {
  it('раскрывает счёт целиком для зрителя, показывает имена и в том числе события из старого архива', async () => {
    const { page } = renderMatches(true)
    const score = page.get('button')
    expect(score.text()).toContain('Красные')
    expect(score.attributes('aria-expanded')).toBe('false')
    expect(page.findAll('button')).toHaveLength(1)
    await score.trigger('click')
    expect(score.attributes('aria-expanded')).toBe('true')
    expect(page.text()).toContain('Иван Салов')
    expect(page.text()).not.toContain('6.3')
    expect(page.text()).not.toContain('Илья Иванов')
    expect(page.get('[title="Голы"]').text()).toContain('2')
    expect(page.get('[title="Сейвы"]').text()).toContain('4')
    expect(page.get('[title="Жёлтые карточки"]').text()).toContain('1')
    await score.trigger('click')
    expect(page.text()).not.toContain('Иван Салов')
    page.unmount()
  })

  it('обновляет счёт в черновике и применяет изменения только по сохранению', async () => {
    const { page, button, match, updatePlayedMatch } = renderMatches(false)
    await button('Редактировать').trigger('click')
    await page.get('button.player').trigger('click')
    await page.get('[aria-label="Увеличить — Голы"]').trigger('click')
    expect(page.get('[aria-live="polite"]').text()).toBe('3 : 0')
    expect(page.get('button.player').attributes('aria-expanded')).toBe('true')
    await page.get('[aria-label="Увеличить — Голы"]').trigger('click')
    expect(page.get('[aria-live="polite"]').text()).toBe('4 : 0')
    await page.get('[aria-label="Уменьшить — Голы"]').trigger('click')
    expect(page.get('[aria-live="polite"]').text()).toBe('3 : 0')
    expect(page.get('button.player').attributes('aria-expanded')).toBe('true')
    expect(match.homeStats[1]?.goals).toBe(2)
    await button('Отмена').trigger('click')
    expect(updatePlayedMatch).not.toHaveBeenCalled()
    await button('Редактировать').trigger('click')
    expect(page.get('[aria-live="polite"]').text()).toBe('2 : 0')
    await page.get('button.player').trigger('click')
    await page.get('[aria-label="Увеличить — Голы"]').trigger('click')
    await button('Сохранить').trigger('click')
    expect(updatePlayedMatch).toHaveBeenCalledWith(7, 3, 0, { 1: { ...match.homeStats[1], goals: 3 } }, {})
    page.unmount()
  })

  it('при правке архива меняет статистику гостей без удаления матча', async () => {
    const updateArchiveMatch = vi.fn().mockResolvedValue(undefined)
    const { page, button, match, updatePlayedMatch } = renderMatches(true, updateArchiveMatch)
    expect(page.find('[title="Удалить матч"]').exists()).toBe(false)
    await button('Редактировать').trigger('click')
    await page.findAll('button.player')[1]!.trigger('click')
    await page.get('[aria-label="Уменьшить — Сейвы"]').trigger('click')
    await button('Сохранить').trigger('click')
    await flushPromises()
    expect(updateArchiveMatch).toHaveBeenCalledWith(match, match.homeStats, { 2: expect.objectContaining({ saves: 3 }) })
    expect(updatePlayedMatch).not.toHaveBeenCalled()
    page.unmount()
  })

  it('удаляет матч только после подтверждения', async () => {
    vi.stubGlobal('requestAnimationFrame', vi.fn())
    const { page, button, match, deletePlayedMatch } = renderMatches(false)
    expect(page.find('[title="Удалить матч"]').exists()).toBe(false)
    await page.setProps({ playedMatchesList: [match, { ...match, matchNumber: 8 }] })
    await page.get('[aria-label="Удалить матч 7"]').trigger('click')
    await button('Отмена').trigger('click')
    expect(deletePlayedMatch).not.toHaveBeenCalled()
    await page.get('[aria-label="Удалить матч 7"]').trigger('click')
    await button('Удалить').trigger('click')
    expect(deletePlayedMatch).toHaveBeenCalledWith(7)
    page.unmount()
  })
})
