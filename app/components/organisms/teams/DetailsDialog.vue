<template>
  <Teleport to="body">
    <dialog
      ref="dialog"
      aria-labelledby="team-dialog-title"
      aria-modal="true"
      class="app-modal-viewport app-modal-layout z-50 border-0 bg-transparent shadow-none"
      :class="sharedVeil ? 'backdrop:bg-transparent' : 'backdrop:bg-slate-950/70'"
      @cancel.prevent="close"
      @click.self="onBackdrop"
    >
      <MoleculesDirectoryCardFrame class="flex max-h-full w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-xl dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
        <header
          class="relative isolate flex min-w-0 shrink-0 items-center gap-3 overflow-hidden border-b px-4 py-4 sm:px-6"
          :class="editing
            ? 'border-slate-200 dark:border-slate-700'
            : 'border-emerald-100 bg-gradient-to-br from-emerald-50 via-white to-slate-50 dark:border-emerald-500/20 dark:from-emerald-950/50 dark:via-slate-900 dark:to-slate-900'"
        >
          <AtomsPitchDecoration v-if="!editing" class="pointer-events-none absolute -right-8 -z-10 w-56 -rotate-12 text-emerald-700/10 dark:text-emerald-300/10" />
          <AtomsTeamMarkerOrLogo v-if="team" :team-name="team.name" :avatar="team.avatar" size="xl" aria-hidden="true" />
          <div class="min-w-0 flex-1">
            <h2 id="team-dialog-title" class="line-clamp-2 break-words text-xl font-bold leading-tight" :title="editing ? undefined : team?.name">
              {{ editing ? (team ? 'Редактировать команду' : 'Новая команда') : team?.name }}
            </h2>
            <p v-if="team && editing" class="truncate text-sm text-slate-600 dark:text-slate-300" :title="team.name">{{ team.name }}</p>
          </div>
          <button
            type="button"
            class="h-11 w-11 shrink-0 rounded-lg text-xl hover:bg-slate-100 focus:outline-none disabled:opacity-50 dark:hover:bg-slate-800"
            aria-label="Закрыть карточку"
            :disabled="busy"
            @click="close"
          >×</button>
        </header>
        <OrganismsTeamsEditForm
          v-if="editing && canEdit && (!team || status === 'success')"
          v-model:busy="busy"
          :team="editableTeam"
          :teams="teams"
          :rosters="rosters"
          @saved="onSaved"
          @deleted="emit('deleted')"
          @cancel="close"
        />
        <div
          v-else-if="team"
          class="min-h-0 space-y-3 overflow-y-auto overscroll-contain px-4 py-3 sm:px-6"
        >
          <section v-if="!editing" aria-labelledby="team-dialog-stats-title">
            <h3 id="team-dialog-stats-title" class="border-b border-slate-200 pb-1 text-sm font-bold dark:border-slate-700">Статистика команды</h3>
            <MoleculesRankingStatsGrid :stats="teamStats" :columns="3" compact />
          </section>
          <section :aria-labelledby="editing ? 'team-dialog-title' : 'team-dialog-roster-title'" class="space-y-2">
            <div v-if="!editing" class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2 dark:border-slate-700">
              <h3 id="team-dialog-roster-title" class="flex items-center gap-2 text-sm font-bold">
                <svg class="h-4 w-4 text-emerald-700 dark:text-emerald-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m20 0v-2a4 4 0 0 0-3-4m-2-7a4 4 0 0 1 0 6M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z" />
                </svg>
                Состав команды
              </h3>
              <AtomsPrimaryButton v-if="canEdit && status === 'success'" variant="muted" @click="editing = true">
                Редактировать
              </AtomsPrimaryButton>
            </div>
            <div v-if="status === 'pending' || status === 'idle'" class="flex justify-center py-8" role="status" aria-label="Загрузка состава">
              <span class="app-loader-ring h-8 w-8 rounded-full border-2 border-slate-300 border-t-brand-500 dark:border-slate-600 dark:border-t-brand-300" />
            </div>
            <div v-else-if="status === 'error'" role="alert" class="flex flex-wrap items-center gap-3 py-2 text-sm">
              <p>Не удалось загрузить состав команды.</p>
              <AtomsPrimaryButton @click="current?.refresh()">Повторить</AtomsPrimaryButton>
            </div>
            <MoleculesTeamRosterList v-else :players="roster" :season="archive?.season" />
          </section>
        </div>
      </MoleculesDirectoryCardFrame>
    </dialog>
  </Teleport>
</template>

<script setup lang="ts">
import type { RankingSeasonData, TeamRankingRow } from '~/types/rankingSeason'
import type { TeamRosterListMember } from '~/types/teamRoster'
import type { TeamStanding } from '~/types/tournament'
import { teamStatFields } from '~/utils/teamStatFields'

const overviewStats = ['trophies', 'tournament_count', 'points']
const summaryFields = [
  ...teamStatFields.filter(({ key }) => overviewStats.includes(key)),
  ...teamStatFields.filter(({ key }) => !overviewStats.includes(key)),
]

const props = withDefaults(defineProps<{
  team: TeamRankingRow | null
  teams: TeamStanding[]
  canManage: boolean
  archive?: RankingSeasonData
  startEditing?: boolean
  sharedVeil?: boolean
}>(), { archive: undefined, startEditing: false, sharedVeil: false })
const emit = defineEmits<{ close: []; saved: [id: number]; deleted: [] }>()
const dialog = useTemplateRef<HTMLDialogElement>('dialog')
const canEdit = computed(() => props.canManage && !props.archive)
const editing = ref(canEdit.value && (!props.team || props.startEditing))
const busy = ref(false)
const current = props.archive ? null : useTeamRosters()
const status = computed(() => current?.status.value ?? 'success')
const rosters = computed(() => current?.data.value ?? {})
const editableTeam = computed(() => props.teams.find(team => team.id === props.team?.id) ?? null)
const teamStats = computed(() => summaryFields
  .map(({ key, title }) => ({ key, label: title, value: props.team?.[key] ?? null }))
  .filter(({ value }) => props.archive?.season !== '2025' || value != null))
const roster = computed<TeamRosterListMember[]>(() => {
  const id = props.team?.id
  if (id == null) return []
  const archive = props.archive
  if (!archive) return rosters.value[id] ?? []
  const members = archive.teams.find(team => team.id === id)?.roster ?? []
  const playersById = new Map(archive.players.map(player => [player.id, player]))
  return members.map(member => {
    const player = member.playerId == null ? undefined : playersById.get(member.playerId)
    return {
      id: member.playerId,
      name: player?.name ?? member.name,
      username: player?.username ?? null,
      photo: member.photo,
      captain: member.captain,
      mainPlayer: member.mainPlayer ?? false,
      teamMatches: member.teamMatches,
      rating: player?.rating ?? null,
    }
  })
})

function close() {
  if (busy.value) return
  dialog.value?.close?.()
  emit('close')
}

async function onSaved(id: number) {
  await current?.refresh({ dedupe: 'cancel' })
  emit('saved', id)
}

function onBackdrop() {
  if (editing.value) return
  close()
}

onMounted(() => {
  if (dialog.value?.showModal) dialog.value.showModal()
  else dialog.value?.setAttribute('open', '')
})
</script>
