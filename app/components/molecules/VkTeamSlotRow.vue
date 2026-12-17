<template>
  <li class="min-w-0 rounded-xl border border-slate-200 bg-white px-2 py-1.5 dark:border-slate-600 dark:bg-slate-900/70">
    <div v-if="!editing" class="flex min-w-0 items-center gap-1 sm:gap-2">
      <button
        ref="trigger"
        type="button"
        class="group flex min-h-8 min-w-0 flex-1 items-center gap-1.5 rounded-lg text-left text-sm font-semibold text-slate-800 transition-colors hover:text-emerald-700 focus-visible:ring-2 focus-visible:ring-emerald-500/40 dark:text-slate-100 dark:hover:text-emerald-300"
        :title="`Переименовать «${name}»`"
        :aria-label="`Переименовать команду ${name}`"
        @click="start"
      >
        <span class="truncate">{{ name }}</span>
        <svg class="size-3.5 shrink-0 text-slate-400 group-hover:text-current" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true">
          <path d="M15 5l4 4M4 16 17 3a2.83 2.83 0 0 1 4 4L8 20l-5 1z" />
        </svg>
      </button>
      <slot />
    </div>
    <form v-else :aria-busy="busy" @submit.prevent="save" @keydown.esc.prevent="cancel">
      <div class="flex min-w-0 items-center gap-1">
        <input
          ref="input"
          v-model="draft"
          maxlength="40"
          :disabled="busy"
          :aria-label="`Новое название команды ${name}`"
          :aria-invalid="!!error"
          class="h-9 min-w-0 flex-1 rounded-lg border border-slate-300 bg-transparent px-2 text-base text-slate-800 focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 dark:border-slate-600 dark:text-slate-100 sm:text-sm"
          @input="error = ''"
        />
        <button
          type="submit"
          :disabled="busy"
          class="grid size-9 shrink-0 place-items-center rounded-lg bg-emerald-600 text-white transition-colors hover:bg-emerald-700 disabled:opacity-50"
          title="Сохранить название"
          aria-label="Сохранить название"
        >
          <svg class="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="m5 12 4 4L19 6" />
          </svg>
        </button>
        <button
          type="button"
          :disabled="busy"
          class="grid size-9 shrink-0 place-items-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700"
          title="Отменить"
          aria-label="Отменить"
          @click="cancel"
        >
          <svg class="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12" /></svg>
        </button>
      </div>
      <p v-if="error" role="alert" class="mt-1 text-xs text-red-600 dark:text-red-300">{{ error }}</p>
    </form>
  </li>
</template>

<script setup lang="ts">
import { nextTick, ref } from 'vue'
import { normalizeTeamName, resolveExistingTeamNameForLabel } from '~/utils/teamNames'

const props = defineProps<{
  name: string
  names: string[]
  rename: (from: string, to: string) => Promise<void>
}>()

const trigger = ref<HTMLButtonElement>()
const input = ref<HTMLInputElement>()
const editing = ref(false)
const busy = ref(false)
const draft = ref('')
const error = ref('')

async function start() {
  draft.value = props.name
  error.value = ''
  editing.value = true
  await nextTick()
  input.value?.focus()
  input.value?.select()
}

async function cancel() {
  if (busy.value) return
  editing.value = false
  await nextTick()
  trigger.value?.focus()
}

async function save() {
  if (busy.value) return
  const name = normalizeTeamName(draft.value)
  if (name === props.name) return cancel()
  if (!name || resolveExistingTeamNameForLabel(name, props.names.filter(item => item !== props.name))) {
    error.value = name ? 'Команда с таким названием уже есть.' : 'Введите название команды.'
    input.value?.focus()
    return
  }
  busy.value = true
  try {
    await props.rename(props.name, name)
    editing.value = false
  } catch (err) {
    error.value = (err as { data?: { data?: { message?: string } } }).data?.data?.message ?? 'Не удалось сохранить название. Попробуйте ещё раз.'
  } finally {
    busy.value = false
  }
}
</script>
