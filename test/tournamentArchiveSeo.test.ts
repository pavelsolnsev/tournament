import { describe, expect, it } from 'vitest'
import { tournamentArchiveSeo } from '~/utils/tournamentArchiveSeo'

const tournament = {
  id: '33b453b3-ab20-4135-8233-6fc6adde15c6',
  tournamentName: 'Турнир',
  formatLabel: 'Турнир 5x5',
  venueLabel: 'Красное Знамя',
  tournamentDate: '2026-12-18',
}
const results = { champion: 'РФОИ', totalMatches: 18, totalGoals: 33 }

describe('страница результатов турнира', () => {
  it('показывает формат, площадку и дату даже для стандартного названия', () => {
    const seo = tournamentArchiveSeo(tournament, results)
    expect(seo.title).toBe('Турнир по футболу 5×5 в Раменском — Красное Знамя, 18.12.2026 | РФОИ')
    expect(seo.url).toBe(`https://rfoi.ru/tournaments/${tournament.id}`)
    expect(seo.description).toContain('Победитель — «РФОИ». 18 матчей, 33 гола.')
    const [breadcrumbs, event] = seo.scripts.map(script => JSON.parse(script.innerHTML))
    expect(breadcrumbs.itemListElement[2]).toMatchObject({ name: '18.12.2026', item: seo.url })
    expect(event).toMatchObject({
      '@type': 'SportsEvent',
      startDate: '2026-12-18',
      endDate: '2026-12-18',
      location: { name: 'Красное Знамя', address: { streetAddress: 'ул. Воровского, 4А' } },
      url: seo.url,
    })
  })

  it('различает даты, форматы и площадки и учитывает исправления результатов', () => {
    const variants = [
      tournament,
      { ...tournament, tournamentDate: '2026-12-11' },
      { ...tournament, formatLabel: 'Турнир 8х8' },
      { ...tournament, venueLabel: 'Профилакторий' },
      { ...tournament, sameDayNumber: 2 },
    ].map(t => tournamentArchiveSeo(t, results))
    expect(new Set(variants.map(v => v.title)).size).toBe(variants.length)
    expect(new Set(variants.map(v => v.description)).size).toBe(variants.length)
    const edited = tournamentArchiveSeo(
      { ...tournament, formatLabel: 'Рейтинговая игра 5x5', venueLabel: 'Профилакторий' },
      { champion: 'Синие', totalMatches: 1, totalGoals: 11 },
    )
    expect(edited.title).toContain('Футбол 5×5 в Раменском')
    expect(edited.description).toContain('Рейтинговая игра 5×5')
    expect(edited.description).toContain('Победитель — «Синие». 1 матч, 11 голов.')
  })

  it('сохраняет собственное название и безопасно передаёт текст в JSON-LD', () => {
    const name = 'Кубок </script> «Зима»'
    const seo = tournamentArchiveSeo({ ...tournament, tournamentName: name, formatLabel: 'Турнир 5x5 - зал' }, results)
    expect(seo.title).toContain(name)
    expect(seo.heading).toContain('5×5 в зале')
    const script = seo.scripts[1]!.innerHTML
    expect(script).not.toContain('</script>')
    expect(JSON.parse(script).name).toContain(name)
  })

  it('не выдумывает дату, площадку и победителя при неполных данных', () => {
    const seo = tournamentArchiveSeo(
      { ...tournament, tournamentDate: '', formatLabel: '', venueLabel: '' },
      { champion: '', totalMatches: 2, totalGoals: 0 },
    )
    expect(seo.title).toBe('Турнир по футболу в Раменском | РФОИ')
    expect(seo.description).toContain('2 матча, 0 голов.')
    expect(seo.description).not.toContain('Победитель')
    expect(seo.scripts).toHaveLength(1)
  })
})
