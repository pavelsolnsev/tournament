import { recordStats, teamRecordStats } from '~/types/tournamentRecords'
import { teamRecordKey } from '~/utils/teamRecordKey'
import type { SummaryParams } from './types'

const labels = { goals: 'Голы', assists: 'Передачи', saves: 'Сейвы', goalContributions: 'Гол + пас' }

export function personalRecords(params: SummaryParams, mvpId?: number) {
  const { players, assignmentByPlayerId, aggregatePlayerStats, playerHistory } = params
  const teams = new Set(params.standingsRows.filter(row => row.played > 0).map(row => row.teamName))
  return players.flatMap(player => {
    const before = playerHistory?.[player.id]
    if (!before?.tournaments || !teams.has(assignmentByPlayerId[player.id] ?? '')) return []
    const { goals = 0, assists = 0, saves = 0 } = aggregatePlayerStats[player.id] ?? {}
    const current = { goals, assists, saves, goalContributions: goals + assists }
    const improvements = recordStats.filter(key => current[key] > before[key]).map(key => ({
      label: labels[key], previous: before[key], value: current[key],
    }))
    const milestones: string[] = []
    if (mvpId === player.id && !before.wasMvp) milestones.push('Впервые MVP турнира')
    const goalMark = Math.floor((before.totalGoals + goals) / 100) * 100
    if (goalMark > before.totalGoals) milestones.push(`${goalMark}-й гол`)
    const count = before.tournaments + 1
    if (count % 50 === 0) milestones.push(`${count}-й турнир`)
    return improvements.length || milestones.length ? [{ player, improvements, milestones }] : []
  }).sort((a, b) => b.milestones.length - a.milestones.length || b.improvements.length - a.improvements.length)
}

const teamLabels = { wins: 'Победы', points: 'Очки', goalsFor: 'Голы', goalDiff: 'Разница мячей' }

export function teamPersonalRecords({ standingsRows, teamHistory }: SummaryParams) {
  if (!teamHistory) return []

  return standingsRows.flatMap(row => {
    const key = teamRecordKey(row.teamName)
    if (!key || !(row.played > 0) || !Object.hasOwn(teamHistory, key)) return []
    const before = teamHistory[key]!
    const improvements = teamRecordStats.filter(stat => row[stat] > before[stat]).map(stat => ({
      label: teamLabels[stat], previous: before[stat], value: row[stat],
    }))
    const milestones = row.place === 1 && !before.wasChampion ? ['Первое чемпионство'] : []
    return improvements.length || milestones.length ? [{ teamName: row.teamName, improvements, milestones }] : []
  })
}
