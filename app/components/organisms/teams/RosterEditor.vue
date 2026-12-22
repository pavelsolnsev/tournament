<template>
  <fieldset class="min-w-0 space-y-3" :disabled="disabled">
    <legend class="sr-only">Состав</legend>
    <details ref="addPanel" class="rounded-xl border border-slate-200 dark:border-slate-700">
      <summary class="cursor-pointer rounded-xl px-3 py-2 text-sm font-semibold text-brand-700 focus-visible:outline-brand-500 dark:text-brand-300">
        Добавить игрока
      </summary>
      <div class="space-y-2 px-3 pb-3">
        <p v-if="status === 'pending' || status === 'idle'" role="status" class="text-sm">Загрузка игроков…</p>
        <div v-else-if="status === 'error'" class="flex flex-wrap items-center gap-2 text-sm" role="alert">
          <p>Не удалось загрузить игроков.</p>
          <AtomsPrimaryButton variant="muted" @click="refresh()">Повторить</AtomsPrimaryButton>
        </div>
        <template v-else>
          <input v-model="search" type="search" aria-label="Поиск игрока" placeholder="Поиск по имени или нику" :class="inputClass" />
          <div class="flex flex-col gap-2 sm:flex-row">
            <MoleculesDropdownSelect
              :model-value="selectedId"
              :options="candidateOptions"
              :placeholder="candidateOptions.length ? 'Выберите игрока' : 'Игроки не найдены'"
              :disabled="disabled"
              variant="field"
              title="Игрок из базы"
              @update:model-value="selectedId = Number($event)"
            />
            <AtomsPrimaryButton size="md" class="shrink-0 self-end sm:self-auto" :disabled="!selectedPlayer" @click="addPlayer">
              {{ sourceTeams.length ? 'Перевести' : 'Добавить' }}
            </AtomsPrimaryButton>
          </div>
          <p v-if="sourceTeams.length" class="text-xs text-slate-600 dark:text-slate-300">
            Текущая команда — {{ sourceTeams.map(team => team.name).join(', ') }}. Перевод произойдёт при сохранении.
          </p>
        </template>
      </div>
    </details>
    <input
      v-if="members.length"
      v-model="memberSearch"
      type="search"
      aria-label="Поиск в составе"
      placeholder="Поиск в составе"
      :class="inputClass"
    />
    <ul v-if="visibleMembers.length" class="divide-y divide-slate-200 rounded-xl border border-slate-200 dark:divide-slate-700 dark:border-slate-700">
      <li v-for="{ player, label, isMain } in visibleMembers" :key="player.id" class="min-w-0">
        <div class="flex min-h-11 min-w-0 items-center gap-1 px-2 sm:gap-2 sm:px-3">
          <AtomsPlayerAvatar :photo="player.photo" :fallback-name="label" size="xs" aria-hidden="true" />
          <span
            class="min-w-0 flex-1 truncate pl-1 text-sm font-semibold"
            :class="{ 'text-brand-700 dark:text-brand-300': transfers.has(player.id) || outgoing[player.id] !== undefined }"
            :title="label"
          >{{ label }}</span>
          <button
            type="button"
            :class="[iconButtonClass, player.captain ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300' : inactiveRoleClass]"
            :aria-label="`Капитан — ${label}`"
            :aria-pressed="player.captain"
            :disabled="outgoing[player.id] !== undefined"
            title="Капитан"
            @click="player.captain = !player.captain"
          ><AtomsTeamPlayerRoleIcon kind="captain" aria-hidden="true" /></button>
          <button
            type="button"
            :class="[iconButtonClass, isMain ? 'bg-brand-500/15 text-brand-800 dark:text-brand-200' : inactiveRoleClass]"
            :aria-label="`Основной игрок — ${label}`"
            :aria-pressed="isMain"
            :disabled="outgoing[player.id] !== undefined"
            :title="isMain ? 'Снять отметку основного игрока' : 'Отметить основным игроком'"
            @click="toggleMainPlayer(player, !isMain)"
          ><AtomsTeamPlayerRoleIcon aria-hidden="true" /></button>
          <button
            type="button"
            :class="[iconButtonClass, isInjured(player) ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300' : inactiveRoleClass]"
            :aria-label="`Лазарет — ${label}`"
            :aria-pressed="isInjured(player)"
            :disabled="outgoing[player.id] !== undefined"
            :title="isInjured(player) ? 'Снять отметку о травме' : 'Отметить травму'"
            @click="toggleInjury(player)"
          ><AtomsTeamPlayerRoleIcon kind="injury" aria-hidden="true" /></button>
          <button
            type="button"
            :class="[iconButtonClass, 'text-slate-600 dark:text-slate-300']"
            :aria-label="`Действия с игроком ${label}`"
            :aria-expanded="expandedId === player.id"
            title="Турниры, перевод и удаление"
            @click="expandedId = expandedId === player.id ? null : player.id"
          >
            <svg class="h-4 w-4" :class="{ 'rotate-180': expandedId === player.id }" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>
        </div>
        <div v-if="expandedId === player.id" class="space-y-2 border-t border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800/50">
          <div class="flex flex-wrap items-end gap-2">
            <label v-if="outgoing[player.id] === undefined" class="w-24 space-y-1 text-xs">
              <span class="block">Турниров</span>
              <input v-model.number="player.tournaments" :aria-label="`Турниров — ${label}`" type="number" min="0" max="2147483647" :class="inputClass" />
            </label>
            <div v-if="originalIds.has(player.id) && destinationTeams.length" class="min-w-0 flex-1 basis-36 space-y-1 text-xs">
              <span class="block">Перевести в команду</span>
              <MoleculesDropdownSelect
                :model-value="outgoing[player.id] ?? ''"
                :options="destinationOptions(player.id)"
                :disabled="disabled"
                :title="`Перевести игрока ${label} в команду`"
                variant="field"
                @update:model-value="outgoing[player.id] = $event === '' ? undefined : Number($event)"
              />
            </div>
            <button
              v-if="outgoing[player.id] === undefined"
              type="button"
              class="min-h-11 shrink-0 rounded-lg px-2 text-xs font-semibold text-red-700 hover:bg-red-500/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 dark:text-red-300"
              :aria-label="`Убрать из состава — ${label}`"
              @click="removePlayer(player.id)"
            >Убрать</button>
          </div>
          <p v-if="transfers.has(player.id)" class="text-xs text-slate-600 dark:text-slate-300">
            Перевод из {{ otherTeams(player.id).map(team => team.name).join(', ') }} при сохранении
          </p>
          <p v-else-if="outgoing[player.id] !== undefined" class="text-xs text-slate-600 dark:text-slate-300">
            Игрок перейдёт в выбранную команду после сохранения.
          </p>
        </div>
      </li>
    </ul>
    <p v-else class="py-1 text-sm text-slate-600 dark:text-slate-300">
      {{ members.length ? 'Игроки не найдены.' : 'В составе пока нет игроков.' }}
    </p>
  </fieldset>
</template>

<script setup lang="ts">
import { displayPlayerLabelWithoutRating, matchesPlayerSearch } from '~/composables/usePlayerDisplay'
import type { PlayerInjuryEdit, TeamRosterPlayer, TeamRosters } from '~/types/teamRoster'
import type { Player, Team } from '~/types/tournament'
import { compareTeamRosterPlayers, isMainTeamPlayer } from '~/utils/teamRosterOrder'

const props = defineProps<{
  teamId: number
  teams: Team[]
  rosters: TeamRosters
  original: TeamRosterPlayer[]
  disabled: boolean
}>()
const members = defineModel<TeamRosterPlayer[]>('members', { required: true })
const transfers = defineModel<Map<number, number[]>>('transfers', { required: true })
const outgoing = defineModel<Record<number, number | undefined>>('outgoing', { required: true })
const injuries = defineModel<Map<number, PlayerInjuryEdit>>('injuries', { required: true })

const { data: players, status, refresh } = useLazyFetch<Player[]>('/api/players')
const search = ref('')
const memberSearch = ref('')
const expandedId = ref<number | null>(null)
const addPanel = useTemplateRef<HTMLDetailsElement>('addPanel')
const selectedId = ref<number | null>(null)
const inputClass = 'min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-base text-slate-900 focus:border-brand-500 dark:border-slate-600 dark:bg-slate-900 dark:text-white'
const iconButtonClass = 'inline-flex h-9 w-8 shrink-0 items-center justify-center rounded-md transition-colors hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 disabled:opacity-40 dark:hover:bg-slate-800'
const inactiveRoleClass = 'text-slate-500 dark:text-slate-400'
const originalIds = computed(() => new Set(props.original.map(player => player.id)))
const destinationTeams = computed(() => props.teams.filter(team => team.id !== props.teamId))
const visibleMembers = computed(() => members.value
  .filter(player => matchesPlayerSearch(player, memberSearch.value))
  .sort(compareTeamRosterPlayers)
  .map(player => ({ player, label: displayPlayerLabelWithoutRating(player), isMain: isMainTeamPlayer(player) })))

const candidates = computed(() => {
  const added = new Set(members.value.map(player => player.id))
  return (players.value ?? []).filter(player => !added.has(player.id) && matchesPlayerSearch(player, search.value))
})
const candidateOptions = computed(() => candidates.value.map(player => ({ value: player.id, label: displayPlayerLabelWithoutRating(player) })))
const selectedPlayer = computed(() => candidates.value.find(player => player.id === selectedId.value))
const sourceTeams = computed(() => selectedPlayer.value ? otherTeams(selectedPlayer.value.id) : [])
watch(search, () => { selectedId.value = null })

function otherTeams(playerId: number) {
  return destinationTeams.value.filter(team => props.rosters[team.id]?.some(player => player.id === playerId))
}

function destinationOptions(playerId: number) {
  return [
    { value: '', label: 'Оставить в текущей команде' },
    ...destinationTeams.value.map(team => ({
      value: team.id,
      label: team.name,
      disabled: props.rosters[team.id]?.some(member => member.id === playerId),
    })),
  ]
}

function isInjured(player: TeamRosterPlayer): boolean {
  return injuries.value.get(player.id)?.value ?? player.injured ?? false
}

function toggleMainPlayer(player: TeamRosterPlayer, value: boolean) {
  const original = props.original.find(member => member.id === player.id)
  player.mainPlayerOverride = original && isMainTeamPlayer(original) === value ? original.mainPlayerOverride : value
}

function toggleInjury(player: TeamRosterPlayer) {
  if (injuries.value.has(player.id)) {
    injuries.value.delete(player.id)
  } else {
    const original = player.injured ?? false
    injuries.value.set(player.id, { original, value: !original })
  }
}

function addPlayer() {
  const player = selectedPlayer.value
  if (!player) return
  const original = props.original.find(member => member.id === player.id)
  if (!original && sourceTeams.value.length) {
    transfers.value.set(player.id, sourceTeams.value.map(team => team.id))
  }
  members.value = [...members.value, original ? { ...original } : {
    id: player.id, name: player.name, username: player.username, photo: player.photo ?? null,
    rating: player.rating == null ? null : Number(player.rating),
    injured: player.injured,
    tournaments: 0, captain: false, mainPlayer: false,
  }]
  selectedId.value = null
  memberSearch.value = ''
  if (addPanel.value) addPanel.value.open = false
}

function removePlayer(id: number) {
  members.value = members.value.filter(member => member.id !== id)
  transfers.value.delete(id)
  injuries.value.delete(id)
  expandedId.value = null
}
</script>
