import { SITE_ORIGIN } from '../../app/utils/siteOrigin'

const legacyTournamentHost = 'tournament.pavelsolntsev.ru'
const publicPagePath = /^\/(?:info|players|teams|partners|tournaments(?:\/[^/]+)?)?\/?$/i

export default defineEventHandler((event) => {
  const host = event.node.req.headers.host ?? ''

  if (process.env.NODE_ENV === 'production') {
    const hostname = host.toLowerCase().split(':')[0]
    if (hostname !== legacyTournamentHost || (event.method !== 'GET' && event.method !== 'HEAD')) return

    const { pathname, search } = getRequestURL(event)
    if (publicPagePath.test(pathname)) return sendRedirect(event, `${SITE_ORIGIN}${pathname}${search}`, 301)
    return
  }

  // Redirect 127.0.0.1 → localhost (keep port).
  if (host.startsWith('127.0.0.1')) {
    const [, port] = host.split(':')
    const targetHost = port ? `localhost:${port}` : 'localhost'
    const url = getRequestURL(event)
    const location = `${url.protocol}//${targetHost}${url.pathname}${url.search}`

    setResponseStatus(event, 307)
    setHeader(event, 'location', location)
    return 'Redirecting...'
  }
})

