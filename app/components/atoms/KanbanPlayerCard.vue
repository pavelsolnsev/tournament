<template>
  <div class="flex min-w-0 max-w-full items-stretch rounded-xl transition-colors" :class="cardClass">
    <button
      type="button"
      :data-player-id="player.id"
      class="flex min-h-11 min-w-0 flex-1 select-none items-center gap-2 rounded-xl px-2.5 py-1.5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-500/60"
      :class="{ 'pr-1': removable }"
      :aria-pressed="isSelected"
      @click.stop="emit('click')"
    >
      <!-- Аватар: фото из public/player-photos/ или инициалы -->
      <picture v-if="photoJpg" class="block h-7 w-7 shrink-0 overflow-hidden rounded-full">
        <source v-if="photoWebp" :srcset="photoWebp" type="image/webp" />
        <img
          :src="photoJpg"
          :alt="playerName"
          class="h-full w-full object-cover"
          loading="lazy"
          decoding="async"
        />
      </picture>
      <span
        v-else
        class="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-200 text-[10px] font-semibold uppercase text-slate-600 dark:bg-slate-700 dark:text-slate-300"
        aria-hidden="true"
      >{{ initials }}</span>

      <span
        class="min-w-0 flex-1 whitespace-normal break-words text-sm leading-snug"
        :class="isSelected ? 'font-semibold text-emerald-700 dark:text-emerald-300' : 'text-slate-800 dark:text-slate-100'"
      >{{ playerName }}</span>

      <!-- Рейтинг — всегда справа, не усекается -->
      <AtomsPlayerRatingBadge :rating="rating" />

      <!-- Иконка обмена — видна когда этот игрок — цель для свапа -->
      <span
        v-if="isSwapTarget"
        class="shrink-0 text-[11px] leading-none text-slate-400 dark:text-slate-600"
        aria-hidden="true"
      >⇄</span>
    </button>
    <button
      v-if="removable"
      type="button"
      class="min-h-11 w-9 shrink-0 rounded-xl text-lg leading-none text-slate-500 transition-colors hover:bg-red-500/10 hover:text-red-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-red-500/50 dark:text-slate-400 dark:hover:text-red-300"
      :aria-label="`Убрать из турнира: ${playerName}`"
      :title="`Убрать из турнира: ${playerName}`"
      @click.stop="emit('remove')"
    >×</button>
  </div>
</template>

<script setup lang="ts">
import type { Player } from '~/types/tournament'
import { computed } from 'vue'
import { getPlayerDisplayName, playerLabelRatingParts } from '~/composables/usePlayerDisplay'
import { playerPhotoPublicUrl, playerPhotoWebpPublicUrl } from '~/utils/playerPhotoUrl'

const props = defineProps<{
  player: Player
  /** Этот игрок сейчас выбран для перемещения или обмена. */
  isSelected: boolean
  /** Другой игрок выбран и этот — цель для свапа (из другой команды). */
  isSwapTarget: boolean
  removable: boolean
}>()

const emit = defineEmits<{ click: []; remove: [] }>()

const playerName = computed(() => getPlayerDisplayName(props.player) || '—')
const rating = computed(() => playerLabelRatingParts(props.player).rating)

// URL фото (jpg и webp). null если фото нет.
const photoJpg = computed(() => playerPhotoPublicUrl(props.player.photo))
const photoWebp = computed(() => playerPhotoWebpPublicUrl(props.player.photo))

// Инициал для fallback-кружка.
const initials = computed(() => playerName.value.charAt(0).toUpperCase())

// Фон и кольцо зависят от состояния выбора/свапа.
const cardClass = computed(() => {
  if (props.isSelected)
    return 'bg-emerald-500/15 ring-2 ring-emerald-500/60 dark:bg-emerald-500/20 dark:ring-emerald-500/50'
  if (props.isSwapTarget)
    return 'bg-white dark:bg-slate-900/40 ring-1 ring-slate-300/60 dark:ring-slate-700/50 md:hover:ring-emerald-400/50 md:hover:bg-emerald-500/5'
  return 'bg-white dark:bg-slate-900/40 md:hover:bg-slate-50 dark:md:hover:bg-slate-900/60'
})
</script>
