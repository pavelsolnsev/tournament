import { publicSitemap } from '../utils/publicSitemap'

export default defineEventHandler(async (event) => {
  try {
    const xml = await publicSitemap()
    setResponseHeader(event, 'Content-Type', 'application/xml; charset=utf-8')
    setResponseHeader(event, 'Cache-Control', 'no-cache')
    return xml
  } catch (error) {
    console.error('[sitemap]', error)
    setResponseHeader(event, 'Retry-After', 300)
    throw createError({ statusCode: 503, statusMessage: 'Sitemap temporarily unavailable' })
  }
})
