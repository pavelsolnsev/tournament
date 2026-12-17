import { mount } from '@vue/test-utils'
import { computed, ref, watch } from 'vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import TournamentViewer from '~/components/organisms/viewer/TournamentViewer.vue'
import type { SavedTournamentContext } from '~/composables/useTournamentWizard'
import type { MatchStatus } from '~/types/tournament'

vi.mock('~/composables/useAdminAuth', () => ({ useAdminAuth: () => ({ isAdmin: false }) }))
vi.mock('~/composables/useTournamentSummary', () => ({ useTournamentSummary: () => ({}) }))

function state(matchStatus: MatchStatus, played = false) {
  return {
    matchStatus,
    confirmedTeamNames: ['Север', 'Юг'],
    liveHomeTeam: matchStatus === 'live' ? 'Север' : '',
    liveAwayTeam: matchStatus === 'live' ? 'Юг' : '',
    standingsSnapshot: { playedMatchesList: played ? [{ matchNumber: 1 }] : [] },
  } as SavedTournamentContext
}

function viewer() {
  vi.stubGlobal('computed', computed)
  vi.stubGlobal('ref', ref)
  vi.stubGlobal('watch', watch)
  return mount(TournamentViewer, {
    props: { state: null, players: [] },
    global: {
      stubs: {
        OrganismsViewerIdleScreen: { template: '<div>Главная</div>' },
        OrganismsViewerTournamentViewerHeader: true,
        OrganismsTournamentStepStandings: { template: '<div>Таблица</div>' },
        OrganismsViewerTournamentSummary: { template: '<div>Итоги</div>' },
        OrganismsViewerTournamentTextExport: true,
      },
    },
  })
}

afterEach(() => vi.unstubAllGlobals())

describe('Главная зрителя', () => {
  it('показывает таблицу только во время LIVE, даже если команды и таблица уже подготовлены', async () => {
    const page = viewer()
    expect(page.text()).toBe('Главная')
    await page.setProps({ state: state('upcoming') })
    expect(page.text()).toBe('Главная')
    await page.setProps({ state: state('live') })
    expect(page.text()).toBe('Таблица')
    await page.setProps({ state: state('upcoming', true) })
    expect(page.text()).toBe('Главная')
    expect(page.emitted('refreshPlayers')).toHaveLength(1)
    page.unmount()
  })

  it('сохраняет показ итогов и возвращает главную после сброса', async () => {
    const page = viewer()
    await page.setProps({ state: state('finished') })
    expect(page.text()).toBe('Главная')
    await page.setProps({ state: state('finished', true) })
    expect(page.text()).toBe('Итоги')
    await page.setProps({ state: null })
    expect(page.text()).toBe('Главная')
    page.unmount()
  })
})
