// Статусы матча — три состояния жизненного цикла: ожидание → идёт → завершён.
// upcoming: матч запланирован, команды ещё не выбраны.
// live: обе команды выбраны, матч идёт прямо сейчас.
// finished: турнир завершён (нажали «Завершить турнир»).
export type MatchStatus = 'upcoming' | 'live' | 'finished'

export interface Player {
  id: number
  name: string
  username: string | null
  injured?: boolean
  /** Имя файла в public/player-photos/ (например ivan.jpg); null — показываем инициалы. */
  photo?: string | null
  rating?: number | null
  /** Стрелка прогресса рейтинга после последнего обновления базы: 1 — вырос, -1 — упал, 0 — без изменений (ведёт сайт rfoi). */
  ratingTrend?: number | null
  /** Сколько игр сыграно — для топа рейтинга (новичков без игр не показываем). */
  gamesPlayed?: number | null
  wins?: number | null
  draws?: number | null
  losses?: number | null
  goals?: number | null
  assists?: number | null
  saves?: number | null
  mvp?: number | null
  // Накопленная дельта рейтинга за текущий турнир — считается на клиенте, не хранится в БД.
  ratingDelta?: number
}

export interface Team {
  id: number
  name: string
}

export interface TeamStanding extends Team {
  avatar?: string | null
  tournament_count: number
  trophies: number
  points: number
  wins: number
  draws: number
  losses: number
  goals_scored: number
  goals_conceded: number
  goal_difference: number
}
