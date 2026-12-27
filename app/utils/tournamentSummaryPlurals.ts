export function withPlural(n: number, one: string, few: string, many: string): string {
  const last = n % 10
  const teens = n % 100 >= 11 && n % 100 <= 14
  const label = teens ? many : last === 1 ? one : last >= 2 && last <= 4 ? few : many
  return `${n} ${label}`
}

export function recordCountLabel(count: number) {
  return count === 1 ? 'Рекорд' : withPlural(count, 'рекорд', 'рекорда', 'рекордов')
}

/** Simple10: Подпись количества голов для карточки «Бомбардир». */
export function pluralGoals(n: number): string {
  return withPlural(n, 'гол', 'гола', 'голов')
}

/** Simple10: Подпись для «Ассистент». */
export function pluralAssists(n: number): string {
  return withPlural(n, 'передача', 'передачи', 'передач')
}

/** Simple10: Подпись для «Вратарь». */
export function pluralSaves(n: number): string {
  return withPlural(n, 'сейв', 'сейва', 'сейвов')
}
