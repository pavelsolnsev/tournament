<template>
  <form class="flex min-h-0 flex-col" novalidate @submit.prevent="save">
    <div ref="content" class="min-h-0 overflow-y-auto overscroll-contain px-4 py-3 sm:px-6">
      <p v-if="error" role="alert" class="mb-3 rounded-lg bg-red-500/10 p-3 text-sm text-red-700 dark:text-red-300">{{ error }}</p>
      <MoleculesConfirmInline
        v-if="confirmingDelete && team"
        open
        :busy="busy"
        tone="danger"
        :title="`Удалить команду «${team.name}»?`"
        subtitle="Статистика команды и её состав будут удалены."
        confirm-text="Удалить"
        cancel-text="Отмена"
        busy-text="Удаляем…"
        @confirm="removeTeam"
        @cancel="confirmingDelete = false"
      />
      <MoleculesEditorSections v-if="team && !confirmingDelete" :sections="tabs" :model-value="activeTab" :disabled="busy" class="mb-3" @update:model-value="activeTab = $event" />
      <fieldset v-show="!confirmingDelete && (!team || activeTab === 'team')" class="min-w-0 space-y-4" :disabled="busy || confirmingDelete">
        <legend class="sr-only">Данные команды</legend>
        <label class="block space-y-1 text-sm">
          <span class="block font-semibold">Название</span>
          <input v-model="name" type="text" maxlength="100" required :class="inputClass" />
        </label>
        <MoleculesTeamAvatarEditor
          v-if="team"
          v-model:avatar="avatar"
          v-model:upload="avatarUpload"
          v-model:pending="avatarPending"
          :team-name="name"
          :original="originalAvatar"
        />
        <fieldset v-if="stats" class="min-w-0 rounded-xl border border-slate-200 p-3 dark:border-slate-700">
          <legend class="px-1 text-sm font-semibold">Статистика</legend>
          <div class="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <label v-for="{ key, title } in teamEditableStats" :key="key" class="min-w-0 space-y-1 text-xs">
              <span class="block">{{ title }}</span>
              <input v-model.number="stats[key]" type="number" min="0" max="2147483647" :class="inputClass" />
            </label>
          </div>
        </fieldset>
        <button
          v-if="team"
          type="button"
          class="min-h-10 rounded-lg px-2 text-sm font-semibold text-red-700 hover:bg-red-500/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 dark:text-red-300"
          @click="confirmingDelete = true"
        >Удалить команду</button>
      </fieldset>
      <OrganismsTeamsRosterEditor
        v-if="team"
        v-show="!confirmingDelete && activeTab === 'roster'"
        v-model:members="members"
        v-model:transfers="transfers"
        v-model:outgoing="outgoing"
        v-model:injuries="injuries"
        :team-id="team.id"
        :teams="teams"
        :rosters="rosters"
        :original="originalRoster"
        :disabled="busy || confirmingDelete"
      />
    </div>
    <footer v-if="!confirmingDelete" class="flex shrink-0 flex-wrap items-center justify-end gap-2 border-t border-slate-200 px-4 py-3 dark:border-slate-700 sm:px-6">
      <AtomsPrimaryButton size="md" variant="muted" :disabled="busy" @click="emit('cancel')">Отмена</AtomsPrimaryButton>
      <AtomsPrimaryButton size="md" native-type="submit" :disabled="busy || avatarPending || !hasChanges">
        {{ busy ? 'Сохраняем…' : team ? 'Сохранить' : 'Создать' }}
      </AtomsPrimaryButton>
    </footer>
  </form>
</template>

<script setup lang="ts">
import type { TeamStanding } from '~/types/tournament'
import { teamMemberValues, type PlayerInjuryEdit, type TeamEdit, type TeamRosterPlayer, type TeamRosters } from '~/types/teamRoster'
import { isTemporaryTeamName } from '~/utils/teamDisplayName'
import { normalizeTeamName } from '~/utils/teamNames'
import { teamEditableStats } from '~/utils/teamStatFields'

const props = defineProps<{ team: TeamStanding | null; teams: TeamStanding[]; rosters: TeamRosters }>()
const emit = defineEmits<{ saved: [id: number]; deleted: []; cancel: [] }>()
const busy = defineModel<boolean>('busy', { required: true })
const tabs = [{ id: 'roster', label: 'Состав' }, { id: 'team', label: 'Команда' }] as const
const activeTab = ref<(typeof tabs)[number]['id']>('roster')
const content = useTemplateRef<HTMLElement>('content')
const name = ref(props.team?.name ?? '')
const stats = ref(props.team && { ...props.team })
const originalAvatar = props.team?.avatar ?? null
const avatar = ref<string | null>(originalAvatar)
const avatarUpload = ref<string | null>(null)
const avatarPending = ref(false)
const avatarChanged = computed(() => avatar.value !== originalAvatar || Boolean(avatarUpload.value))
const originalRoster = props.team ? props.rosters[props.team.id] ?? [] : []
const members = ref<TeamRosterPlayer[]>(originalRoster.map(member => ({ ...member })))
const transfers = ref(new Map<number, number[]>())
const outgoing = ref<Record<number, number | undefined>>({})
const injuries = ref(new Map<number, PlayerInjuryEdit>())
const original = originalRoster.map(teamMemberValues).sort((a, b) => a.id - b.id)
const editedMembers = computed(() => members.value
  .filter(member => outgoing.value[member.id] === undefined)
  .map(teamMemberValues)
  .sort((a, b) => a.id - b.id))
const outgoingMoves = computed(() => Object.fromEntries(Object.entries(outgoing.value)
  .filter((entry): entry is [string, number] => entry[1] !== undefined)))
const rosterChanged = computed(() => injuries.value.size > 0 || JSON.stringify(original) !== JSON.stringify(editedMembers.value))
const hasChanges = computed(() => props.team
  ? name.value !== props.team.name || rosterChanged.value || avatarChanged.value || teamEditableStats.some(({ key }) => stats.value?.[key] !== props.team?.[key])
  : normalizeTeamName(name.value).length >= 2)
const confirmingDelete = ref(false)
const error = ref('')
const inputClass = 'block min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-base text-slate-900 focus:border-brand-500 dark:border-slate-600 dark:bg-slate-800 dark:text-white'

watch([activeTab, confirmingDelete, error], () => {
  if (content.value) content.value.scrollTop = 0
}, { flush: 'post' })

function errorMessage(err: unknown, fallback: string) {
  return (err as { data?: { data?: { message?: string } } })?.data?.data?.message || fallback
}

async function save() {
  if (busy.value || confirmingDelete.value || avatarPending.value || !hasChanges.value) return
  const normalized = normalizeTeamName(name.value)
  if (normalized.length < 2 || isTemporaryTeamName(normalized)) {
    error.value = 'Укажите собственное название команды из двух или более символов.'
    return
  }
  busy.value = true
  error.value = ''
  try {
    if (props.team && stats.value) {
      const body: TeamEdit = { changes: {}, original: {} }
      if (normalized !== props.team.name) {
        body.changes.name = normalized
        body.original.name = props.team.name
      }
      for (const { key } of teamEditableStats) {
        if (stats.value[key] === props.team[key]) continue
        body.changes[key] = stats.value[key]
        body.original[key] = props.team[key]
      }
      if (rosterChanged.value) {
        body.roster = {
          original,
          members: editedMembers.value,
          transfers: Object.fromEntries(transfers.value),
          outgoing: outgoingMoves.value,
          injuries: Object.fromEntries(injuries.value),
        }
      }
      if (avatarChanged.value) {
        body.avatar = { original: originalAvatar, value: avatar.value, upload: avatarUpload.value ?? undefined }
      }
      if (Object.keys(body.changes).length || body.roster || body.avatar) {
        await $fetch(`/api/teams/${props.team.id}`, { method: 'PATCH', body })
      }
      emit('saved', props.team.id)
    } else {
      const result = await $fetch<{ id?: number; created?: boolean }>('/api/teams', {
        method: 'POST',
        body: { name: normalized },
      })
      if (result.id && result.created) emit('saved', result.id)
      else error.value = 'Команда с таким названием уже существует.'
    }
  } catch (err) {
    error.value = errorMessage(err, 'Не удалось сохранить команду. Попробуйте ещё раз.')
  } finally {
    busy.value = false
  }
}

async function removeTeam() {
  if (!props.team || busy.value) return
  busy.value = true
  error.value = ''
  try {
    await $fetch(`/api/teams/${props.team.id}`, { method: 'DELETE' })
    emit('deleted')
  } catch (err) {
    error.value = errorMessage(err, 'Не удалось удалить команду. Попробуйте ещё раз.')
  } finally {
    busy.value = false
  }
}
</script>
