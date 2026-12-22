import { isTemporaryTeamName } from './teamDisplayName'
import { normalizeTeamName } from './teamNames'

export function teamRecordKey(name: string) {
  return isTemporaryTeamName(name) ? '' : normalizeTeamName(name.normalize('NFC')).toLowerCase()
}
