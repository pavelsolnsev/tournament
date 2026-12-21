<template>
  <span ref="anchorPoint" hidden />
  <Teleport to="body">
    <div
      ref="panel"
      class="fixed z-40 grid h-[9.625rem] auto-rows-[minmax(1.75rem,1fr)] grid-cols-2 gap-1 overflow-y-auto overscroll-contain rounded-xl border border-slate-300 bg-white p-1.5 shadow-lg shadow-slate-950/20 dark:border-slate-600 dark:bg-slate-950 dark:shadow-slate-950/60"
      :style="panelStyle"
      role="group"
      aria-label="События игрока"
      @keydown.esc.stop="closeFromKeyboard"
    >
      <div
        v-for="field in fields"
        :key="field.key"
        class="grid min-w-0 grid-cols-[1fr_auto_1fr] items-stretch overflow-hidden rounded-lg ring-1 ring-inset"
        :class="tones[field.key]"
        :title="field.label"
      >
        <button
          type="button"
          class="counter"
          :aria-label="`Уменьшить — ${field.label}`"
          :disabled="disabled || !stats?.[field.key]"
          @click="emit('change', field.key, -1)"
        >−</button>
        <span class="grid w-8 place-items-center" aria-hidden="true">
          <AtomsRankingStatIcon v-if="'icon' in field" :icon="field.icon" class="size-6" />
          <span v-else class="h-5 w-3.5 -rotate-6 rounded-sm ring-1 ring-inset ring-black/10" :class="field.color" />
        </span>
        <button
          type="button"
          class="counter"
          :aria-label="`Увеличить — ${field.label}`"
          :disabled="disabled"
          @click="emit('change', field.key, 1)"
        >+</button>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import type { PlayerMatchStats, StatKey } from '~/composables/tournament-standings/types'
import { rosterCards, rosterFields } from '~/utils/rosterStats'

defineProps<{ stats?: PlayerMatchStats; disabled?: boolean }>()
const emit = defineEmits<{ change: [key: StatKey, delta: 1 | -1]; close: [] }>()
const fields = [...rosterFields, ...rosterCards]
const tones: Record<StatKey, string> = {
  goals: 'bg-emerald-50 text-emerald-800 ring-emerald-200 dark:bg-emerald-400/10 dark:text-emerald-200 dark:ring-emerald-400/20',
  assists: 'bg-sky-50 text-sky-800 ring-sky-200 dark:bg-sky-400/10 dark:text-sky-200 dark:ring-sky-400/20',
  saves: 'bg-violet-50 text-violet-800 ring-violet-200 dark:bg-violet-400/10 dark:text-violet-200 dark:ring-violet-400/20',
  yellows: 'bg-amber-50 text-amber-800 ring-amber-200 dark:bg-yellow-400/10 dark:text-yellow-200 dark:ring-yellow-400/20',
  reds: 'bg-red-50 text-red-800 ring-red-200 dark:bg-red-400/10 dark:text-red-200 dark:ring-red-400/20',
}
const panel = ref<HTMLElement | null>(null)
const anchorPoint = ref<HTMLElement | null>(null)
const panelStyle = ref<Record<string, string>>({ visibility: 'hidden' })
const edge = 8
const gap = 4
let trigger: HTMLButtonElement | null = null
let siteNavigation: HTMLElement | null = null
let frame = 0
let resizeObserver: ResizeObserver | undefined

function positionPanel() {
  const element = panel.value
  if (!element || !trigger) return

  const anchor = trigger.getBoundingClientRect()
  if (!anchor.width) return

  const viewport = window.visualViewport
  const viewportTop = viewport?.offsetTop ?? 0
  const viewportLeft = viewport?.offsetLeft ?? 0
  const viewportBottom = viewportTop + (viewport?.height ?? window.innerHeight)
  const viewportWidth = viewport?.width ?? document.documentElement.clientWidth
  const navigationBottom = siteNavigation?.getBoundingClientRect().bottom ?? viewportTop
  const timerTop = document.querySelector('[data-match-timer]')?.getBoundingClientRect().top ?? viewportBottom
  const top = Math.max(viewportTop, navigationBottom) + edge
  const bottom = Math.min(viewportBottom, timerTop) - edge

  if (anchor.bottom <= top - edge || anchor.top >= bottom + edge || top >= bottom) {
    emit('close')
    return
  }

  const height = Math.min(element.offsetHeight, bottom - top)
  const above = anchor.top - gap - top
  const below = bottom - anchor.bottom - gap
  const preferredTop = below < height && above > below ? anchor.top - gap - height : anchor.bottom + gap
  const width = Math.min(anchor.width - edge, viewportWidth - edge * 2)
  const left = Math.max(viewportLeft + edge, Math.min(anchor.left + gap, viewportLeft + viewportWidth - width - edge))

  panelStyle.value = {
    top: `${Math.max(top, Math.min(preferredTop, bottom - height))}px`,
    left: `${left}px`,
    width: `${width}px`,
    maxHeight: `${bottom - top}px`,
  }
}

function schedulePosition() {
  if (frame) return
  frame = requestAnimationFrame(() => {
    frame = 0
    positionPanel()
  })
}

function onOutsideClick(event: MouseEvent) {
  const target = event.target as Node
  if (!panel.value?.contains(target) && !trigger?.contains(target)) emit('close')
}

function closeFromKeyboard() {
  trigger?.focus({ preventScroll: true })
  emit('close')
}

onMounted(() => {
  trigger = anchorPoint.value?.parentElement?.querySelector(':scope > button') ?? null
  siteNavigation = document.querySelector('[data-site-navigation]')
  positionPanel()
  if (trigger?.matches(':focus-visible')) {
    void nextTick(() => panel.value?.querySelector<HTMLButtonElement>('button:enabled')?.focus({ preventScroll: true }))
  }
  if (trigger && typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(schedulePosition)
    resizeObserver.observe(trigger)
    if (panel.value) resizeObserver.observe(panel.value)
    if (siteNavigation) resizeObserver.observe(siteNavigation)
    const timer = document.querySelector('[data-match-timer]')
    if (timer) resizeObserver.observe(timer)
  }
  document.addEventListener('click', onOutsideClick, true)
  window.addEventListener('scroll', schedulePosition, true)
  window.addEventListener('resize', schedulePosition)
  window.visualViewport?.addEventListener('scroll', schedulePosition)
  window.visualViewport?.addEventListener('resize', schedulePosition)
})

onBeforeUnmount(() => {
  if (panel.value?.contains(document.activeElement)) trigger?.focus({ preventScroll: true })
  resizeObserver?.disconnect()
  if (frame) cancelAnimationFrame(frame)
  document.removeEventListener('click', onOutsideClick, true)
  window.removeEventListener('scroll', schedulePosition, true)
  window.removeEventListener('resize', schedulePosition)
  window.visualViewport?.removeEventListener('scroll', schedulePosition)
  window.visualViewport?.removeEventListener('resize', schedulePosition)
})
</script>

<style scoped>
.counter {
  @apply grid touch-manipulation place-items-center rounded-lg text-xl font-bold leading-none transition-colors duration-200 enabled:hover:bg-black/5 enabled:active:bg-black/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-current disabled:opacity-25 dark:enabled:hover:bg-white/10 dark:enabled:active:bg-white/15;
}
</style>
