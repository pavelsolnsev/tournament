import { shallowRef } from 'vue'
import type { StandingsRow } from '~/components/organisms/standings/Table.vue'
import { resortStandings, updateStandingsForTeam } from '~/composables/tournament-standings/standings'
import type { PlayedMatch } from '~/composables/tournament-standings/types'

export function buildTitleRace(standings: StandingsRow[], matches: PlayedMatch[]) {
  if (standings.length < 2 || !matches.length) return []
  const rows = shallowRef(standings.map(({ teamName }) => ({
    teamName, place: 0, played: 0, wins: 0, draws: 0, losses: 0, goalsFor: 0, goalsAgainst: 0, goalDiff: 0, points: 0,
  })))
  const played: PlayedMatch[] = []
  const form = new Map<string, string[]>()
  function record(team: string, scored: number, conceded: number) {
    updateStandingsForTeam(rows, team, scored, conceded)
    const result = scored === conceded ? 'Н' : scored > conceded ? 'В' : 'П'
    form.set(team, [...(form.get(team) ?? []).slice(-4), result])
  }
  return matches.map((match, index) => {
    played.push(match)
    record(match.homeTeam, match.homeGoals, match.awayGoals)
    record(match.awayTeam, match.awayGoals, match.homeGoals)
    resortStandings(rows, played)
    const table = index === matches.length - 1 ? [...standings].sort((a, b) => a.place - b.place) : rows.value
    return {
      match,
      table: table.map(({ teamName, place, points }) => ({ teamName, place, points, form: form.get(teamName) ?? [] })),
    }
  })
}

export type TitleRace = ReturnType<typeof buildTitleRace>
