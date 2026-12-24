import { SITE_ORIGIN, tournamentUrl } from '../../app/utils/siteOrigin'
import { queryWithRetry } from './db'

const publicPaths = ['/', '/info', '/players', '/tournaments', '/teams', '/partners']

export async function publicSitemap(): Promise<string> {
  const rows = await queryWithRetry<{ id: string }[]>(
    `SELECT id FROM tournament_archives
     WHERE JSON_VALID(snapshot)
       AND JSON_TYPE(JSON_EXTRACT(snapshot, '$.playedMatchesList[0]')) = 'OBJECT'
       AND JSON_TYPE(JSON_EXTRACT(snapshot, '$.standingsRows[0]')) = 'OBJECT'
     ORDER BY tournament_date DESC, created_at DESC, id`,
  )

  const urls = new Set(publicPaths.map(path => SITE_ORIGIN + path))
  for (const { id } of rows) {
    if (/^[a-z0-9_-]+$/i.test(id)) urls.add(tournamentUrl(id))
  }

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...Array.from(urls, url => `  <url><loc>${url}</loc></url>`),
    '</urlset>',
    '',
  ].join('\n')
}
