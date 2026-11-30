<template>
  <Teleport to="body">
    <dialog
      ref="dialog"
      aria-labelledby="edit-player-title"
      aria-modal="true"
      class="fixed inset-0 z-50 m-auto max-h-[calc(100%-1rem)] w-[calc(100%-1rem)] max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white p-0 text-slate-900 shadow-xl backdrop:bg-slate-950/70 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
      @cancel.prevent="close"
    >
      <form ref="form" class="flex max-h-[calc(100vh-1rem-2px)] flex-col supports-[height:100dvh]:max-h-[calc(100dvh-1rem-2px)]" novalidate @submit.prevent="save">
        <header class="flex shrink-0 items-start justify-between gap-3 border-b border-slate-200 px-4 py-3 dark:border-slate-700 sm:px-6">
          <div class="min-w-0">
            <h2 id="edit-player-title" class="text-lg font-bold leading-tight">Редактировать игрока</h2>
            <p class="mt-1 break-words text-sm leading-tight text-slate-600 dark:text-slate-300">{{ player.name }} · ID {{ player.id }}</p>
          </div>
          <button type="button" class="-mr-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-xl hover:bg-slate-100 focus:outline-none dark:hover:bg-slate-800" aria-label="Закрыть редактор" :disabled="saving" @click="close">×</button>
        </header>
        <div v-if="sections.length > 1" class="shrink-0 px-4 pt-3 sm:px-6">
          <MoleculesEditorSections :sections="sections" :model-value="activeTab" :disabled="saving" @update:model-value="selectTab" />
        </div>
        <div ref="content" class="min-h-0 overflow-y-auto overscroll-contain px-4 py-4 sm:px-6">
          <p v-if="loading" role="status" class="text-sm">Загружаем данные игрока…</p>
          <fieldset v-for="group in sections" v-show="group.id === activeTab" :key="group.id" class="min-w-0" :disabled="saving">
            <legend :class="group.id === 'stats' ? 'mb-3 text-sm font-semibold' : 'sr-only'">{{ group.id === 'stats' ? 'Статистика за все турниры' : group.label }}</legend>
            <div
              class="grid gap-3"
              :class="{
                'grid-cols-1 min-[400px]:grid-cols-2': group.id === 'profile',
                'grid-cols-2 min-[480px]:grid-cols-4': group.id === 'stats',
                'grid-cols-1': group.id === 'rating',
              }"
            >
              <template v-for="field in group.fields" :key="field.key">
                <template v-if="original?.[field.key] !== undefined">
                  <MoleculesPlayerPhotoEditor
                    v-if="field.kind === 'photo'"
                    v-model="draft.photo"
                    v-model:upload="photoUpload"
                    v-model:pending="photoPending"
                    :player-name="draft.name || player.name"
                    class="col-span-full"
                  />
                  <label
                    v-else
                    class="flex min-w-0 flex-col justify-end gap-1 text-sm"
                    :class="{
                      'col-span-full': field.kind === 'vk',
                      'min-[480px]:col-span-2': field.key === 'yellow_cards' || field.key === 'red_cards',
                    }"
                  >
                    <span class="font-medium leading-tight">{{ field.label }}</span>
                    <select v-if="field.kind === 'trend'" v-model="draft[field.key]" :name="field.key" :class="inputClass">
                      <option v-if="original[field.key] === ''" value="">Не задана</option>
                      <option value="-1">↓ Снижение</option><option value="0">Без изменения</option><option value="1">↑ Рост</option>
                    </select>
                    <input
                      v-else
                      :name="field.key"
                      :value="draft[field.key]"
                      :class="inputClass"
                      :type="field.kind === 'rating' || field.kind === 'count' ? 'number' : 'text'"
                      :inputmode="field.kind === 'vk' || field.kind === 'count' ? 'numeric' : field.kind === 'rating' ? 'decimal' : 'text'"
                      :min="field.kind === 'count' || field.kind === 'rating' ? 0 : undefined"
                      :max="field.kind === 'rating' ? 200 : undefined"
                      :step="field.kind === 'rating' ? 0.1 : undefined"
                      :required="field.key === 'name'"
                      @input="draft[field.key] = ($event.target as HTMLInputElement).value"
                    />
                    <span v-if="field.kind === 'vk'" class="text-xs text-slate-600 dark:text-slate-400">Очистите ID, чтобы снять привязку к боту.</span>
                  </label>
                </template>
              </template>
            </div>
          </fieldset>
        </div>
        <footer class="shrink-0 space-y-2 border-t border-slate-200 px-4 py-3 dark:border-slate-700 sm:px-6">
          <p v-if="error" role="alert" class="rounded-lg bg-red-500/10 p-2 text-sm text-red-700 dark:text-red-300">{{ error }}</p>
          <div class="flex flex-wrap justify-end gap-2">
            <AtomsPrimaryButton variant="muted" size="md" :disabled="saving" @click="close">Отмена</AtomsPrimaryButton>
            <AtomsPrimaryButton v-if="!loading && !original" size="md" @click="loadPlayer">Повторить</AtomsPrimaryButton>
            <AtomsPrimaryButton v-if="original" native-type="submit" size="md" :disabled="saving || photoPending || (!changedFields.length && !photoUpload)">
              {{ saving ? 'Сохраняем…' : 'Сохранить' }}
            </AtomsPrimaryButton>
          </div>
        </footer>
      </form>
    </dialog>
  </Teleport>
</template>

<script setup lang="ts">
import type { Player } from '~/types/tournament'
import { playerEditGroups, type PlayerEditValues } from '~/utils/playerEditFields'

const props = defineProps<{ player: Player }>()
const emit = defineEmits<{ close: []; saved: [] }>()
const dialog = useTemplateRef<HTMLDialogElement>('dialog')
const form = useTemplateRef<HTMLFormElement>('form')
const content = useTemplateRef<HTMLElement>('content')
const original = ref<PlayerEditValues | null>(null)
const draft = ref<PlayerEditValues>({})
type SectionId = (typeof playerEditGroups)[number]['id']
const activeTab = ref<SectionId>('profile')
const sections = computed(() => playerEditGroups.filter(group => group.fields.some(field => original.value?.[field.key] !== undefined)))
const loading = ref(true)
const saving = ref(false)
const error = ref('')
const photoUpload = ref<string | null>(null)
const photoPending = ref(false)
const inputClass = 'block min-h-11 w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3 text-base text-slate-900 focus:border-brand-500 dark:border-slate-600 dark:bg-slate-800 dark:text-white'
const changedFields = computed(() => {
  const keys = Object.keys(draft.value) as (keyof PlayerEditValues)[]
  return keys.filter(key => draft.value[key] !== original.value?.[key])
})

function close() {
  if (saving.value) return
  dialog.value?.close?.()
  emit('close')
}

function selectTab(tab: SectionId) {
  activeTab.value = tab
  if (content.value) content.value.scrollTop = 0
}

function errorMessage(err: unknown, fallback: string) {
  return (err as { data?: { data?: { message?: string } } })?.data?.data?.message || fallback
}

async function loadPlayer() {
  error.value = ''
  loading.value = true
  try {
    original.value = await $fetch<PlayerEditValues>(`/api/players/${props.player.id}`)
    draft.value = { ...original.value }
    selectTab(sections.value[0]?.id ?? 'profile')
  } catch (err) {
    error.value = errorMessage(err, 'Не удалось загрузить данные игрока.')
  } finally {
    loading.value = false
  }
}

async function save() {
  if (saving.value || photoPending.value || !original.value || (!changedFields.value.length && !photoUpload.value)) return
  const invalid = form.value?.querySelector<HTMLInputElement | HTMLSelectElement>('input:invalid, select:invalid')
  if (invalid) {
    const group = sections.value.find(section => section.fields.some(field => field.key === invalid.name))
    if (group) selectTab(group.id)
    await nextTick()
    invalid.focus()
    invalid.reportValidity()
    return
  }
  saving.value = true
  error.value = ''
  try {
    const changes: PlayerEditValues = {}
    const previous: PlayerEditValues = {}
    for (const key of changedFields.value) {
      changes[key] = draft.value[key]
      previous[key] = original.value[key]
    }
    if (photoUpload.value) {
      changes.photo = ''
      previous.photo = original.value.photo
    }
    await $fetch(`/api/players/${props.player.id}`, {
      method: 'PATCH',
      body: { changes, original: previous, photoUpload: photoUpload.value ?? undefined },
    })
    emit('saved')
    saving.value = false
    close()
  } catch (err) {
    error.value = errorMessage(err, 'Не удалось сохранить изменения. Проверьте данные и попробуйте ещё раз.')
  } finally {
    saving.value = false
  }
}

onMounted(() => {
  if (dialog.value?.showModal) dialog.value.showModal()
  else dialog.value?.setAttribute('open', '')
  void loadPlayer()
})
</script>
