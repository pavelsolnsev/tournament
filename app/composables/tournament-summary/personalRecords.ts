import { recordStats, teamRecordStats, type RecordHolders, type RecordImprovement } from '~/types/tournamentRecords'
import type { SummaryParams } from './types'

export const playerRecordLabels = { goals: 'Голы', assists: 'Передачи', saves: 'Сейвы', goalContributions: 'Гол + пас' }
export const teamRecordLabels = { wins: 'Победы', points: 'Очки', goalsFor: 'Голы', goalDiff: 'Разница мячей' }

export function recordImprovement(label: string, previous?: number, value?: number): RecordImprovement | undefined {
  if (previous === undefined || value === undefined || !Number.isFinite(value) || value <= previous) return
  return { label, previous, value }
}

export function mvpRecordImprovement(mvpId: number | undefined, { best, counts }: NonNullable<SummaryParams['previousRecords']>['mvp']) {
  if (mvpId === undefined || best <= 0) return
  return recordImprovement('MVP', best, (counts[mvpId] ?? 0) + 1)
}

function recordImprovements<Id, Stat extends keyof RecordHolders>(
  rows: readonly { id: Id; values: Record<Stat, number> }[],
  stats: readonly Stat[],
  previous: Partial<Record<Stat, number>>,
  labels: Record<Stat, string>,
  holders?: RecordHolders,
) {
  const records = new Map<Id, RecordImprovement[]>()
  for (const stat of stats) {
    const before = previous[stat]
    if (before === undefined) continue
    const best = rows.reduce((max, row) => {
      const value = row.values[stat]
      return Number.isFinite(value) ? Math.max(max, value) : max
    }, before)
    const improvement = recordImprovement(labels[stat], before, best)
    if (!improvement) continue
    if (holders?.[stat]?.length) improvement.previousHolders = holders[stat]
    for (const row of rows) {
      if (row.values[stat] !== best) continue
      const improvements = records.get(row.id) ?? []
      improvements.push(improvement)
      records.set(row.id, improvements)
    }
  }
  return records
}

export function personalRecords({ players, aggregatePlayerStats, previousRecords }: SummaryParams, mvpId?: number) {
  if (!previousRecords) return []
  const rows = players.flatMap(player => {
    const stats = aggregatePlayerStats[player.id]
    if (!stats) return []
    const { goals = 0, assists = 0, saves = 0 } = stats
    return [{ id: player.id, values: { goals, assists, saves, goalContributions: goals + assists } }]
  })
  const records = recordImprovements(rows, recordStats, previousRecords.players, playerRecordLabels, previousRecords.holders)

  const mvp = mvpRecordImprovement(mvpId, previousRecords.mvp)
  if (mvp && mvpId !== undefined) {
    if (previousRecords.holders?.mvp?.length) mvp.previousHolders = previousRecords.holders.mvp
    const improvements = records.get(mvpId) ?? []
    improvements.push(mvp)
    records.set(mvpId, improvements)
  }

  return players.flatMap(player => {
    const improvements = records.get(player.id)
    return improvements ? [{ player, improvements }] : []
  }).sort((a, b) => b.improvements.length - a.improvements.length)
}

export function teamPersonalRecords({ standingsRows, previousRecords }: SummaryParams) {
  if (!previousRecords) return []
  const rows = standingsRows.filter(row => row.played > 0 && row.teamName.trim())
  const records = recordImprovements(
    rows.map(row => ({ id: row.teamName, values: row })), teamRecordStats,
    previousRecords.teams, teamRecordLabels, previousRecords.holders,
  )
  return [...records].map(([teamName, improvements]) => ({ teamName, improvements }))
}
