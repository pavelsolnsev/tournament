import type { RowDataPacket } from 'mysql2'
import type { PoolConnection } from 'mysql2/promise'
import { createError } from 'h3'
import { teamMemberValues, type PlayerInjuryEdit, type TeamMemberValues, type TeamRosterEdit, type TeamRosterPlayer } from '../../app/types/teamRoster'
import type { Team } from '../../app/types/tournament'
import { displayPlayerLabelWithoutRating } from '../../app/composables/usePlayerDisplay'
import { queryWithRetry } from './db'
import { isTeamCount, teamRecord } from './teamDirectory'

export const rosterColumns = `tp.player_id AS id, COALESCE(tp.tournament_count, 0) AS tournaments,
  tp.is_captain AS captain, tp.is_main_player AS mainPlayer, tp.main_player_override AS mainPlayerOverride`

interface MemberRow extends RowDataPacket, Omit<TeamMemberValues, 'captain' | 'mainPlayer' | 'mainPlayerOverride'> {
  captain: number | null
  mainPlayer: number | null
  mainPlayerOverride: number | null
}

export interface PublicRosterRow extends MemberRow, Pick<TeamRosterPlayer, 'name' | 'username' | 'photo'> {
  teamId: number
  rating: number | string | null
  injured: number | null
}

let mainPlayerOverrideColumnReady: Promise<void> | undefined

async function addMainPlayerOverrideColumn() {
  const columns = await queryWithRetry<RowDataPacket[]>("SHOW COLUMNS FROM team_players WHERE Field = 'main_player_override'")
  if (columns.length) return
  try {
    await queryWithRetry('ALTER TABLE team_players ADD COLUMN main_player_override TINYINT NULL DEFAULT NULL')
  } catch (error) {
    if ((error as { code?: string }).code !== 'ER_DUP_FIELDNAME') throw error
  }
}

export function ensureMainPlayerOverrideColumn(): Promise<void> {
  return mainPlayerOverrideColumnReady ??= addMainPlayerOverrideColumn().catch(error => {
    mainPlayerOverrideColumnReady = undefined
    throw error
  })
}

export function rosterMember(row: Pick<MemberRow, 'id' | 'tournaments' | 'captain' | 'mainPlayer' | 'mainPlayerOverride'>): TeamMemberValues {
  return teamMemberValues({
    id: row.id, tournaments: row.tournaments, captain: Boolean(row.captain), mainPlayer: Boolean(row.mainPlayer),
    mainPlayerOverride: row.mainPlayerOverride == null ? null : Boolean(row.mainPlayerOverride),
  })
}

function validId(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0
}

function memberValues(values: unknown): TeamMemberValues[] {
  if (!Array.isArray(values)) throw createError({ statusCode: 400 })
  const ids = new Set<number>()
  return values.map(value => {
    if (!teamRecord(value) || !validId(value.id) || ids.has(value.id) || !isTeamCount(value.tournaments) ||
      typeof value.captain !== 'boolean' || typeof value.mainPlayer !== 'boolean' ||
      (value.mainPlayerOverride != null && typeof value.mainPlayerOverride !== 'boolean')) {
      throw createError({ statusCode: 400, data: { message: 'Проверьте данные состава и число турниров.' } })
    }
    const { id, tournaments, captain, mainPlayer, mainPlayerOverride } = value
    ids.add(id)
    return teamMemberValues({ id, tournaments, captain, mainPlayer, mainPlayerOverride })
  }).sort((a, b) => a.id - b.id)
}

export function readTeamRosterEdit(value: unknown, teamId: number): TeamRosterEdit {
  if (!teamRecord(value) || !teamRecord(value.transfers) || (value.outgoing !== undefined && !teamRecord(value.outgoing))) {
    throw createError({ statusCode: 400 })
  }
  const original = memberValues(value.original)
  const members = memberValues(value.members)
  const addedIds = new Set(newRosterMembers(original, members).map(member => member.id))
  const transfers: Record<number, number[]> = {}
  for (const [rawId, teamIds] of Object.entries(value.transfers)) {
    const id = Number(rawId)
    if (!addedIds.has(id) || !Array.isArray(teamIds) || !teamIds.every(validId)) throw createError({ statusCode: 400 })
    transfers[id] = [...new Set<number>(teamIds)].sort((a, b) => a - b)
  }
  const removedIds = new Set(newRosterMembers(members, original).map(member => member.id))
  const outgoing: Record<number, number> = {}
  for (const [rawId, destination] of Object.entries(value.outgoing ?? {})) {
    const id = Number(rawId)
    if (!removedIds.has(id) || !validId(destination) || destination === teamId) throw createError({ statusCode: 400 })
    outgoing[id] = destination
  }
  const injuries = readRosterInjuries(value.injuries, new Set([...members.map(member => member.id), ...Object.keys(outgoing).map(Number)]))
  return { original, members, transfers, outgoing, injuries }
}

function readRosterInjuries(value: unknown, playerIds: Set<number>): Record<number, PlayerInjuryEdit> {
  if (value === undefined) return {}
  if (!teamRecord(value)) throw createError({ statusCode: 400 })
  const injuries: Record<number, PlayerInjuryEdit> = {}
  for (const [rawId, change] of Object.entries(value)) {
    const id = Number(rawId)
    if (!playerIds.has(id) || !teamRecord(change) || typeof change.original !== 'boolean' ||
        typeof change.value !== 'boolean' || change.original === change.value) {
      throw createError({ statusCode: 400 })
    }
    injuries[id] = { original: change.original, value: change.value }
  }
  return injuries
}

function newRosterMembers(original: TeamMemberValues[], members: TeamMemberValues[]) {
  const originalIds = new Set(original.map(member => member.id))
  return members.filter(member => !originalIds.has(member.id))
}

export async function lockRosterPlayers(conn: PoolConnection, edit: TeamRosterEdit) {
  const membershipIds = new Set([
    ...newRosterMembers(edit.original, edit.members).map(member => member.id),
    ...Object.keys(edit.outgoing).map(Number),
  ])
  const ids = [...new Set([...membershipIds, ...Object.keys(edit.injuries ?? {}).map(Number)])]
  if (!ids.length) return []
  const [players] = await conn.query<Array<RowDataPacket & { id: number; name: string; username: string | null }>>(
    'SELECT id, name, username FROM players WHERE id IN (?) ORDER BY id FOR UPDATE', [ids],
  )
  if (players.length !== ids.length) {
    throw createError({ statusCode: 409, data: { message: 'Кого-то из игроков уже нет в базе. Откройте карточку заново.' } })
  }
  return players.filter(player => membershipIds.has(player.id))
}

export async function updateTeamRoster(
  conn: PoolConnection,
  team: Team,
  edit: TeamRosterEdit,
  players: Awaited<ReturnType<typeof lockRosterPlayers>>,
  destinations: Map<number, Team>,
) {
  const [current] = await conn.execute<MemberRow[]>(
    `SELECT ${rosterColumns} FROM team_players tp WHERE tp.team_id = ? ORDER BY tp.player_id FOR UPDATE`, [team.id],
  )
  if (JSON.stringify(current.map(rosterMember)) !== JSON.stringify(edit.original.map(teamMemberValues))) {
    throw createError({ statusCode: 409, data: { message: 'Состав команды уже изменился. Откройте карточку заново.' } })
  }
  const [memberships] = players.length
    ? await conn.query<Array<RowDataPacket & { id: number; teamId: number }>>(
      'SELECT player_id AS id, team_id AS teamId FROM team_players WHERE player_id IN (?) ORDER BY team_id FOR UPDATE',
      [players.map(player => player.id)],
    )
    : [[]]
  for (const player of players) {
    const currentTeams = memberships.filter(row => row.id === player.id).map(row => row.teamId)
    const destination = edit.outgoing[player.id]
    if (destination !== undefined) {
      if (currentTeams.includes(destination)) {
        throw createError({ statusCode: 409, data: { message: `Игрок «${displayPlayerLabelWithoutRating(player)}» уже в выбранной команде. Откройте карточку заново.` } })
      }
      continue
    }
    if (JSON.stringify(currentTeams) !== JSON.stringify(edit.transfers[player.id] ?? [])) {
      throw createError({ statusCode: 409, data: { message: `Команда игрока «${displayPlayerLabelWithoutRating(player)}» изменилась. Откройте карточку заново.` } })
    }
    if (currentTeams.length) {
      await conn.query('DELETE FROM team_players WHERE player_id = ? AND team_id IN (?)', [player.id, currentTeams])
    }
  }

  const desired = new Map(edit.members.map(member => [member.id, member]))
  const removed = current.filter(member => !desired.has(member.id)).map(member => member.id)
  if (removed.length) {
    await conn.query('DELETE FROM team_players WHERE team_id = ? AND player_id IN (?)', [team.id, removed])
  }
  for (const previous of current.map(rosterMember)) {
    const member = desired.get(previous.id)
    if (!member || (member.tournaments === previous.tournaments && member.captain === previous.captain &&
      member.mainPlayer === previous.mainPlayer && member.mainPlayerOverride === previous.mainPlayerOverride)) continue
    await conn.execute(
      'UPDATE team_players SET tournament_count = ?, is_captain = ?, is_main_player = ?, main_player_override = ? WHERE team_id = ? AND player_id = ?',
      [member.tournaments, Number(member.captain), Number(member.mainPlayer), member.mainPlayerOverride ?? null, team.id, member.id],
    )
  }
  if (players.length) {
    const inserts = players.map(player => {
      const destination = destinations.get(edit.outgoing[player.id] ?? 0)
      if (destination) return [destination.id, player.id, destination.name, player.name, player.username, 0, 0, 0, null]
      const member = desired.get(player.id)!
      return [team.id, member.id, team.name, player.name, player.username, member.tournaments, Number(member.captain), Number(member.mainPlayer), member.mainPlayerOverride ?? null]
    })
    await conn.query(
      `INSERT INTO team_players (team_id, player_id, team_name, name, username, tournament_count, is_captain, is_main_player, main_player_override)
       VALUES ?`, [inserts],
    )
  }
}
