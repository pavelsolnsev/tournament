import type { ArchiveListRow } from '../../app/composables/tournamentsArchiveTypes'
import type { TournamentArchiveSnapshot } from '../../app/types/tournamentArchive'
import { recordStats, teamRecordStats, type PreviousTournamentRecords, type RecordHolders, type RecordImprovement } from '../../app/types/tournamentRecords'
import { mvpRecordImprovement, playerRecordLabels, recordImprovement, teamRecordLabels } from '../../app/composables/tournament-summary/personalRecords'
import { recordCountLabel, withPlural } from '../../app/utils/tournamentSummaryPlurals'
import type { TournamentHistoryEntry } from './tournamentPersonalHistory'
import { aggregateHeadToHeadPair } from '../../app/composables/tournament-standings/standings'
import { teamDisplayName } from '../../app/utils/teamDisplayName'
import { resolveTeamColorIndexFor } from '../../app/utils/teamNames'

type StandingsRow = TournamentArchiveSnapshot['standingsRows'][number]

function titleDecider(first: StandingsRow, second: StandingsRow, matches: TournamentArchiveSnapshot['playedMatchesList']) {
  const { ptsA, ptsB, gfA, gfB } = aggregateHeadToHeadPair(first.teamName, second.teamName, matches)
  if (ptsA !== ptsB) return ptsA > ptsB ? `по очкам в личных встречах (${ptsA} против ${ptsB})` : ''
  if (gfA !== gfB) return gfA > gfB ? `по разнице мячей в личных встречах (${gfA}:${gfB})` : ''
  if (first.goalDiff !== second.goalDiff) {
    const signed = (n: number) => n > 0 ? `+${n}` : String(n)
    return first.goalDiff > second.goalDiff ? `по разнице мячей (${signed(first.goalDiff)} против ${signed(second.goalDiff)})` : ''
  }
  if (first.goalsFor > second.goalsFor) return `по забитым мячам (${first.goalsFor} против ${second.goalsFor})`
  return ''
}

export function tournamentArchiveHighlights(
  event: TournamentHistoryEntry,
  previous: PreviousTournamentRecords,
  standings: TournamentArchiveSnapshot['standingsRows'],
  matches: TournamentArchiveSnapshot['playedMatchesList'] = [],
  teamColors: Record<string, number> = {},
): ArchiveListRow['highlights'] {
  const records: (RecordImprovement & { holders: string[] })[] = []
  function add(stat: keyof RecordHolders, improvement?: RecordImprovement) {
    if (!improvement) return
    records.push({ ...improvement, previousHolders: previous.holders?.[stat], holders: event.holders[stat] ?? [] })
  }
  for (const stat of recordStats) {
    add(stat, recordImprovement(playerRecordLabels[stat], previous.players[stat], event.playerBests[stat]))
  }
  add('mvp', mvpRecordImprovement(event.mvpId, previous.mvp))
  for (const stat of teamRecordStats) {
    add(stat, recordImprovement(
      stat === 'goalsFor' ? 'Голы команды' : teamRecordLabels[stat],
      previous.teams[stat],
      event.teamBests[stat],
    ))
  }

  const highlights: ArchiveListRow['highlights'] = []
  const first = records[0]
  if (first) {
    highlights.push({
      kind: 'record',
      label: recordCountLabel(records.length),
      record: first,
    })
  }

  const champion = standings.find(row => row.place === 1 && row.played > 0)
  const runnerUp = standings.find(row => row.place === 2 && row.played > 0)
  if (champion && runnerUp && Number.isFinite(champion.points) && champion.points === runnerUp.points) {
    const name = (row: StandingsRow) => teamDisplayName(
      row.teamName, resolveTeamColorIndexFor(row.teamName, teamColors, standings, matches),
    )
    const points = withPlural(champion.points, 'очку', 'очка', 'очков')
    const winner = name(champion)
    const reason = titleDecider(champion, runnerUp, matches)
    highlights.push({
      kind: 'title-tiebreak',
      label: `«${winner}» и «${name(runnerUp)}» набрали по ${points}.`,
      detail: reason ? `«${winner}» на первом месте ${reason}.` : `Чемпион «${winner}».`,
    })
  }
  return highlights
}
