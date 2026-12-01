const neutral = 'text-slate-800 dark:text-slate-100'
const tones = {
  win: 'text-[#047857] dark:text-[#10b981]',
  draw: 'text-[#92400e] dark:text-[#fb923c]',
  loss: 'text-[#b91c1c] dark:text-[#ef4444]',
  games: 'text-[#237243] dark:text-[#6ee7b7]',
  goals: 'text-[#6d28d9] dark:text-[#a78bfa]',
  assists: 'text-blue-700 dark:text-blue-400',
  saves: 'text-[#be185d] dark:text-[#f472b6]',
  award: 'text-[#854d0e] dark:text-[#ffd700]',
  rating: 'text-[#0e7490] dark:text-[#00bcd4]',
  neutral,
}

const fields = {
  gamesPlayed: { icon: 'pitch', tone: 'games' },
  tournament_count: { icon: 'calendar', tone: 'games' },
  wins: { icon: 'trophy', tone: 'win' },
  draws: { icon: 'handshake', tone: 'draw' },
  losses: { icon: 'loss', tone: 'loss' },
  goals: { icon: 'ball', tone: 'goals' },
  goals_scored: { icon: 'ball', tone: 'goals' },
  goals_conceded: { icon: 'conceded', tone: 'loss' },
  goal_difference: { icon: 'difference', tone: 'neutral' },
  assists: { icon: 'pass', tone: 'assists' },
  saves: { icon: 'shield', tone: 'saves' },
  mvp: { icon: 'star', tone: 'award' },
  trophies: { icon: 'trophy', tone: 'award' },
  rating: { icon: 'chart', tone: 'rating' },
  points: { icon: 'chart', tone: 'rating' },
} as const

export type RankingStatKey = keyof typeof fields
export type RankingStatIcon = (typeof fields)[RankingStatKey]['icon']

export const wideRankingColumnClass = 'hidden min-[431px]:table-cell'

const accentedValues = new Set<RankingStatKey>(['wins', 'draws', 'losses', 'mvp', 'trophies', 'rating', 'points'])

export function rankingTableStatClass(key: RankingStatKey) {
  return accentedValues.has(key) ? ['font-semibold', tones[fields[key].tone]] : neutral
}

export function rankingStatAppearance(key: RankingStatKey) {
  const { icon, tone } = fields[key]
  return { icon, iconColor: tones[tone], valueColor: accentedValues.has(key) ? tones[tone] : neutral }
}
