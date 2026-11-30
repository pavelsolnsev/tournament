<template>
  <div>
    <button
      v-if="!open"
      type="button"
      title="Автоматически распределить по рейтингу"
      class="flex h-11 w-full items-center justify-center gap-2 rounded-xl border px-5 text-sm font-semibold
             transition-colors
             border-emerald-600/50 bg-emerald-50 text-emerald-700
             hover:border-emerald-600 hover:bg-emerald-100 hover:text-emerald-800
             active:bg-emerald-200
             dark:border-emerald-500/60 dark:bg-emerald-500/10 dark:text-emerald-300
             dark:hover:border-emerald-500 dark:hover:bg-emerald-500/20 dark:hover:text-emerald-200
             dark:active:bg-emerald-500/30
             focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50"
      @click="open = true"
    >
      <span aria-hidden="true" class="text-base leading-none">⚡</span>
      По рейтингу
    </button>
    <!-- ─── Шаг 2: выбор количества команд ─── -->
    <template v-else>
      <div class="flex flex-col gap-4">
        <div class="flex items-center gap-3">
          <span
            class="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400"
            aria-hidden="true"
          >
            <span class="text-lg leading-none">⚡</span>
          </span>
          <h3 class="text-base font-semibold leading-tight text-slate-800 dark:text-slate-100">
            На сколько команд делим?
          </h3>
        </div>

        <div
          class="grid grid-cols-3 gap-2.5 sm:gap-3"
          role="group"
          aria-label="Количество команд"
        >
          <button
            v-for="n in [2, 3, 4]"
            :key="n"
            type="button"
            class="flex min-h-[4.75rem] flex-col items-center justify-center gap-1 rounded-xl border px-1 py-3 transition-colors
                   focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-100 dark:focus-visible:ring-offset-slate-800"
            :class="
              modelValue === n
                ? 'border-emerald-500/70 bg-emerald-500/15 shadow-sm ring-1 ring-emerald-500/30 dark:bg-emerald-500/20 dark:ring-emerald-500/25'
                : 'border-slate-200/90 bg-white/90 dark:border-slate-600/70 dark:bg-slate-900/50 md:hover:border-slate-300 dark:md:hover:border-slate-500 md:hover:bg-slate-50/90 dark:md:hover:bg-slate-800/70'
            "
            :aria-pressed="modelValue === n"
            @click="emit('update:modelValue', n)"
          >
            <span
              class="text-2xl font-bold tabular-nums leading-none"
              :class="modelValue === n ? 'text-emerald-700 dark:text-emerald-300' : 'text-slate-800 dark:text-slate-100'"
            >
              {{ n }}
            </span>
            <span
              class="text-[11px] font-medium leading-tight text-slate-500 dark:text-slate-400"
              :class="modelValue === n && 'text-emerald-700/90 dark:text-emerald-400/90'"
            >
              ≈ {{ Math.ceil(freePlayerCount / n) }} чел.
            </span>
          </button>
        </div>

        <div
          class="flex flex-col gap-2.5 border-t border-slate-200/80 pt-4 dark:border-slate-600/60 sm:flex-row sm:items-stretch sm:gap-3"
        >
          <button
            type="button"
            class="order-2 min-h-[2.75rem] flex-1 rounded-xl border border-slate-300/90 bg-white/80 px-4 text-sm font-medium text-slate-600 transition-colors
                   dark:border-slate-600 dark:bg-slate-900/40 dark:text-slate-300
                   md:hover:border-slate-400 dark:md:hover:border-slate-500 md:hover:bg-slate-50 dark:md:hover:bg-slate-800/80 md:hover:text-slate-800 dark:md:hover:text-slate-100
                   focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-500/40 sm:order-1"
            @click="open = false"
          >
            Отмена
          </button>

          <button
            type="button"
            class="order-1 min-h-[2.75rem] flex-[2] rounded-xl bg-emerald-500 px-4 text-sm font-semibold text-white shadow-sm transition-colors
                   dark:text-slate-900 dark:shadow-emerald-950/20
                   md:hover:bg-emerald-400 active:bg-emerald-600 dark:md:hover:bg-emerald-400
                   focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-100 dark:focus-visible:ring-offset-slate-800 sm:order-2"
            @click="onConfirm"
          >
            <span class="sm:hidden">Распределить ({{ modelValue }})</span>
            <span class="hidden sm:inline">Распределить на {{ modelValue }}</span>
          </button>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

defineProps<{
  modelValue: number
  freePlayerCount: number
}>()

const emit = defineEmits<{
  'update:modelValue': [value: number]
  distribute: []
}>()

// Флаг: открыт ли шаг выбора количества команд.
const open = ref(false)

function onConfirm() {
  // Закрываем панель и запускаем распределение.
  open.value = false
  emit('distribute')
}

</script>
