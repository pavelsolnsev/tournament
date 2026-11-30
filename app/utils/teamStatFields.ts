import type { TeamStanding } from '~/types/tournament'

export const teamStatFields = [
  { key: 'trophies', label: 'Троф', compact: 'Тр', title: 'Трофеи' },
  { key: 'tournament_count', label: 'Тур', compact: 'Т', title: 'Турниры' },
  { key: 'wins', label: 'Поб', compact: 'В', title: 'Победы' },
  { key: 'draws', label: 'Нич', compact: 'Н', title: 'Ничьи' },
  { key: 'losses', label: 'Пор', compact: 'П', title: 'Поражения' },
  { key: 'goals_scored', label: 'ЗМ', compact: 'ЗМ', title: 'Забитые мячи' },
  { key: 'goals_conceded', label: 'ПМ', compact: 'ПМ', title: 'Пропущенные мячи' },
  { key: 'goal_difference', label: 'РМ', compact: 'РМ', title: 'Разница мячей' },
  { key: 'points', label: 'Очки', compact: 'О', title: 'Очки' },
] as const

export const teamEditableStats = teamStatFields.filter(field => field.key !== 'goal_difference')

export type TeamFields = Pick<TeamStanding, 'name' | (typeof teamEditableStats)[number]['key']>
