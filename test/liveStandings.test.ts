import { mount } from '@vue/test-utils'
import { computed, ref } from 'vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import RosterColumn from '~/components/organisms/tournament/StepStandingsTeamRosterColumn.vue'
import Schedule from '~/components/organisms/tournament/StepStandingsSchedule.vue'
import Standings from '~/components/organisms/standings/Table.vue'
import { useTournamentViewerLivePlayerRows } from '~/composables/useTournamentViewerLivePlayerRows'
import type { SavedStandingsSnapshot } from '~/composables/tournament-wizard/savedContextTypes'
import type { PlayerMatchStats } from '~/composables/tournament-standings/types'

const global = { stubs: { Teleport: true, AtomsTeamMarkerOrLogo: true, AtomsRankingStatIcon: true, AtomsPlayerAvatar: true } }
const players = [{ id: 1, name: 'Иван Салов', username: null }, { id: 2, name: 'Андрей', username: null }]
const empty: PlayerMatchStats = { goals: 0, assists: 0, saves: 0, yellows: 0, reds: 0 }

afterEach(() => vi.unstubAllGlobals())

describe('Таблица турнира', () => {
  it('выводит все показатели, название по цвету и разницу со знаком', () => {
    const row = {
      teamName: 'Команда 2', place: 1, played: 10, wins: 6, draws: 3, losses: 1,
      goalsFor: 124, goalsAgainst: 102, goalDiff: 22, points: 21,
    }
    const table = mount(Standings, {
      props: { teams: [row.teamName], teamColors: { [row.teamName]: 1 }, rows: [row] },
      global,
    })
    expect(table.get('th[scope="row"]').text()).toBe('Синие')
    expect(table.findAll('td.stat').map(cell => cell.get('span:last-child').text())).toEqual(['10', '6', '3', '1', '124', '102', '+22'])
    expect(table.get('td.points').text()).toBe('21')
    expect(table.findAll('thead th')).toHaveLength(10)
    expect(table.findAll('tbody tr')).toHaveLength(1)
    table.unmount()
  })

  it('показывает в заголовке расписания только прогресс, а пары команд внутри списка', async () => {
    const schedule = mount(Schedule, {
      props: {
        teams: ['Север', 'Юг', 'Запад', 'Восток'], homeTeam: 'Север', awayTeam: 'Юг',
        teamMarker: () => '🔵', hasCurrentMatch: true, playedMatchesList: [],
      },
      global,
    })
    const toggle = schedule.get('button')
    expect(toggle.text()).toContain('Все матчи')
    expect(toggle.text()).toContain('Сыграно 0 из 18')
    expect(toggle.text()).not.toMatch(/Север|Юг|Запад|Восток|VS|Далее/)
    expect(schedule.find('ol').exists()).toBe(false)
    await toggle.trigger('click')
    expect(schedule.findAll('li')).toHaveLength(18)
    expect(schedule.get('[aria-current="step"]').text()).toContain('В игре')
    expect(schedule.get('ol').text()).toContain('Запад')
    await toggle.trigger('click')
    expect(schedule.find('ol').exists()).toBe(false)
    schedule.unmount()
  })

  it('показывает зрителю только игроков с событиями, включая красную карточку без других событий', () => {
    const snapshot = ref({
      currentHomeStats: { 1: { ...empty, reds: 1 }, 2: empty },
      currentAwayStats: { 3: { ...empty, saves: 4 } },
    } as unknown as SavedStandingsSnapshot)
    const teams = useTournamentViewerLivePlayerRows(computed(() => snapshot.value), computed(() => players))
    expect(teams.value[0]?.players.map(player => player.name)).toEqual(['Иван Салов'])
    expect(teams.value[1]?.players[0]?.name).toBe('#3')
    snapshot.value.currentHomeStats = {}
    expect(teams.value.map(team => team.side)).toEqual(['away'])
  })

  it('отмечает и отменяет события у выбранного игрока и закрывает панель после каждого нажатия', async () => {
    vi.stubGlobal('requestAnimationFrame', vi.fn())
    const active = ref<number>()
    const stats = ref({ ...empty })
    const lineup = mount(RosterColumn, {
      props: {
        side: 'away', teamName: 'Юг', players, teamMarker: () => '🔴',
        playerStat: (_, id) => id === 2 ? stats.value : empty,
        isActivePlayer: (_, id) => active.value === id,
        selectPlayerForMark: (_, id) => { active.value = active.value === id ? undefined : id },
        addPlayerEvent: (side, id, key) => {
          expect([side, id, key]).toEqual(['away', 2, 'yellows'])
          stats.value[key]++
        },
        removePlayerEvent: (_, id, key) => {
          expect(id).toBe(2)
          stats.value[key]--
        },
      },
      global,
    })
    const button = lineup.findAll('button.player')[1]!
    const decrease = '[aria-label="Уменьшить — Жёлтые карточки"]'
    await button.trigger('click')
    expect(lineup.get(decrease).attributes('disabled')).toBeDefined()
    await lineup.get('[aria-label="Увеличить — Жёлтые карточки"]').trigger('click')
    expect(button.attributes('aria-expanded')).toBe('false')
    expect(button.get('[title="Жёлтые карточки"]').findAll('[aria-hidden="true"]')).toHaveLength(1)
    await button.trigger('click')
    await lineup.get(decrease).trigger('click')
    expect(button.find('[title="Жёлтые карточки"]').exists()).toBe(false)
    expect(lineup.find(decrease).exists()).toBe(false)
    lineup.unmount()
  })
})
