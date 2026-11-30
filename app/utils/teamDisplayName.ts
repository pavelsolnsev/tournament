// Имя команды для показа. Авто-команды из распределения по рейтингу называются «Команда 1»,
// «Команда 2» и так далее, а логотипа у них нет — вместо него цветной маркер.
// Такую команду показываем по её цвету: 🔵 Синие вместо 🔵 Команда 2.
import { normalizeTeamName } from './teamNames'

/** Авто-имя из распределения по рейтингу. */
const AUTO_TEAM_NAME_RE = /^команда\s*\d+$/i

/** Порядок совпадает с teamMarkers в useTeamColors: 🔴 🔵 🟢 🟡 ⚪ ⚫ 🟠. */
export const TEAM_COLOR_NAMES = ['Красные', 'Синие', 'Зелёные', 'Жёлтые', 'Белые', 'Чёрные', 'Оранжевые'] as const

const TEAM_PLACEHOLDER = /^(?:команда|team)(?:\s*[№#.-]?\s*\d+|\s+[а-яa-z])?$/u
const COLOR_MARKERS = /[🔴🔵🟢🟡⚪⚫🟠🟣🟤🔶🔷🟥🟦🟩🟨⬜⬛🟧🟪🟫]\uFE0F?/gu
const COLOR_LABELS = new Set([
  ...TEAM_COLOR_NAMES.map(name => name.toLowerCase().replaceAll('ё', 'е')),
  'красный', 'красная', 'синий', 'синяя', 'зеленый', 'зеленая',
  'желтый', 'желтая', 'белый', 'белая', 'черный', 'черная', 'оранжевый', 'оранжевая',
  'голубые', 'голубой', 'голубая', 'фиолетовые', 'фиолетовый', 'фиолетовая',
  'розовые', 'розовый', 'розовая', 'серые', 'серый', 'серая', 'коричневые', 'коричневый', 'коричневая',
  'бирюзовые', 'бирюзовый', 'бирюзовая', 'салатовые', 'салатовый', 'салатовая',
  'бордовые', 'бордовый', 'бордовая', 'лиловые', 'лиловый', 'лиловая',
  'пурпурные', 'пурпурный', 'пурпурная', 'бежевые', 'бежевый', 'бежевая',
  'red', 'blue', 'green', 'yellow', 'white', 'black', 'orange', 'purple', 'pink', 'gray', 'grey', 'brown',
])

export function isTemporaryTeamName(name: string): boolean {
  const label = normalizeTeamName(name.normalize('NFC').replace(COLOR_MARKERS, ''))
    .replace(/^["«]|["»]$/gu, '').trim().toLowerCase().replaceAll('ё', 'е')
  if (!label || TEAM_PLACEHOLDER.test(label)) return true
  const color = label.replace(/^(?:команда|team)\s+|\s+(?:команда|team)$/gu, '')
  return COLOR_LABELS.has(color)
}

/** Эмодзи-маркер → цвет, когда под рукой только он (маркер уже посчитан для картинки). */
const COLOR_NAME_BY_MARKER: Record<string, string> = {
  '🔴': 'Красные',
  '🔵': 'Синие',
  '🟢': 'Зелёные',
  '🟡': 'Жёлтые',
  '⚪': 'Белые',
  '⚫': 'Чёрные',
  '🟠': 'Оранжевые',
}

/** Команда названа автоматически при распределении по рейтингу. */
export function isAutoTeamName(name: string): boolean {
  return AUTO_TEAM_NAME_RE.test(normalizeTeamName(String(name ?? '')))
}

/** Подпись команды: авто-команду зовём по цвету, у остальных имя оставляем как есть. */
export function teamDisplayName(name: string, colorIndex: number | null | undefined): string {
  const raw = normalizeTeamName(String(name ?? ''))
  if (!raw || !isAutoTeamName(raw)) return raw
  // Индекса нет — цвет неизвестен, оставляем имя как есть (Number(null) дал бы 0 и «Красные»).
  if (colorIndex == null) return raw
  const idx = Math.floor(Number(colorIndex))
  if (!Number.isFinite(idx) || idx < 0 || idx >= TEAM_COLOR_NAMES.length) return raw
  return TEAM_COLOR_NAMES[idx] ?? raw
}

/** То же самое, но по эмодзи-маркеру — им удобно пользоваться там, где маркер уже посчитан. */
export function teamDisplayNameByMarker(name: string, marker: string): string {
  const raw = normalizeTeamName(String(name ?? ''))
  if (!raw || !isAutoTeamName(raw)) return raw
  return COLOR_NAME_BY_MARKER[String(marker ?? '').trim()] ?? raw
}
