import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { useTournamentSummary } from '~/composables/useTournamentSummary'
import type { SummaryParams } from '~/composables/tournament-summary/types'
import { personalRecords } from '~/composables/tournament-summary/personalRecords'
import type { PlayedMatch, PlayerMatchStats } from '~/composables/tournament-standings/types'
import { playerResults, previousPlayerResults } from '../server/utils/tournamentPersonalHistory'
import { buildTournamentSummaryText } from '~/utils/tournamentSummaryText'
import TitleRaceSection from '~/components/organisms/viewer/tournament-summary/TitleRaceSection.vue'
import PersonalRecordsSection from '~/components/organisms/viewer/tournament-summary/PersonalRecordsSection.vue'
import HeadToHeadSection from '~/components/organisms/viewer/tournament-summary/HeadToHeadSection.vue'
import MoleculesDropdownSelect from '~/components/molecules/DropdownSelect.vue'
import MoleculesSectionPanel from '~/components/molecules/SectionPanel.vue'
import MoleculesViewerPersonalRecordCard from '~/components/molecules/viewer/PersonalRecordCard.vue'
import MoleculesTournamentMatchScoreboard from '~/components/molecules/tournament/MatchScoreboard.vue'

const players = ['Иван', 'Пётр', 'Максим', 'Виктор', 'Алексей'].map((name, index) => ({ id: index + 1, name, username: null }))
const [north, south, west] = ['Север', 'Юг', 'Запад'] as const
const global = { components: { MoleculesSectionPanel }, stubs: { AtomsRankingStatIcon: true, AtomsPlayerAvatar: true } }

function stats(goals = 0, assists = 0, saves = 0, yellows = 0, reds = 0): PlayerMatchStats {
  return { goals, assists, saves, yellows, reds }
}

function match(matchNumber: number, homeTeam: string, awayTeam: string, homeStats: PlayedMatch['homeStats'], awayStats: PlayedMatch['awayStats']): PlayedMatch {
  const total = (side: PlayedMatch['homeStats']) => Object.values(side).reduce((sum, entry) => sum + entry.goals, 0)
  return {
    matchNumber, homeTeam, awayTeam, homeStats, awayStats, homePlayers: [], awayPlayers: [],
    homeGoals: total(homeStats), awayGoals: total(awayStats),
  }
}

function fixture(): SummaryParams {
  return {
    players,
    assignmentByPlayerId: { 1: north, 2: south, 3: west, 4: north },
    playerRatingDeltas: {},
    standingsRows: [
      { teamName: north, place: 1, played: 5, wins: 2, draws: 3, losses: 0, goalsFor: 10, goalsAgainst: 2, points: 9, goalDiff: 8 },
      { teamName: south, place: 2, played: 4, wins: 0, draws: 3, losses: 1, goalsFor: 5, goalsAgainst: 8, points: 3, goalDiff: -3 },
      { teamName: west, place: 3, played: 3, wins: 0, draws: 2, losses: 1, goalsFor: 5, goalsAgainst: 10, points: 2, goalDiff: -5 },
    ],
    playedMatchesList: [
      match(1, north, south, { 1: stats(3, 0, 0, 1), 4: stats(0, 3) }, { 2: stats(0, 0, 4, 0, 1) }),
      match(2, south, west, { 2: stats(4) }, { 3: stats(4) }),
      match(3, west, north, {}, { 1: stats(5), 4: stats(0, 3) }),
      match(4, north, south, {}, {}),
      match(5, south, north, { 2: stats(1) }, { 1: stats(1) }),
      match(6, north, west, { 1: stats(1) }, { 3: stats(1) }),
    ],
    aggregatePlayerStats: { 1: stats(10, 0, 0, 1), 2: stats(5, 0, 4, 0, 1), 3: stats(5), 4: stats(0, 6) },
  }
}

describe('Номинации и достижения', () => {
  it('учитывает обе стороны, равные результаты и разные голевые достижения за один матч', () => {
    const params = fixture()
    params.playedMatchesList.reverse()
    const summary = useTournamentSummary(params)
    const results = Object.fromEntries(summary.matchNominations.map(item => [item.title, item.winners]))
    expect(summary.matchNominations.map(award => award.title)).toEqual(['Снайпер', 'Диспетчер', 'Стена', 'Хет-трик', 'Покер', 'Пента-трик'])
    expect(results['Снайпер']).toMatchObject([{ player: { id: 1 }, detail: '№ 3' }])
    expect(results['Диспетчер']).toMatchObject([{ player: { id: 4 }, detail: '№ 1, 3' }])
    expect(results['Стена']).toMatchObject([{ player: { id: 2 }, detail: '№ 1' }])
    expect(results['Хет-трик']).toMatchObject([{ player: { id: 1 }, detail: '№ 1' }])
    expect(results['Покер']).toMatchObject([{ player: { id: 2 } }, { player: { id: 3 } }])
    expect(results['Пента-трик']).toMatchObject([{ player: { id: 1 }, detail: '№ 3' }])
    expect(params.playedMatchesList[0]?.matchNumber).toBe(6)
  })

  it('выбирает победителей всех шести командных номинаций', () => {
    const summary = useTournamentSummary(fixture())
    const results = Object.fromEntries(summary.teamAchievements.map(item => [item.title, item.winners]))
    expect(summary.teamAchievements).toHaveLength(6)
    expect(results['Лучшая атака']).toMatchObject([{ teamName: north, result: '10 голов' }])
    expect(results['Лучшая оборона']).toMatchObject([{ teamName: north, result: expect.stringContaining('0,4') }])
    expect(results['Победная серия']).toMatchObject([{ result: '2 победы подряд' }])
    expect(results['Сухая серия']).toMatchObject([{ result: '3 матча подряд без пропущенных' }])
    expect(results['Непобедимые']).toMatchObject([{ teamName: north }])
    expect(results['Разгром турнира']).toMatchObject([{ teamName: north, opponent: west, result: '5:0', detail: '№ 3' }])
  })

  it('не выдаёт голевые награды при нулевом счёте, пропускает команды без игр', () => {
    const params = fixture()
    params.playedMatchesList = [match(1, north, south, {}, {})]
    params.aggregatePlayerStats = {}
    params.standingsRows = params.standingsRows.map(row => ({
      ...row, played: row.teamName === west ? 0 : 1, goalsFor: 0, goalsAgainst: 0, wins: 0, losses: 0,
    }))
    const summary = useTournamentSummary(params)
    expect(summary.matchNominations).toEqual([])
    expect(summary.teamAchievements.map(award => award.title)).toEqual(['Лучшая оборона', 'Непобедимые'])
    expect(summary.teamAchievements.every(award => award.winners.length === 2)).toBe(true)
  })
})

describe('История и личные рекорды', () => {
  it('не включает будущие результаты, текущий турнир и игроков вне состава, различает турниры за один день', () => {
    const data = fixture()
    const event = (id: string, goals: number, assists: number) => playerResults({
      ...data, id, date: '2026-08-01', teamColors: {},
      snapshot: { ...data, aggregatePlayerStats: { 1: stats(goals, assists), 2: stats(4), 5: stats(25) } },
    })
    const events = [event('next', 90, 5), event('today', 10, 0), event('older', 1, 5), event('first', 8, 1)]
    const history = previousPlayerResults(events, { archiveId: 'today' })
    expect(history[1]).toEqual({ goals: 8, assists: 5, goalContributions: 9, saves: 0, totalGoals: 9, tournaments: 2, wasMvp: true })
    expect(history[5]).toBeUndefined()
    expect(previousPlayerResults(events, { archiveId: 'first' })).toEqual({})
    expect(previousPlayerResults(events, { archiveId: 'unknown' })).toEqual({})
    expect(previousPlayerResults(events, { date: '2026-07-31', playerIds: [1] })).toEqual({})
  })

  it('выводит только улучшения, первое MVP и пересечение юбилейных отметок', () => {
    const data = fixture()
    expect(personalRecords(data)).toEqual([])
    data.playerHistory = { 1: { goals: 9, assists: 1, goalContributions: 10, saves: 1, tournaments: 49, totalGoals: 97, wasMvp: false } }
    const summary = useTournamentSummary(data)
    expect(summary.personalRecords).toMatchObject([{
      player: { id: 1 }, improvements: [{ label: 'Голы', previous: 9, value: 10 }],
      milestones: ['Впервые MVP турнира', '100-й гол', '50-й турнир'],
    }])
    const text = buildTournamentSummaryText({ ...data, summary, tournamentName: 'Кубок', teamMarker: () => '🔴' })
    expect(text).toContain('Голы 9 → 10')
    expect(text).toContain('Пента-трик')
    expect(text).toContain('ДОПОЛНИТЕЛЬНЫЕ НОМИНАЦИИ ЗА ОДИН МАТЧ')
    expect(text).not.toContain('ДОПОЛНИТЕЛЬНЫЕ НОМИНАЦИИ ЗА ТУРНИР')
    expect(text).toContain('ОЧНЫЕ ВСТРЕЧИ')
    expect(text).toContain('Север — 🔴 Юг · Голы 4:1 · Очки 5:2 · № 1, 4, 5')
    expect(text).toContain('Разгром турнира')
    expect(text).not.toContain('Fair Play')
    data.playerHistory[1] = { ...data.playerHistory[1]!, tournaments: 50, goals: 10, totalGoals: 101, wasMvp: true }
    expect(useTournamentSummary(data).personalRecords).toEqual([])
  })

  it('скрывает пустую секцию и сразу показывает карточки всех рекордсменов', async () => {
    const data = fixture()
    const page = mount(PersonalRecordsSection, {
      props: { records: [], teamRecords: [], teamMarkerForRow: () => '🔵' },
      global: {
        components: { ...global.components, MoleculesViewerPersonalRecordCard },
        stubs: { ...global.stubs, AtomsTeamMarkerOrLogo: true },
      },
    })
    expect(page.find('section').exists()).toBe(false)
    data.teamHistory = {
      север: { wins: 1, points: 9, goalsFor: 5, goalDiff: -1, wasChampion: false },
      юг: { wins: 0, points: 3, goalsFor: 5, goalDiff: -3, wasChampion: false },
    }
    const summary = useTournamentSummary(data)
    expect(summary.teamPersonalRecords).toEqual([{
      teamName: north,
      improvements: [
        { label: 'Победы', previous: 1, value: 2 },
        { label: 'Голы', previous: 5, value: 10 },
        { label: 'Разница мячей', previous: -1, value: 8 },
      ],
      milestones: ['Первое чемпионство'],
    }])
    await page.setProps({ teamRecords: summary.teamPersonalRecords })
    expect(page.findAll('h3').map(heading => heading.text())).toEqual(['Команды'])
    expect(page.get('li').text()).toContain('Новые рекорды')
    expect(page.get('li').text()).toContain('Первое чемпионство')
    await page.setProps({ teamRecords: [{ teamName: north, improvements: [], milestones: ['Первое чемпионство'] }] })
    expect(page.get('li').text()).toContain('Новое достижение')
    const text = buildTournamentSummaryText({ ...data, summary, tournamentName: 'Кубок', teamMarker: () => '🔵' })
    expect(text).toContain('ЛИЧНЫЕ РЕКОРДЫ КОМАНД')
    expect(text).toContain('Голы 5 → 10')
    const before = { goals: 1, assists: 0, goalContributions: 1, saves: 0, tournaments: 2, totalGoals: 1, wasMvp: true }
    const records = personalRecords({ ...data, playerHistory: { 1: before, 2: before, 3: before } })
    await page.setProps({ records })
    expect(page.findAll('h3').map(heading => heading.text())).toEqual(['Игроки', 'Команды'])
    expect(page.findAll('li')).toHaveLength(4)
    expect(page.findAll('li.hidden')).toHaveLength(0)
    expect(page.find('button').exists()).toBe(false)
    page.unmount()
  })
})

describe('Очные встречи', () => {
  it('объединяет домашние и гостевые матчи, считает победы и ничьи в очки', () => {
    const data = fixture()
    data.playedMatchesList.reverse()
    const { headToHead } = useTournamentSummary(data)
    expect(headToHead).toHaveLength(3)
    expect(headToHead[0]).toMatchObject({ teamA: north, teamB: south, gfA: 4, gfB: 1, ptsA: 5, ptsB: 2 })
    expect(headToHead[0]?.matches.map(match => match.matchNumber)).toEqual([1, 4, 5])
    expect(headToHead[2]).toMatchObject({ teamA: west, teamB: north, gfA: 1, gfB: 6, ptsA: 1, ptsB: 4 })
  })

  it('показывает встречи выбранной пары и раскрывает протокол', async () => {
    const { headToHead } = useTournamentSummary(fixture())
    const page = mount(HeadToHeadSection, {
      props: { pairs: headToHead, teamMarkerForRow: () => '🔵', scorePillClass: () => '', playerAvatarsById: {} },
      global: {
        components: { ...global.components, MoleculesTournamentMatchScoreboard, MoleculesDropdownSelect },
        stubs: {
          ...global.stubs, AtomsPitchDecoration: true, AtomsTeamMarkerOrLogo: true,
          MoleculesDropdownSelect: true,
          OrganismsTournamentPlayedMatchesPlayedMatchDetails: { template: '<div>Протокол</div>' },
        },
      },
    })
    expect(page.findAll('li')).toHaveLength(3)
    await page.get('li button').trigger('click')
    expect(page.text()).toContain('Протокол')
    const select = page.getComponent(MoleculesDropdownSelect)
    expect(select.props('modelValue')).toBe(headToHead[0]!.id)
    select.vm.$emit('update:modelValue', headToHead[1]!.id)
    await page.vm.$nextTick()
    expect(select.props('modelValue')).toBe(headToHead[1]!.id)
    expect(page.get('table').text()).toContain(west)
    expect(page.findAll('li')).toHaveLength(1)
    expect(page.get('li').text()).toContain('Матч 2')
    expect(page.text()).not.toContain('Протокол')
    page.unmount()
  })
})

describe('Борьба за чемпионство', () => {
  it('применяет правило личных встреч на промежуточном шаге и сохраняет отдельное состояние каждой таблицы', () => {
    const params = fixture()
    params.playedMatchesList = [
      match(1, north, south, { 1: stats(1) }, {}),
      match(2, south, west, { 2: stats(6) }, {}),
      match(3, west, north, { 3: stats(1) }, {}),
    ]
    const { titleRace } = useTournamentSummary(params)
    expect(titleRace[0]?.table[0]).toEqual({ teamName: north, points: 3, place: 1, form: ['В'] })
    expect(titleRace[1]?.table.map(row => row.teamName)).toEqual([north, south, west])
    expect(titleRace[1]?.table[1]?.form).toEqual(['П', 'В'])
    expect(titleRace.at(-1)?.table.map(row => row.points)).toEqual(params.standingsRows.map(row => row.points))
  })

  it('листается кнопками и ползунком, выделяет линию команды, показывает пять последних игр', async () => {
    const data = fixture()
    data.playedMatchesList.push(match(7, north, west, {}, { 3: stats(1) }))
    const race = useTournamentSummary(data).titleRace
    expect(race.at(-1)?.table[0]?.form).toEqual(['В', 'Н', 'Н', 'Н', 'П'])
    const page = mount(TitleRaceSection, { props: { race, teamMarkerForRow: () => '🔵' }, global })
    expect(page.get('[aria-live]').text()).toContain('№ 7')
    expect(page.findAll('polyline')).toHaveLength(3)
    await page.get('[aria-label="Предыдущий матч"]').trigger('click')
    expect(page.get('[aria-live]').text()).toContain('№ 6')
    await page.get('input').setValue('0')
    expect(page.get('[aria-live]').text()).toContain('№ 1')
    expect(page.get('[aria-label="Предыдущий матч"]').attributes('disabled')).toBeDefined()
    await page.get('button[aria-pressed]').trigger('click')
    expect(page.findAll('polyline[opacity="0.15"]')).toHaveLength(2)
    page.unmount()
  })
})
