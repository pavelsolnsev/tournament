import type { H3Event } from 'h3'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { queryWithRetry } from '../server/utils/db'

vi.mock('../server/utils/db', () => ({ queryWithRetry: vi.fn() }))

const baseUrls = ['/', '/info', '/players', '/tournaments', '/teams', '/partners'].map(path => 'https://rfoi.ru' + path)
const id = '33b453b3-ab20-4135-8233-6fc6adde15c6'

async function setup() {
  const headers = vi.fn()
  vi.stubGlobal('defineEventHandler', (handler: unknown) => handler)
  vi.stubGlobal('setResponseHeader', headers)
  vi.stubGlobal('createError', (error: unknown) => error)
  const { default: sitemap } = await import('../server/routes/sitemap.xml.get')
  const event = {} as H3Event
  return { headers, event, get: () => sitemap(event) }
}

function urls(xml: string) {
  const doc = new DOMParser().parseFromString(xml, 'application/xml')
  expect(doc.documentElement.localName).toBe('urlset')
  expect(doc.documentElement.namespaceURI).toBe('http://www.sitemaps.org/schemas/sitemap/0.9')
  return Array.from(doc.getElementsByTagName('loc'), loc => loc.textContent)
}

afterEach(() => {
  vi.restoreAllMocks()
  vi.resetAllMocks()
  vi.unstubAllGlobals()
})

describe('публичная карта сайта', () => {
  it('обновляется при появлении и удалении турнира и сохраняет основные страницы', async () => {
    const { get, event, headers } = await setup()
    vi.mocked(queryWithRetry).mockResolvedValueOnce([]).mockResolvedValueOnce([{ id }]).mockResolvedValueOnce([])
    expect(urls(await get())).toEqual(baseUrls)
    expect(headers).toHaveBeenCalledWith(event, 'Content-Type', 'application/xml; charset=utf-8')
    expect(urls(await get())).toEqual([...baseUrls, `https://rfoi.ru/tournaments/${id}`])
    expect(urls(await get())).toEqual(baseUrls)
  })

  it('исключает повторы и посторонние пути', async () => {
    const { get } = await setup()
    vi.mocked(queryWithRetry).mockResolvedValueOnce([{ id }, { id }, { id: '' }, { id: '../' }, { id: 'x?<a>&' }])
    expect(urls(await get())).toEqual([...baseUrls, `https://rfoi.ru/tournaments/${id}`])
  })

  it('при ошибке архива сообщает о временной недоступности карты', async () => {
    const { get, event, headers } = await setup()
    vi.spyOn(console, 'error').mockImplementation(() => {})
    vi.mocked(queryWithRetry).mockRejectedValueOnce(new Error('DB offline'))
    await expect(get()).rejects.toMatchObject({ statusCode: 503 })
    expect(headers).toHaveBeenCalledWith(event, 'Retry-After', 300)
  })
})
