export const openGameVenues = {
  kz: { name: 'Красное Знамя', address: 'ул. Воровского, 4А', map: 'https://yandex.ru/maps/-/CLuPMJ3L' },
  prof: { name: 'Профилакторий', address: 'ул. Махова, 18', map: 'https://yandex.ru/maps/-/CHfBZ-mH' },
  saturn: { name: 'Сатурн', address: 'ул. Народное Имение, 6А', map: 'https://yandex.ru/maps/-/CLBZ4H~9' },
} as const

export type OpenGame = {
  venue: keyof typeof openGameVenues
  startsAt: string
  price: number
}

export type OpenGameListing = OpenGame & { available: number | null }
