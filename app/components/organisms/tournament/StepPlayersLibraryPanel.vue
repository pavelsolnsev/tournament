<!-- Компонент StepPlayersLibraryPanel: создание игрока, поиск, список — на общих атомах турнира. -->
<template>
  <AtomsTournamentPanel
    as="section"
    root-class="w-full min-w-0 overflow-x-hidden lg:h-full lg:flex lg:flex-col"
  >
    <!-- Сначала добавление игрока, ниже поиск по списку — так порядок действий сверху вниз. -->
    <form class="flex w-full min-w-0 flex-col gap-2" @submit.prevent="onCreatePlayer">
      <p class="text-xs font-medium text-slate-600 dark:text-slate-400">Добавить игрока в базу</p>

      <AtomsTournamentTextInput
        v-model="newName"
        variant="field"
        size="sm"
        placeholder="Имя"
        input-class="h-12"
      />

      <AtomsTournamentTextInput
        v-model="newUsername"
        variant="field"
        size="sm"
        placeholder="@username"
        input-class="h-12"
      />

      <AtomsPrimaryButton
        native-type="submit"
        size="block"
        :disabled="!canManagePlayers || !newName.trim() || creating"
      >
        {{ creating ? 'Добавляем…' : 'Добавить' }}
      </AtomsPrimaryButton>
    </form>

    <p v-if="createError" class="text-[11px] text-red-600 dark:text-red-400">
      {{ createError }}
    </p>
    <p v-if="resetError" class="text-[11px] text-red-600 dark:text-red-400">
      {{ resetError }}
    </p>

    <!-- Разделитель между формой и поиском -->
    <div class="border-t border-slate-300 dark:border-slate-700/40" />

    <div>
      <h2 class="text-sm font-bold text-slate-900 dark:text-white">Игроки из базы</h2>
      <p class="mt-1 text-xs text-slate-600 dark:text-slate-400">Здесь игроки, доступные для выбора. Нажмите «+», чтобы добавить игрока в состав этого турнира.</p>
    </div>
    <AtomsTournamentTextInput
      v-model="localPlayerSearch"
      variant="search"
      size="xs"
      placeholder="Поиск…"
      caret-at-end
      @update:model-value="onPlayerSearchInput"
    />

    <!-- Разделитель между поиском и списком -->
    <div class="border-t border-slate-300 dark:border-slate-700/40" />

    <p v-if="!players?.length" class="text-xs text-slate-600 dark:text-slate-400">
      Нет игроков в базе.
    </p>
    <p v-else-if="availablePlayers.length === 0" class="text-xs text-slate-600 dark:text-slate-400">
      Все игроки уже выбраны.
    </p>
    <AtomsPlayerListUl v-else list-class="gap-2 lg:flex-1 lg:min-h-0 lg:max-h-none">
      <li
        v-for="p in filteredAvailablePlayers"
        :key="p.id"
        class="flex min-w-0 flex-col gap-1"
      >
        <div class="flex min-w-0 items-center rounded-xl border border-slate-200 bg-white dark:border-slate-700/60 dark:bg-slate-800/50">
          <button
            type="button"
            class="group flex h-14 min-w-0 flex-1 items-center gap-2 rounded-xl px-2 py-1.5 text-left transition-colors hover:bg-emerald-50 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-emerald-500 dark:hover:bg-emerald-500/10"
            :title="`Добавить в турнир: ${displayPlayerLabelWithoutRating(p)}`"
            :aria-label="`Добавить в турнир: ${displayPlayerLabelWithoutRating(p)}`"
            @click="emit('selectPlayer', p.id)"
          >
            <AtomsPlayerAvatar :photo="p.photo" :fallback-name="displayPlayerLabelWithoutRating(p)" size="sm" />
            <span class="min-w-0 flex-1">
              <span class="block truncate text-sm font-semibold leading-5 text-slate-900 dark:text-slate-100">
                {{ displayPlayerLabelWithoutRating(p) }}
              </span>
              <AtomsPlayerRatingBadge :rating="playerLabelRatingParts(p).rating" class="mt-1 w-fit" />
            </span>
            <span class="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-emerald-100 text-sm font-semibold leading-none text-emerald-800 transition-colors group-hover:bg-emerald-200 dark:bg-emerald-400/10 dark:text-emerald-300 dark:group-hover:bg-emerald-400/20" aria-hidden="true">+</span>
          </button>
          <div v-if="canManagePlayers" class="flex shrink-0 items-center border-l border-slate-200 dark:border-slate-700/70">
            <button
              type="button"
              class="inline-flex h-11 w-11 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-500 dark:text-slate-300 dark:hover:bg-slate-700"
              :title="`Редактировать игрока: ${displayPlayerLabelWithoutRating(p)}`"
              :aria-label="`Редактировать игрока: ${displayPlayerLabelWithoutRating(p)}`"
              aria-haspopup="dialog"
              @click="openEditor(p)"
            >
              <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true">
                <path d="m10 3-.5 2.2-1.7 1L5.6 5.6l-2 3.5 1.6 1.6v2.6l-1.6 1.6 2 3.5 2.2-.6 1.7 1 .5 2.2h4l.5-2.2 1.7-1 2.2.6 2-3.5-1.6-1.6v-2.6l1.6-1.6-2-3.5-2.2.6-1.7-1L14 3z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            </button>
            <button
              type="button"
              class="inline-flex h-11 w-11 items-center justify-center rounded-lg text-red-600 transition-colors hover:bg-red-500/10 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-red-500 dark:text-red-400"
              :title="`Удалить ${displayPlayerLabelWithoutRating(p)} из базы`"
              :aria-label="`Удалить ${displayPlayerLabelWithoutRating(p)} из базы`"
              @click="openDeleteConfirm(p.id)"
            >
              <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path fill-rule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clip-rule="evenodd" />
              </svg>
            </button>
          </div>
        </div>
        <!-- Панель подтверждения удаления — появляется под строкой игрока. -->
        <MoleculesDangerConfirmInline
          v-if="deleteConfirmId === p.id"
          :open="true"
          :seconds-left="deleteConfirmSecondsLeft"
          :busy="deleting"
          :aria-label="`Подтверждение удаления ${displayPlayerLabelWithoutRating(p)}`"
          :title="`Удалить «${displayPlayerLabelWithoutRating(p)}» навсегда?`"
          cancel-text="Отмена"
          confirm-text="Удалить"
          busy-text="Удаляем…"
          @cancel="closeDeleteConfirm"
          @confirm="confirmDelete(p.id)"
        />
      </li>
    </AtomsPlayerListUl>
    <OrganismsPlayerEditDialog
      v-if="editorPlayer && canManagePlayers"
      :key="editorPlayer.id"
      :player="editorPlayer"
      @close="editorPlayer = null"
      @saved="emit('refreshPlayers')"
    />
    <p v-if="filteredAvailablePlayers.length === 0 && availablePlayers.length > 0" class="text-xs text-slate-600 dark:text-slate-400">
      Ничего не найдено.
    </p>

    <!-- Reset только на lg+: на телефоне кнопку не показываем — реже случайное нажатие. -->
    <div v-if="canManagePlayers" ref="resetConfirmAnchor" class="mt-6 hidden flex-col items-center lg:flex">
      <button
        type="button"
        class="inline-flex h-11 items-center justify-center rounded-xl px-4 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-800 dark:hover:text-slate-300 active:bg-slate-200 dark:active:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/40 disabled:cursor-not-allowed disabled:opacity-40"
        :disabled="resetting"
        @click="openResetConfirm"
      >
        {{ resetting ? 'Reset…' : 'Reset' }}
      </button>

      <MoleculesDangerConfirmInline
        class="mt-2 w-full"
        :open="isResetConfirmOpen"
        :seconds-left="resetConfirmSecondsLeft"
        :busy="resetting"
        aria-label="Подтверждение reset"
        title="Reset обнулит статистику у всех игроков."
        cancel-text="Отмена"
        confirm-text="Подтвердить reset"
        busy-text="Reset…"
        @cancel="closeResetConfirm"
        @confirm="confirmResetPlayers"
      />
    </div>
  </AtomsTournamentPanel>
</template>

<script setup lang="ts">
import type { Player } from '~/types/tournament'
import { computed, nextTick, ref, useTemplateRef, watch } from 'vue'
import { displayPlayerLabelWithoutRating, playerLabelRatingParts } from '~/composables/usePlayerDisplay'
import { useAdminAuth } from '~/composables/useAdminAuth'
import { useConfirmCountdown } from '~/composables/useConfirmCountdown'
import MoleculesDangerConfirmInline from '~/components/molecules/DangerConfirmInline.vue'

const props = defineProps<{
  players: Player[] | null
  availablePlayers: Player[]
  filteredAvailablePlayers: Player[]
  playerSearch: string
}>()

const emit = defineEmits<{
  selectPlayer: [id: number]
  'update:playerSearch': [value: string]
  refreshPlayers: []
}>()

/** Локальное значение — иначе при каждом emit родитель перерисовывает :model-value и курсор прыгает при стирании. */
const localPlayerSearch = ref(props.playerSearch)

watch(
  () => props.playerSearch,
  (v) => {
    if (v !== localPlayerSearch.value) {
      localPlayerSearch.value = v
    }
  },
)

function onPlayerSearchInput(value: string) {
  emit('update:playerSearch', value)
}

const newName = ref('')
const newUsername = ref('')
const creating = ref(false)
const createError = ref('')

// Simple10: Ограниченный админ (limited) не может создавать/удалять игроков и делать reset.
const { adminRole } = useAdminAuth()
const canManagePlayers = computed(() => adminRole.value === 'full')
const editorPlayer = ref<Player | null>(null)

function openEditor(player: Player) {
  closeDeleteConfirm()
  editorPlayer.value = player
}

const resetting = ref(false)
const resetError = ref('')

const resetConfirmAnchor = useTemplateRef<HTMLDivElement>('resetConfirmAnchor')

const isResetConfirmOpen = ref(false)
const { secondsLeft: resetConfirmSecondsLeft, start: startResetConfirmCountdown, stop: stopResetConfirmCountdown } = useConfirmCountdown()

// Состояние удаления игрока — id игрока у которого открыто подтверждение.
const deleteConfirmId = ref<number | null>(null)
const { secondsLeft: deleteConfirmSecondsLeft, start: startDeleteConfirmCountdown, stop: stopDeleteConfirmCountdown } = useConfirmCountdown()
const deleting = ref(false)

function openDeleteConfirm(playerId: number) {
  // Simple10: Для limited блокируем удаление игроков.
  if (!canManagePlayers.value) return
  deleteConfirmId.value = playerId
  // Таймер 3 сек — кнопка «Удалить» станет активной только после отсчёта.
  startDeleteConfirmCountdown()
}

function closeDeleteConfirm() {
  deleteConfirmId.value = null
  stopDeleteConfirmCountdown()
}

async function confirmDelete(playerId: number) {
  // Simple10: Для limited блокируем удаление игроков (защита от ручного вызова).
  if (!canManagePlayers.value) return
  deleting.value = true
  try {
    // Удаляем игрока из базы через API.
    await $fetch(`/api/players/${playerId}`, { method: 'DELETE' })
    closeDeleteConfirm()
    // Обновляем список — игрок исчезнет из UI.
    emit('refreshPlayers')
  } catch {
    closeDeleteConfirm()
  } finally {
    deleting.value = false
  }
}

async function onCreatePlayer() {
  // Simple10: Для limited блокируем создание игроков.
  if (!canManagePlayers.value) return
  const name = newName.value.trim()
  if (!name) {
    createError.value = 'Введите имя'
    return
  }
  createError.value = ''
  creating.value = true
  try {
    const rawUsername = newUsername.value.trim()
    const cleanedUsername = rawUsername
      ? rawUsername.replace(/^@+/, '')
      : '@unknown'
    // Пустое поле ника — на сервер уходит @unknown, в БД сохранится так же (normalizePlayerUsername).

    await $fetch('/api/players', {
      method: 'POST',
      body: { name, username: cleanedUsername },
    })
    newName.value = ''
    newUsername.value = ''
    emit('refreshPlayers')
  } catch {
    createError.value = 'Не удалось добавить'
  } finally {
    creating.value = false
  }
}

function closeResetConfirm() {
  // Закрываем подтверждение, чтобы случайно не нажать reset позже.
  isResetConfirmOpen.value = false
  stopResetConfirmCountdown()
}

function openResetConfirm() {
  // Для Reset оставляем таймер, чтобы сложнее было нажать случайно.
  // Simple10: Для limited блокируем reset игроков.
  if (!canManagePlayers.value) return
  if (resetting.value) return
  resetError.value = ''
  isResetConfirmOpen.value = true
  startResetConfirmCountdown()

  // Прокручиваем к панели подтверждения — на больших экранах блок с Reset внизу панели.
  void nextTick(() => {
    resetConfirmAnchor.value?.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' })
  })
}

async function confirmResetPlayers() {
  // Это финальное подтверждение reset — оно появляется только после отдельного шага.
  // Сбрасываем ошибку и показываем состояние загрузки.
  // Simple10: Для limited блокируем reset игроков (защита от ручного вызова).
  if (!canManagePlayers.value) return
  resetError.value = ''
  resetting.value = true
  try {
    // Вызываем API reset — оно обнуляет статистику в таблице players.
    await $fetch('/api/players/reset', { method: 'POST' })
    // Обновляем список игроков, чтобы UI сразу показал новые значения.
    emit('refreshPlayers')
    // Закрываем панель подтверждения после успешного reset.
    closeResetConfirm()
  } catch {
    resetError.value = 'Не удалось сделать reset'
  } finally {
    resetting.value = false
  }
}
</script>
