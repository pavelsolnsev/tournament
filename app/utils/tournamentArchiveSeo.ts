import type { TournamentArchiveApiResponse } from '~/types/tournamentArchive'
import { SITE_ORIGIN, tournamentUrl } from './siteOrigin'
import { pluralGoals, withPlural } from './tournamentSummaryPlurals'

type Tournament = Pick<TournamentArchiveApiResponse, 'id' | 'tournamentName' | 'tournamentDate' | 'venueLabel' | 'formatLabel' | 'sameDayNumber'>
type Results = { champion: string, totalMatches: number, totalGoals: number }

const venueAddresses = new Map([
  ['Красное Знамя', 'ул. Воровского, 4А'],
  ['Профилакторий', 'ул. Махова, 18'],
])

function formatLabel(label: string) {
  return label.trim().replace(/(\d)\s*[xх×]\s*(\d)/gi, '$1×$2').replace(/\s*[-–—]\s*зал$/i, ' в зале')
}

export function tournamentArchiveSeo(t: Tournament, results: Results) {
  const url = tournamentUrl(t.id)
  const venue = t.venueLabel.trim()
  const format = formatLabel(t.formatLabel)
  const name = formatLabel(t.tournamentName)
  const customName = name && !/^турнир$/i.test(name) && name !== format ? name : ''
  const label = [customName, format].filter(Boolean).join(' · ') || 'Турнир'
  const date = t.tournamentDate?.match(/^(\d{4})-(\d{2})-(\d{2})$/)
  const suffix = t.sameDayNumber && t.sameDayNumber > 1 ? ` (№ ${t.sameDayNumber})` : ''
  const day = date ? `${date[3]}.${date[2]}.${date[1]}${suffix}` : ''
  const game = label.replace(/^Турнир(?= |$)/i, 'Турнир по футболу').replace(/^Рейтинговая игра(?= |$)/i, 'Футбол')
  const heading = customName ? label : `${game} в Раменском`
  const details = [venue, day].filter(Boolean).join(', ')
  const title = [heading, details].filter(Boolean).join(' — ') + ' | РФОИ'
  const matches = withPlural(results.totalMatches, 'матч', 'матча', 'матчей')
  const summary = [
    results.champion && `Победитель — «${results.champion}».`,
    `${matches}, ${pluralGoals(results.totalGoals)}.`,
  ].filter(Boolean).join(' ')
  const description = [
    `${label}${venue ? ` на площадке «${venue}»` : ''} в Раменском${day ? `, ${day}` : ''}.`,
    summary,
    'Итоговая таблица и статистика игроков РФОИ.',
  ].join(' ')
  const breadcrumb = day || label
  const breadcrumbs = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Главная', item: `${SITE_ORIGIN}/` },
      { '@type': 'ListItem', position: 2, name: 'Архив турниров', item: `${SITE_ORIGIN}/tournaments` },
      { '@type': 'ListItem', position: 3, name: breadcrumb, item: url },
    ],
  }
  const event = date && venue ? {
    '@context': 'https://schema.org',
    '@type': 'SportsEvent',
    name: label,
    startDate: t.tournamentDate,
    endDate: t.tournamentDate,
    url,
    sport: 'Футбол',
    description: summary,
    image: `${SITE_ORIGIN}/social-rfoi-wide.jpg`,
    location: {
      '@type': 'Place',
      name: venue,
      address: {
        '@type': 'PostalAddress',
        streetAddress: venueAddresses.get(venue),
        addressLocality: 'Раменское',
        addressRegion: 'Московская область',
        addressCountry: 'RU',
      },
    },
    organizer: {
      '@type': 'SportsOrganization',
      name: 'Раменское Футбол Открытые Игры',
      url: SITE_ORIGIN,
    },
  } : null
  const scripts = [breadcrumbs, event].filter(Boolean).map(data => ({
    type: 'application/ld+json',
    innerHTML: JSON.stringify(data).replace(/</g, '\\u003c'),
  }))
  return { title, heading, breadcrumb, description, url, scripts }
}
