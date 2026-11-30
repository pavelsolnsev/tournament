export type MonthlyMvpPlayer = {
  id: number
  name: string
  photo: string | null
  goals: number
  assists: number
  saves: number
  tournaments: number
  points: number
}

export type MonthlyMvp = {
  month: string
  hasTournaments: boolean
  player: MonthlyMvpPlayer | null
}
