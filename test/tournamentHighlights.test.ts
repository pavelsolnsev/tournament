import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { useTournamentSummary } from '~/composables/useTournamentSummary'
import type { SummaryParams } from '~/composables/tournament-summary/types'
import { personalRecords } from '~/composables/tournament-summary/personalRecords'
import type { PlayedMatch, PlayerMatchStats } from '~/composables/tournament-standings/types'
import { buildTournamentSummaryText } from '~/utils/tournamentSummaryText'
import TitleRaceSection from '~/components/organisms/viewer/tournament-summary/TitleRaceSection.vue'
import PersonalRecordsSection from '~/components/organisms/viewer/tournament-summary/PersonalRecordsSection.vue'
import HeadToHeadSection from '~/components/organisms/viewer/tournament-summary/HeadToHeadSection.vue'
import AchievementsSection from '~/components/organisms/viewer/tournament-summary/AchievementsSection.vue'
import TeamAchievementsSection from '~/components/organisms/viewer/tournament-summary/TeamAchievementsSection.vue'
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
    expect(results['Снайпер']).toMatchObject([{ player: { id: 1 }, matches: [{ matchNumber: 3, homeTeam: west, awayTeam: north, homeGoals: 0, awayGoals: 5 }] }])
    expect(results['Диспетчер']).toMatchObject([{ player: { id: 4 }, matches: [{ matchNumber: 1 }, { matchNumber: 3 }] }])
    expect(results['Стена']).toMatchObject([{ player: { id: 2 }, matches: [{ matchNumber: 1 }] }])
    expect(results['Хет-трик']).toMatchObject([{ player: { id: 1 }, matches: [{ matchNumber: 1 }] }])
    expect(results['Покер']).toMatchObject([{ player: { id: 2 } }, { player: { id: 3 } }])
    expect(results['Пента-трик']).toMatchObject([{ player: { id: 1 }, matches: [{ matchNumber: 3 }] }])
    expect(params.playedMatchesList[0]?.matchNumber).toBe(6)

    const page = mount(AchievementsSection, {
      props: { title: 'Номинации', icon: 'star', awards: summary.matchNominations, teamMarkerForRow: () => '🔵' },
      global: { ...global, stubs: { ...global.stubs, AtomsTeamMarkerOrLogo: true } },
    })
    expect(page.get('article').text()).toContain('Матч №3 · Запад — Север · 0:5')
    page.unmount()
  })

  it('собирает сильные результаты одной команды в одну карточку', () => {
    const summary = useTournamentSummary(fixture())
    expect(summary.teamAchievements).toMatchObject([{
      teamName: north,
      achievements: [
        { title: 'Лучшая атака', result: '10 голов' },
        { title: 'Лучшая оборона', result: expect.stringContaining('0,4') },
        { title: 'Непобедимые', result: '5 матчей без поражений' },
        { title: 'Сухая серия', result: '3 матча подряд без пропущенных' },
        { title: 'Разгром турнира', matches: [{ matchNumber: 3 }] },
      ],
    }])
  })

  it('показывает реванш и сухую победу других команд, даже если чемпион выиграл все свои матчи', () => {
    const params = fixture()
    params.playedMatchesList = [
      match(1, north, south, { 1: stats(2) }, {}),
      match(2, west, south, { 3: stats(1) }, {}),
      match(3, north, west, { 1: stats(1) }, {}),
      match(4, south, west, { 2: stats(2) }, { 3: stats(1) }),
      match(5, north, south, { 1: stats(1) }, {}),
      match(6, west, south, { 3: stats(2) }, {}),
    ].reverse()
    const { teamAchievements } = useTournamentSummary(params)
    expect(teamAchievements.map(group => group.teamName)).toEqual([north, south, west])
    expect(teamAchievements[0]?.achievements).toContainEqual(expect.objectContaining({ title: 'Выиграли все матчи' }))
    expect(teamAchievements[1]?.achievements).toContainEqual(expect.objectContaining({
      title: 'Реванш', matches: [expect.objectContaining({ matchNumber: 2 }), expect.objectContaining({ matchNumber: 4 })],
    }))
    expect(teamAchievements[2]?.achievements).toContainEqual(expect.objectContaining({
      title: 'Сухая победа', matches: [expect.objectContaining({ matchNumber: 2 })],
    }))

    const section = mount(TeamAchievementsSection, {
      props: { groups: teamAchievements, teamMarkerForRow: () => '🔵' },
      global: { ...global, stubs: { ...global.stubs, AtomsTeamMarkerOrLogo: true } },
    })
    expect(section.findAll('article h3').map(heading => heading.text())).toEqual([north, south, west])
    expect(section.text()).toContain('Матч №4 · Юг — Запад · 2:1')
    section.unmount()
  })

  it('скрывает достижения при нулевом счёте и техническом результате без протокола', () => {
    const params = fixture()
    params.playedMatchesList = [
      match(1, north, south, {}, {}),
      { ...match(2, west, south, {}, {}), homeGoals: 3 },
    ]
    params.aggregatePlayerStats = {}
    params.standingsRows = params.standingsRows.map(row => ({
      ...row, played: row.teamName === west ? 0 : 1, goalsFor: 0, goalsAgainst: 0, wins: 0, losses: 0,
    }))
    const summary = useTournamentSummary(params)
    expect(summary.matchNominations).toEqual([])
    expect(summary.teamAchievements).toEqual([])
    const section = mount(TeamAchievementsSection, { props: { groups: [], teamMarkerForRow: () => '🔵' }, global })
    expect(section.find('section').exists()).toBe(false)
    section.unmount()
  })
})

describe('Новые рекорды', () => {
  it('показывает новый максимум турнира по каждой категории, включая суммарные награды MVP', () => {
    const data = fixture()
    expect(personalRecords(data)).toEqual([])
    data.aggregatePlayerStats = { 1: stats(6), 2: stats(7, 1, 4), 3: stats(5), 4: stats(0, 6) }
    data.previousRecords = {
      players: { goals: 5, assists: 6, saves: 3, goalContributions: 7 },
      teams: {},
      mvp: { best: 2, counts: { 2: 2, 3: 1 } },
    }
    const summary = useTournamentSummary(data)
    expect(summary.personalRecords).toMatchObject([{
      player: { id: 2 },
      improvements: [
        { label: 'Голы', previous: 5, value: 7 },
        { label: 'Сейвы', previous: 3, value: 4 },
        { label: 'Гол + пас', previous: 7, value: 8 },
        { label: 'Награды MVP', previous: 2, value: 3 },
      ],
    }])
    const text = buildTournamentSummaryText({ ...data, summary, tournamentName: 'Кубок', teamMarker: () => '🔴' })
    expect(text).toContain('Голы 5 → 7')
    expect(text).toContain('Пента-трик')
    expect(text).toContain('Матч №3 · Запад — Север · 0:5')
    expect(text).toContain('ДОПОЛНИТЕЛЬНЫЕ НОМИНАЦИИ ЗА ОДИН МАТЧ')
    expect(text).not.toContain('ДОПОЛНИТЕЛЬНЫЕ НОМИНАЦИИ ЗА ТУРНИР')
    expect(text).toContain('ОЧНЫЕ ВСТРЕЧИ')
    expect(text).toContain('Север — 🔴 Юг · Голы 4:1 · Очки 5:2 · № 1, 4, 5')
    expect(text).toContain('Разгром турнира')
    expect(text).not.toContain('Fair Play')
    data.previousRecords.players = { goals: 7, assists: 6, saves: 4, goalContributions: 8 }
    data.previousRecords.mvp.best = 3
    expect(useTournamentSummary(data).personalRecords).toEqual([])
  })

  it('показывает всех игроков, разделивших новый максимум, и скрывает блок без рекордов', async () => {
    const data = fixture()
    const page = mount(PersonalRecordsSection, {
      props: { records: [], teamRecords: [], teamMarkerForRow: () => '🔵' },
      global: {
        components: { ...global.components, MoleculesViewerPersonalRecordCard },
        stubs: { ...global.stubs, AtomsTeamMarkerOrLogo: true },
      },
    })
    expect(page.find('section').exists()).toBe(false)
    data.previousRecords = {
      players: { goals: 6, assists: 5, saves: 3 },
      teams: { wins: 1, points: 9, goalsFor: 5, goalDiff: -1 },
      mvp: { best: 0, counts: {} },
    }
    data.aggregatePlayerStats[3] = stats(10)
    const summary = useTournamentSummary(data)
    expect(summary.personalRecords.map(({ player }) => player.id)).toEqual([1, 2, 3, 4])
    expect(summary.teamPersonalRecords).toEqual([{
      teamName: north,
      improvements: [
        { label: 'Победы', previous: 1, value: 2 },
        { label: 'Голы', previous: 5, value: 10 },
        { label: 'Разница мячей', previous: -1, value: 8 },
      ],
    }])
    await page.setProps({ records: summary.personalRecords, teamRecords: summary.teamPersonalRecords })
    expect(page.findAll('h3').map(heading => heading.text())).toEqual(['Игроки', 'Команды'])
    expect(page.findAll('li')).toHaveLength(5)
    expect(page.findAll('li.hidden')).toHaveLength(0)
    expect(page.find('button').exists()).toBe(false)
    expect(page.findAll('li').at(-1)?.text()).toContain('Новые рекорды')
    const text = buildTournamentSummaryText({ ...data, summary, tournamentName: 'Кубок', teamMarker: () => '🔵' })
    expect(text).toContain('НОВЫЕ РЕКОРДЫ КОМАНД')
    expect(text).toContain('Голы 5 → 10')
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
