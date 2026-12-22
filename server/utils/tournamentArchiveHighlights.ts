import type { ArchiveListRow } from '../../app/composables/tournamentsArchiveTypes'
import type { TournamentArchiveSnapshot } from '../../app/types/tournamentArchive'
import { recordStats, teamRecordStats, type PreviousTournamentRecords } from '../../app/types/tournamentRecords'
import { mvpRecordImprovement, playerRecordLabels, recordImprovement, teamRecordLabels } from '../../app/composables/tournament-summary/personalRecords'
import { withPlural } from '../../app/utils/tournamentSummaryPlurals'
import type { TournamentHistoryEntry } from './tournamentPersonalHistory'

export function tournamentArchiveHighlights(
  event: TournamentHistoryEntry,
  previous: PreviousTournamentRecords,
  standings: TournamentArchiveSnapshot['standingsRows'],
): ArchiveListRow['highlights'] {
  const records = [
    ...recordStats.map(stat => recordImprovement(playerRecordLabels[stat], previous.players[stat], event.playerBests[stat])),
    mvpRecordImprovement(event.mvpId, previous.mvp),
    ...teamRecordStats.map(stat => recordImprovement(
      stat === 'goalsFor' ? 'Голы команды' : teamRecordLabels[stat],
      previous.teams[stat],
      event.teamBests[stat],
    )),
  ].filter(record => record !== undefined)

  const highlights: ArchiveListRow['highlights'] = []
  const first = records[0]
  if (first) {
    highlights.push({
      kind: 'record',
      label: records.length === 1 ? 'Новый рекорд' : withPlural(records.length, 'новый рекорд', 'новых рекорда', 'новых рекордов'),
      detail: `${first.label} ${first.previous} → ${first.value}`,
    })
  }

  const champion = standings.find(row => row.place === 1 && row.played > 0)
  const runnerUp = standings.find(row => row.place === 2 && row.played > 0)
  if (champion && runnerUp && Number.isFinite(champion.points) && champion.points === runnerUp.points) {
    highlights.push({
      kind: 'title-tiebreak',
      label: 'Титул по дополнительным показателям',
      detail: `У лидеров по ${withPlural(champion.points, 'очку', 'очка', 'очков')}`,
    })
  }
  return highlights
}
