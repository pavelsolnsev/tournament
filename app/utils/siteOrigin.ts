export const SITE_ORIGIN = 'https://rfoi.ru'

export function tournamentUrl(id: string): string {
  return `${SITE_ORIGIN}/tournaments/${encodeURIComponent(id)}`
}
