<!-- Выпадающий список вместо нативного select: кнопка-триггер + панель опций. -->
<template>
  <div ref="rootRef" class="relative" :class="isField ? 'flex w-full min-w-0' : 'inline-flex'">
    <!-- Триггер: показывает текущую метку и открывает список по клику. -->
    <button
      type="button"
      class="border bg-white text-sm transition-colors focus:outline-none dark:text-slate-100"
      :class="isField
        ? ['flex h-11 w-full min-w-0 items-center gap-2 rounded-xl border-slate-300 pl-3 pr-3 text-left font-medium text-slate-800 hover:border-slate-400 focus-visible:border-brand-500 focus-visible:ring-2 focus-visible:ring-brand-500 dark:border-slate-700 dark:bg-transparent dark:hover:border-slate-500', open && 'border-brand-500 ring-2 ring-brand-500 dark:border-brand-400']
        : ['inline-flex h-8 w-10 items-center justify-center rounded-lg border-slate-300 text-slate-800 hover:border-slate-400 focus-visible:ring-2 focus-visible:ring-emerald-500/40 dark:border-slate-700/60 dark:bg-slate-900/70 dark:hover:border-slate-500', open && 'border-emerald-400/60 ring-2 ring-emerald-500/25 dark:border-emerald-500/40', props.triggerClass]"
      :title="title"
      :aria-expanded="open"
      aria-haspopup="listbox"
      :aria-label="isField ? `${title ?? 'Список'}: ${currentLabel}` : title"
      @click="toggle"
      @keydown.escape.prevent="close"
    >
      <svg v-if="isField" class="size-4 shrink-0 text-slate-500 dark:text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="m7 15 5 5 5-5M7 9l5-5 5 5" />
      </svg>
      <span class="min-w-0 leading-tight" :class="isField ? 'flex-1 truncate' : 'leading-none'" :aria-hidden="isField ? undefined : true">{{ currentLabel }}</span>
      <svg v-if="isField" class="size-4 shrink-0 text-slate-500 transition-transform duration-200 dark:text-slate-400" :class="open && 'rotate-180'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="m6 9 6 6 6-6" />
      </svg>
    </button>

    <!-- Панель опций: fixed + Teleport — как у выбора хозяев/гостей, не режется overflow родителя. -->
    <Teleport to="body">
      <Transition
        enter-active-class="transition-all duration-150 ease-out"
        enter-from-class="opacity-0 translate-y-1"
        enter-to-class="opacity-100 translate-y-0"
        leave-active-class="transition-all duration-100 ease-in"
        leave-from-class="opacity-100 translate-y-0"
        leave-to-class="opacity-0 translate-y-1"
        @after-enter="onPanelAfterEnter"
      >
        <div
          v-if="open"
          ref="panelRef"
          class="fixed z-[100] touch-manipulation overflow-y-auto overscroll-contain rounded-xl border bg-white shadow-xl dark:bg-slate-900"
          :class="isField
            ? 'max-h-[min(20rem,70vh)] border-slate-200 p-1 dark:border-slate-700'
            : 'min-w-[2.5rem] max-w-[min(100vw-1rem,20rem)] border-slate-200 py-1 dark:border-slate-700/60'"
          :style="panelStyle"
          role="listbox"
          :aria-label="title"
          @keydown="onPanelKeydown"
        >
          <button
            v-for="opt in options"
            :key="String(opt.value)"
            type="button"
            role="option"
            class="flex w-full min-w-0 items-center text-left text-sm transition-colors focus:outline-none dark:text-slate-100"
            :class="isField
              ? ['min-h-11 gap-2 rounded-lg px-3 hover:bg-slate-50 focus-visible:bg-slate-50 dark:hover:bg-slate-800 dark:focus-visible:bg-slate-800', isSelected(opt.value) && 'bg-brand-50 font-semibold text-brand-800 dark:bg-brand-950 dark:text-brand-200']
              : ['h-8 px-2 hover:bg-slate-50 focus-visible:bg-slate-50 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-500/30 dark:hover:bg-slate-800/60 dark:focus-visible:bg-slate-800/60', isSelected(opt.value) && 'bg-emerald-500/10 text-emerald-800 dark:text-emerald-200']"
            :aria-selected="isSelected(opt.value)"
            @click="choose(opt.value)"
          >
            <span class="min-w-0 flex-1 truncate leading-tight">{{ opt.label }}</span>
            <svg v-if="isField && isSelected(opt.value)" class="size-4 shrink-0 text-brand-600 dark:text-brand-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="m5 12 5 5L20 7" />
            </svg>
          </button>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

const props = withDefaults(defineProps<{
  modelValue: string | number
  options: ReadonlyArray<{ value: string | number; label: string }>
  title?: string
  /** Доп. классы на кнопку-триггер (ширина, у таблиц команд и т.п.). */
  triggerClass?: string
  /** compact — короткая кнопка, field — поле на всю ширину со своим списком. */
  variant?: 'compact' | 'field'
}>(), { variant: 'compact' })

const isField = computed(() => props.variant === 'field')

const emit = defineEmits<{
  'update:modelValue': [value: string | number]
}>()

const rootRef = useTemplateRef<HTMLDivElement>('rootRef')
const panelRef = useTemplateRef<HTMLDivElement>('panelRef')

const open = ref(false)

// Сравниваем значения как строки — так совпадает с прежним select (value были строками).
const isSelected = (v: string | number) => String(v) === String(props.modelValue)

const currentLabel = computed(() => {
  const found = props.options.find((o) => isSelected(o.value))
  return found?.label ?? '—'
})

const panelStyle = ref<{ top: string; left: string; width?: string }>({ top: '0px', left: '0px' })

// Координаты панели в viewport — тот же зазор 4px, что и в StepStandingsTeamPickers.
const DROPDOWN_GAP_PX = 4

async function positionPanel() {
  await nextTick()
  const el = rootRef.value
  if (!el) return
  const r = el.getBoundingClientRect()
  const panelH = panelRef.value?.offsetHeight ?? 0
  const spaceBelow = window.innerHeight - r.bottom
  const openUp = panelH > 0 && spaceBelow < panelH + DROPDOWN_GAP_PX && r.top > spaceBelow
  panelStyle.value = {
    top: `${Math.max(8, (openUp ? r.top - panelH : r.bottom) + (openUp ? -DROPDOWN_GAP_PX : DROPDOWN_GAP_PX))}px`,
    left: `${r.left}px`,
    ...(isField.value ? { width: `${r.width}px` } : {}),
  }
}

// После анимации входа пересчитываем — к этому моменту панель в DOM, координаты стабильны.
function onPanelAfterEnter() {
  if (import.meta.server) return
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      void positionPanel()
    })
  })
}

function onPanelKeydown(ev: KeyboardEvent) {
  if (ev.key === 'Escape') {
    close()
    return
  }
  if (ev.key !== 'ArrowDown' && ev.key !== 'ArrowUp') return
  const buttons = [...(panelRef.value?.querySelectorAll('button') ?? [])]
  const index = buttons.indexOf(document.activeElement as HTMLButtonElement)
  const next = ev.key === 'ArrowDown' ? index + 1 : index - 1
  const target = buttons[Math.min(buttons.length - 1, Math.max(0, next))]
  if (!target) return
  ev.preventDefault()
  target.focus()
}

function toggle() {
  open.value = !open.value
  if (open.value) void positionPanel()
}

function close() {
  open.value = false
}

function choose(v: string | number) {
  emit('update:modelValue', v)
  close()
}

// При открытии пересчитываем позицию (скролл, ресайз).
watch(open, (v) => {
  if (v) void positionPanel()
})

function onPointerDownDoc(ev: PointerEvent) {
  if (!open.value) return
  const t = ev.target as Node
  if (rootRef.value?.contains(t)) return
  if (panelRef.value?.contains(t)) return
  close()
}

function onScrollOrResize() {
  if (open.value) void positionPanel()
}

onMounted(() => {
  document.addEventListener('pointerdown', onPointerDownDoc, true)
  window.addEventListener('scroll', onScrollOrResize, true)
  window.addEventListener('resize', onScrollOrResize)
})

onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', onPointerDownDoc, true)
  window.removeEventListener('scroll', onScrollOrResize, true)
  window.removeEventListener('resize', onScrollOrResize)
})
</script>
