interface SiteSection {
  to: string
  label: string
  compactLabel?: string
  icon: string
}

export const SITE_SECTIONS: SiteSection[] = [
  { to: '/players', label: 'Таблица игроков', compactLabel: 'Игроки', icon: 'M4 20V10h4v10m2 0V4h4v16m2 0v-7h4v7M2 20h20' },
  { to: '/teams', label: 'Таблица команд', compactLabel: 'Команды', icon: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m20 0v-2a4 4 0 0 0-3-4m-2-7a4 4 0 0 1 0 6M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z' },
  { to: '/tournaments', label: 'Список турниров', compactLabel: 'Турниры', icon: 'M8 21h8m-4-5v5M7 4h10v6a5 5 0 0 1-10 0V4Zm0 2H3v2a4 4 0 0 0 4 4m10-6h4v2a4 4 0 0 1-4 4' },
  { to: '/partners', label: 'Партнёры', icon: 'M8 11l3 3a2 2 0 0 0 3 0l4-4m-6-3-4-2-6 5 5 7 3 1m2-11 4-2 6 5-5 7-4 2-4-2' },
  { to: '/info', label: 'Информация', icon: 'M12 11v5m0-8h.01M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z' },
]

export function findSiteSection(path: string) {
  return SITE_SECTIONS.find(section => path === section.to)
    ?? SITE_SECTIONS.find(section => path.startsWith(`${section.to}/`))
}
