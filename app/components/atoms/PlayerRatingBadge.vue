<!-- Атом PlayerRatingBadge: рейтинг игрока отдельным чипом — эмодзи уровня и число. -->
<template>
  <span
    v-if="parts"
    class="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg bg-cyan-50 px-1.5 py-0.5 font-bold text-cyan-800 ring-1 ring-inset ring-cyan-600/20 dark:bg-cyan-400/10 dark:text-cyan-200 dark:ring-cyan-300/20"
    :class="variant === 'roster' ? 'min-h-7 text-sm' : 'min-h-6 text-xs'"
    :title="`Рейтинг: ${parts.value}`"
  >
    <span v-if="variant === 'roster'" class="sr-only">Рейтинг на старте</span>
    <span v-if="parts.tier" aria-hidden="true" class="grid size-4 shrink-0 place-items-center rounded bg-cyan-100 text-[11px] leading-none dark:bg-slate-950/50">{{ parts.tier }}</span>
    <span class="min-w-8 text-right tabular-nums">{{ parts.value }}</span>
    <slot />
  </span>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(defineProps<{
  /** Готовая подпись вида «⭐️ 45.0» из playerLabelRatingParts; пусто или не задано — рейтинга нет. */
  rating?: string | null
  variant?: 'default' | 'roster'
}>(), { rating: null, variant: 'default' })

// Делим подпись на эмодзи уровня и само число. Число выводим отдельно, чтобы задать ему
// моноширинные цифры и минимальную ширину — тогда чипы в списке встают ровным столбиком.
const parts = computed(() => {
  const raw = (props.rating ?? '').trim()
  if (!raw) return null
  const lastSpace = raw.lastIndexOf(' ')
  if (lastSpace === -1) return { tier: '', value: raw }
  return { tier: raw.slice(0, lastSpace), value: raw.slice(lastSpace + 1) }
})
</script>
