import { readVkListLink } from '../../utils/readVkListLink'
import { readVkListClosePending } from '../../utils/vkListCloseRequest'
import { readTournamentStateRow } from '../../utils/tournamentPaidPlayers'
import { openGameListing } from '../../utils/openGame'

export default defineEventHandler(async (event) => {
  setResponseHeader(event, 'Cache-Control', 'no-store')
  const link = await readVkListLink()
  if (!link?.openGame || link.peerId !== Number(useRuntimeConfig(event).public.vkDefaultPeerId)) return { game: null }
  const [row, closing] = await Promise.all([readTournamentStateRow(), readVkListClosePending()])
  return { game: closing ? null : openGameListing(link.openGame, row?.json, Date.now()) }
})
