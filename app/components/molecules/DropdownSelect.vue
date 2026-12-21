<!-- Выпадающий список вместо нативного select: кнопка-триггер + панель опций. -->
<template>
  <div ref="rootRef" class="relative" :class="isField ? 'flex w-full min-w-0' : 'inline-flex'">
    <!-- Триггер: показывает текущую метку и открывает список по клику. -->
    <button
      ref="triggerRef"
      type="button"
      class="border bg-white text-sm transition-colors focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 dark:text-slate-100"
      :class="isField
        ? ['flex h-11 w-full min-w-0 items-center gap-2 rounded-xl border-slate-300 pl-3 pr-3 text-left font-medium text-slate-800 hover:border-slate-400 focus-visible:border-brand-500 focus-visible:ring-2 focus-visible:ring-brand-500 dark:border-slate-700 dark:bg-transparent dark:hover:border-slate-500', open && 'border-brand-500 ring-2 ring-brand-500 dark:border-brand-400', props.triggerClass]
        : ['inline-flex h-8 w-10 items-center justify-center rounded-lg border-slate-300 text-slate-800 hover:border-slate-400 focus-visible:ring-2 focus-visible:ring-emerald-500/40 dark:border-slate-700/60 dark:bg-slate-900/70 dark:hover:border-slate-500', open && 'border-emerald-400/60 ring-2 ring-emerald-500/25 dark:border-emerald-500/40', props.triggerClass]"
      :title="title"
      :disabled="disabled || !options.length"
      :aria-controls="open ? panelId : undefined"
      :aria-expanded="open"
      aria-haspopup="listbox"
      :aria-label="title ? `${title}: ${currentLabel}` : currentLabel"
      @click="toggle"
      @keydown="onTriggerKeydown"
    >
      <slot name="selection" :label="currentLabel">
        <svg v-if="isField" class="size-4 shrink-0 text-slate-500 dark:text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="m7 15 5 5 5-5M7 9l5-5 5 5" />
        </svg>
        <span class="min-w-0 leading-tight" :class="isField ? 'flex-1 truncate' : 'leading-none'" aria-hidden="true">{{ currentLabel }}</span>
      </slot>
      <svg v-if="isField" class="size-4 shrink-0 text-slate-500 transition-transform duration-200 dark:text-slate-400" :class="open && 'rotate-180'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="m6 9 6 6 6-6" />
      </svg>
    </button>

    <Teleport :to="panelTarget">
      <Transition
        enter-active-class="transition-all duration-150 ease-out"
        enter-from-class="opacity-0 translate-y-1"
        enter-to-class="opacity-100 translate-y-0"
        leave-active-class="pointer-events-none transition-all duration-100 ease-in"
        leave-from-class="opacity-100 translate-y-0"
        leave-to-class="opacity-0 translate-y-1"
        @after-enter="onPanelAfterEnter"
      >
        <div
          v-if="open"
          :id="panelId"
          ref="panelRef"
          class="fixed z-[100] touch-manipulation overflow-y-auto overscroll-contain rounded-xl border bg-white shadow-xl dark:bg-slate-900"
          :class="isField
            ? 'border-slate-200 p-1 dark:border-slate-700'
            : 'min-w-[2.5rem] max-w-xs border-slate-200 py-1 dark:border-slate-700/60'"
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
            tabindex="-1"
            class="flex w-full min-w-0 items-center text-left text-sm transition-colors focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 dark:text-slate-100"
            :class="isField
              ? ['min-h-11 gap-2 rounded-lg px-3 hover:bg-slate-50 focus-visible:bg-slate-50 dark:hover:bg-slate-800 dark:focus-visible:bg-slate-800', isSelected(opt.value) && 'bg-brand-50 font-semibold text-brand-800 dark:bg-brand-950 dark:text-brand-200']
              : ['h-8 px-2 hover:bg-slate-50 focus-visible:bg-slate-50 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-500/30 dark:hover:bg-slate-800/60 dark:focus-visible:bg-slate-800/60', isSelected(opt.value) && 'bg-emerald-500/10 text-emerald-800 dark:text-emerald-200']"
            :aria-selected="isSelected(opt.value)"
            :disabled="opt.disabled"
            :title="opt.label"
            @click="choose(opt.value)"
          >
            <slot name="option" :option="opt">
              <span class="min-w-0 flex-1 truncate leading-tight">{{ opt.label }}</span>
            </slot>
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
  modelValue: string | number | null | undefined
  options: ReadonlyArray<{ value: string | number; label: string; disabled?: boolean }>
  title?: string
  placeholder?: string
  disabled?: boolean
  /** Доп. классы на кнопку-триггер (ширина, у таблиц команд и т.п.). */
  triggerClass?: string
  /** compact — короткая кнопка, field — поле на всю ширину со своим списком. */
  variant?: 'compact' | 'field'
}>(), { title: '', placeholder: '—', disabled: false, triggerClass: '', variant: 'compact' })

const isField = computed(() => props.variant === 'field')

const emit = defineEmits<{
  'update:modelValue': [value: string | number]
}>()

const rootRef = useTemplateRef<HTMLDivElement>('rootRef')
const triggerRef = useTemplateRef<HTMLButtonElement>('triggerRef')
const panelRef = useTemplateRef<HTMLDivElement>('panelRef')
const panelTarget = computed(() => rootRef.value?.closest('dialog') ?? 'body')
const panelId = useId()

const open = ref(false)

// Сравниваем значения как строки — так совпадает с прежним select (value были строками).
const isSelected = (v: string | number) => String(v) === String(props.modelValue)

const currentLabel = computed(() => {
  const found = props.options.find((o) => isSelected(o.value))
  return found?.label ?? props.placeholder
})

const panelStyle = ref<Record<string, string>>({ visibility: 'hidden' })

// Координаты панели в viewport — тот же зазор 4px, что и в StepStandingsTeamPickers.
const DROPDOWN_GAP_PX = 4
const VIEW_EDGE_PX = 8

async function positionPanel() {
  await nextTick()
  const el = rootRef.value
  const panel = panelRef.value
  if (!open.value || !el || !panel) return
  const r = el.getBoundingClientRect()
  const viewport = window.visualViewport
  const top = viewport?.offsetTop ?? 0
  const left = viewport?.offsetLeft ?? 0
  const height = viewport?.height ?? window.innerHeight
  const width = viewport?.width ?? window.innerWidth
  if (!r.width || r.bottom < top || r.top > top + height) {
    close()
    return
  }
  const spaceAbove = r.top - top - DROPDOWN_GAP_PX - VIEW_EDGE_PX
  const spaceBelow = top + height - r.bottom - DROPDOWN_GAP_PX - VIEW_EDGE_PX
  const preferredHeight = Math.min(panel.scrollHeight + panel.offsetHeight - panel.clientHeight, height * 0.7, 320)
  const openUp = spaceBelow < preferredHeight && spaceAbove > spaceBelow
  const panelHeight = Math.max(0, Math.min(preferredHeight, openUp ? spaceAbove : spaceBelow))
  const maxWidth = width - VIEW_EDGE_PX * 2
  const panelWidth = Math.min(isField.value ? r.width : panel.offsetWidth, maxWidth)
  panelStyle.value = {
    top: `${openUp ? r.top - DROPDOWN_GAP_PX - panelHeight : r.bottom + DROPDOWN_GAP_PX}px`,
    left: `${Math.max(left + VIEW_EDGE_PX, Math.min(r.left, left + width - VIEW_EDGE_PX - panelWidth))}px`,
    maxHeight: `${panelHeight}px`,
    maxWidth: `${isField.value ? maxWidth : Math.min(320, maxWidth)}px`,
    ...(isField.value ? { width: `${r.width}px` } : {}),
  }
}

// После анимации входа пересчитываем — к этому моменту панель в DOM, координаты стабильны.
function onPanelAfterEnter() {
  if (import.meta.server) return
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      void positionPanel()
      if (open.value && document.activeElement === triggerRef.value) focusSelectedOption()
    })
  })
}

function optionButtons() {
  return [...(panelRef.value?.querySelectorAll<HTMLButtonElement>('button:not(:disabled)') ?? [])]
}

function focusOption(button: HTMLButtonElement | undefined) {
  button?.focus({ preventScroll: true })
  button?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' })
}

function focusSelectedOption(fromEnd = false) {
  const buttons = optionButtons()
  focusOption(buttons.find(button => button.getAttribute('aria-selected') === 'true') ?? buttons.at(fromEnd ? -1 : 0))
}

function close(restoreFocus = false) {
  if (restoreFocus) triggerRef.value?.focus({ preventScroll: true })
  open.value = false
}

function dismissFromKeyboard(event: KeyboardEvent) {
  event.preventDefault()
  event.stopPropagation()
  close(true)
}

async function showPanel(fromEnd = false) {
  if (open.value || triggerRef.value?.matches(':disabled')) return
  panelStyle.value = { visibility: 'hidden' }
  open.value = true
  await positionPanel()
  await nextTick()
  if (open.value) focusSelectedOption(fromEnd)
}

function toggle() {
  if (open.value) close(true)
  else void showPanel()
}

function onTriggerKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && open.value) dismissFromKeyboard(event)
  if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
  event.preventDefault()
  if (open.value) focusSelectedOption(event.key === 'ArrowUp')
  else void showPanel(event.key === 'ArrowUp')
}

function onPanelKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    dismissFromKeyboard(event)
    return
  }
  if (event.key === 'Tab') {
    close(true)
    return
  }
  const buttons = optionButtons()
  const index = buttons.indexOf(document.activeElement as HTMLButtonElement)
  let next: number
  switch (event.key) {
    case 'Home': next = 0; break
    case 'End': next = buttons.length - 1; break
    case 'ArrowDown': next = Math.min(buttons.length - 1, index + 1); break
    case 'ArrowUp': next = Math.max(0, index - 1); break
    default: return
  }
  event.preventDefault()
  focusOption(buttons[next])
}

function choose(v: string | number) {
  if (triggerRef.value?.matches(':disabled')) return
  emit('update:modelValue', v)
  close(true)
}

watch(() => props.disabled || !props.options.length, disabled => {
  if (disabled) close()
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
  window.visualViewport?.addEventListener('resize', onScrollOrResize)
  window.visualViewport?.addEventListener('scroll', onScrollOrResize)
})

onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', onPointerDownDoc, true)
  window.removeEventListener('scroll', onScrollOrResize, true)
  window.removeEventListener('resize', onScrollOrResize)
  window.visualViewport?.removeEventListener('resize', onScrollOrResize)
  window.visualViewport?.removeEventListener('scroll', onScrollOrResize)
})
</script>
