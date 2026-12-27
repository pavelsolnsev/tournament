<template>
  <nav aria-label="Разделы итогов" class="min-w-0 border-y border-slate-200 text-sm text-slate-600 dark:border-slate-700/80 dark:text-slate-300 print:hidden">
    <details ref="menu" class="group">
      <summary class="flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-md font-medium transition-colors duration-200 hover:text-emerald-800 focus-visible:ring-2 focus-visible:ring-emerald-500 dark:hover:text-emerald-300 [&::-webkit-details-marker]:hidden">
        <svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true">
          <path d="M4 6h1m4 0h11M4 12h1m4 0h11M4 18h1m4 0h11" />
        </svg>
        Разделы итогов
        <svg class="ml-auto size-4 transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </summary>
      <div class="grid grid-cols-2 gap-x-2 pb-2 sm:grid-cols-3 lg:grid-cols-4">
        <a
          v-for="item in navItems"
          :key="item.href"
          :href="item.href"
          class="flex min-h-10 items-center rounded-lg px-2 py-1 text-[13px] leading-tight transition-colors duration-200 hover:bg-emerald-500/10 hover:text-emerald-800 focus-visible:ring-2 focus-visible:ring-emerald-500 dark:hover:text-emerald-300 sm:text-sm"
          @click="onNavClick($event, item.href)"
        >
          {{ item.label }}
        </a>
      </div>
    </details>
  </nav>
</template>

<script setup lang="ts">
import { onUnmounted, ref } from 'vue'

defineProps<{ navItems: { href: string; label: string }[] }>()
const menu = ref<HTMLDetailsElement>()

const SCROLL_ROOT_SELECTOR = '#scroll-root'
const NAV_SCROLL_PADDING_PX = 12
const NAV_SCROLL_DURATION_MS = 420
let navScrollRafId: number | null = null

function animateScrollTop(root: HTMLElement, targetTop: number) {
  if (navScrollRafId !== null) {
    cancelAnimationFrame(navScrollRafId)
    navScrollRafId = null
  }

  const startTop = root.scrollTop
  const distance = targetTop - startTop
  if (Math.abs(distance) < 1) return
  const startTs = performance.now()

  const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

  const step = (now: number) => {
    const elapsed = now - startTs
    const progress = Math.min(1, elapsed / NAV_SCROLL_DURATION_MS)
    const eased = easeInOutCubic(progress)
    root.scrollTop = startTop + distance * eased
    if (progress < 1) {
      navScrollRafId = requestAnimationFrame(step)
    } else {
      navScrollRafId = null
    }
  }

  navScrollRafId = requestAnimationFrame(step)
}

function onNavClick(e: MouseEvent, href: string) {
  if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
  const id = href.startsWith('#') ? href.slice(1) : href
  const el = document.getElementById(id)
  const root = document.querySelector(SCROLL_ROOT_SELECTOR)
  if (el && root instanceof HTMLElement) {
    e.preventDefault()
    if (menu.value) menu.value.open = false
    el.setAttribute('tabindex', '-1')
    el.focus({ preventScroll: true })
    const rootRect = root.getBoundingClientRect()
    const elRect = el.getBoundingClientRect()
    const top = root.scrollTop + (elRect.top - rootRect.top) - NAV_SCROLL_PADDING_PX - (parseFloat(getComputedStyle(root).scrollPaddingTop) || 0)
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) root.scrollTop = Math.max(0, top)
    else animateScrollTop(root, Math.max(0, top))
  }
  if (import.meta.client) {
    history.replaceState(history.state, '', href)
  }
}

onUnmounted(() => {
  if (navScrollRafId !== null) {
    cancelAnimationFrame(navScrollRafId)
    navScrollRafId = null
  }
})
</script>
