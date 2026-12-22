<template>
  <nav aria-label="Разделы итогов" class="flex flex-wrap gap-1.5 print:hidden">
    <a
      v-for="item in navItems"
      :key="item.href"
      :href="item.href"
      class="inline-flex min-h-9 items-center rounded-lg border border-slate-200 bg-white px-2.5 text-[13px] font-semibold text-slate-700 transition-colors hover:border-emerald-500 hover:text-emerald-800 focus-visible:ring-2 focus-visible:ring-emerald-500 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-200 dark:hover:border-emerald-400 dark:hover:text-emerald-300 sm:text-sm"
      @click="onNavClick($event, item.href)"
    >
      {{ item.label }}
    </a>
  </nav>
</template>

<script setup lang="ts">
import { onUnmounted } from 'vue'

defineProps<{ navItems: { href: string; label: string }[] }>()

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
  e.preventDefault()
  const id = href.startsWith('#') ? href.slice(1) : href
  const el = document.getElementById(id)
  const root = document.querySelector(SCROLL_ROOT_SELECTOR)
  if (el && root instanceof HTMLElement) {
    const rootRect = root.getBoundingClientRect()
    const elRect = el.getBoundingClientRect()
    const top = root.scrollTop + (elRect.top - rootRect.top) - NAV_SCROLL_PADDING_PX - (parseFloat(getComputedStyle(root).scrollPaddingTop) || 0)
    animateScrollTop(root, Math.max(0, top))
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
