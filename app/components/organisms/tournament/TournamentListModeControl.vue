<template>
  <div>
    <AtomsPrimaryButton v-if="!open" variant="muted" class="w-full sm:w-auto" :disabled="disabled" @click="open = true">
      {{ teamMode ? 'Общий список' : 'Разделить на команды' }}
    </AtomsPrimaryButton>

    <form
      v-else
      class="space-y-3 rounded-xl border border-slate-200/80 bg-white/60 p-3 dark:border-slate-600/50 dark:bg-slate-800/25"
      @submit.prevent="submit"
    >
      <p v-if="teamMode" class="text-sm leading-normal text-slate-600 dark:text-slate-300">
        Игроки и резервы перейдут в общий список. Распределение и лимиты команд в ВК сбросятся.
      </p>
      <div v-else class="space-y-1">
        <label :for="teamsId" class="block text-sm text-slate-700 dark:text-slate-200">Названия команд через запятую</label>
        <input
          :id="teamsId"
          v-model="names"
          :disabled="disabled"
          type="text"
          maxlength="378"
          placeholder="Команда 1, Команда 2"
          class="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
        >
        <p class="text-sm leading-normal text-slate-600 dark:text-slate-300">
          Уже записанные игроки попадут в раздел «Без команды» и смогут выбрать команду в ВК.
        </p>
      </div>
      <div class="flex flex-wrap gap-2">
        <AtomsPrimaryButton native-type="submit" :disabled="disabled || (!teamMode && !teams.length)">
          {{ busy ? 'Сохраняем…' : teamMode ? 'Объединить список' : 'Разделить на команды' }}
        </AtomsPrimaryButton>
        <AtomsPrimaryButton variant="muted" :disabled="busy" @click="close">
          Отмена
        </AtomsPrimaryButton>
      </div>
      <p v-if="error" role="alert" class="text-sm text-red-700 dark:text-red-300">{{ error }}</p>
    </form>
  </div>
</template>

<script setup lang="ts">
import type { VkListModeChange } from '~/composables/useTournamentVkListStart'

const props = defineProps<{
  teamMode: boolean
  disabled: boolean
  busy: boolean
  changeMode: (change: VkListModeChange) => Promise<void>
}>()

const teamsId = useId()
const open = ref(false)
const names = ref('')
const error = ref('')
const teams = computed(() => names.value.split(',').map(name => name.trim()).filter(Boolean))

function close() {
  open.value = false
  names.value = ''
  error.value = ''
}

watch(() => props.teamMode, close)

async function submit() {
  if (props.disabled || (!props.teamMode && !teams.value.length)) return
  error.value = ''
  try {
    await props.changeMode(props.teamMode ? { mode: 'flat' } : { mode: 'teams', teams: teams.value })
    close()
  } catch (err) {
    error.value = (err as { data?: { data?: { message?: string } } }).data?.data?.message
      ?? 'Не удалось изменить формат списка. Попробуйте ещё раз.'
  }
}
</script>
