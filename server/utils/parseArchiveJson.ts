export function parseArchiveJson<T>(raw: string | Buffer | object | null | undefined): T | null {
  if (raw == null) return null
  if (typeof raw === 'object' && !Buffer.isBuffer(raw)) return raw as T
  const text = Buffer.isBuffer(raw) ? raw.toString('utf8') : String(raw)
  if (!text.trim()) return null
  try {
    return JSON.parse(text) as T
  } catch {
    return null
  }
}
