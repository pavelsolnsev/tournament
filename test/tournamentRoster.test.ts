import { mount } from '@vue/test-utils'
import { computed, effectScope, reactive, ref, watch } from 'vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import PlayerRatingBadge from '~/components/atoms/PlayerRatingBadge.vue'
import TeamRoster from '~/components/organisms/tournament/StepStandingsTeamRosterTotals.vue'
import { useStepStandingsPage, type StepStandingsPageProps } from '~/composables/useStepStandingsPage'
import type { SavedStandingsSnapshot } from '~/composables/tournament-wizard/savedContextTypes'

vi.mock('~/composables/useAdminAuth', () => ({ useAdminAuth: () => ({ adminRole: ref('full') }) }))

const stats = (goals: number, assists = 0, saves = 0) => ({ goals, assists, saves, yellows: 0, reds: 0 })

function setup(readonly: boolean) {
  const props = reactive<StepStandingsPageProps>({
    tournamentName: 'Турнир', tournamentDate: '2026-12-18',
    teams: ['Юг', 'Север'], teamColors: {}, assignmentByPlayerId: { 1: 'Юг', 2: 'Север' },
    players: [{ id: 1, name: 'Иван', username: null }, { id: 2, name: 'Пётр', username: null }],
    readonly, showClearTournamentConfirm: false, clearTournamentSecondsLeft: 0, clearTournamentBusy: false,
    initialSnapshot: {
      currentHomeTeam: 'Юг', currentAwayTeam: 'Север',
      currentHomeStats: { 1: stats(1) }, currentAwayStats: { 2: stats(0, 0, 2) },
      aggregatePlayerStats: { 1: stats(2, 1) }, playerRatingDeltas: { 1: 0.5 },
    } as SavedStandingsSnapshot,
  })
  const scope = effectScope()
  const page = scope.run(() => useStepStandingsPage(props, vi.fn()))!
  return { page, props, scope }
}

describe('Составы во время турнира', () => {
  beforeEach(() => {
    vi.stubGlobal('computed', computed)
    vi.stubGlobal('ref', ref)
    vi.stubGlobal('watch', watch)
    vi.stubGlobal('useId', () => 'test')
    vi.stubGlobal('refreshNuxtData', vi.fn())
  })
  afterEach(() => vi.unstubAllGlobals())

  it('при старте заменяет рейтинг с иконкой на изменение за турнир, а при сбросе возвращает рейтинг', async () => {
    const roster = mount(TeamRoster, {
      props: {
        teams: ['Юг'],
        teamMarker: () => '🔵',
        playersByTeam: () => [{ id: 1, name: 'Иван', username: null, rating: 6.3 }],
      },
      global: {
        components: { AtomsPlayerRatingBadge: PlayerRatingBadge },
        stubs: { AtomsPitchDecoration: true, AtomsTeamMarkerOrLogo: true, AtomsPlayerAvatar: true, AtomsRankingStatIcon: true },
      },
    })
    const rating = () => roster.get('.rating').text()
    expect(rating()).toContain('⭐')
    expect(rating()).toContain('6.3')
    await roster.setProps({ showStats: true })
    expect(roster.findComponent(PlayerRatingBadge).exists()).toBe(false)
    expect(rating()).toMatch(/[^+−]0\.0$/)
    await roster.setProps({ playerRatingDeltas: { 1: 2 } })
    expect(rating()).toContain('+2.0')
    expect(rating()).not.toContain('6.3')
    await roster.setProps({ playerRatingDeltas: { 1: -0.5 } })
    expect(rating()).toContain('−0.5')
    await roster.setProps({ showStats: false })
    expect(rating()).toContain('6.3')
    expect(rating()).not.toContain('−0.5')
    roster.unmount()
  })

  it('у админа учитывает добавление и отмену событий, при завершении не удваивает показатели', async () => {
    const { page, props, scope } = setup(false)
    expect(page.playingTeams.value).toEqual(['Юг', 'Север'])
    expect(page.rosterStats.value).toEqual({ 1: stats(3, 1), 2: stats(0, 0, 2) })
    page.addPlayerEvent('home', 1, 'goals')
    page.removePlayerEvent('away', 2, 'saves')
    expect(page.rosterStats.value).toEqual({ 1: stats(4, 1), 2: stats(0, 0, 1) })
    expect(props.initialSnapshot?.aggregatePlayerStats).toEqual({ 1: stats(2, 1) })
    await page.handleFinishMatchSilent()
    expect(page.playingTeams.value).toEqual([])
    expect(page.rosterStats.value).toEqual({ 1: stats(4, 1), 2: stats(0, 0, 1) })
    scope.stop()
  })

  it('у зрителя обновляет данные без пересоздания страницы и исключает отметки за чужую команду', () => {
    const { page, props, scope } = setup(true)
    expect(page.canRemovePlayer.value).toBe(false)
    expect(page.rosterStats.value[1]).toEqual(stats(3, 1))
    props.initialSnapshot = {
      ...props.initialSnapshot!,
      currentHomeStats: { 1: stats(2), 2: stats(10) },
      currentAwayStats: { 2: stats(0, 1, 3) },
      playerRatingDeltas: { 1: 1.4 },
    }
    expect(page.rosterStats.value).toEqual({ 1: stats(4, 1), 2: stats(0, 1, 3) })
    expect(page.rosterRatingDeltas.value[1]).toBe(1.4)
    scope.stop()
  })
})
