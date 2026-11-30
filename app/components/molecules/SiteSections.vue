<template>
  <nav aria-label="Разделы РФОИ" class="w-full">
    <div class="relative">
      <ul
        ref="sections"
        class="flex touch-pan-x touch-pan-y gap-2 overflow-x-auto scroll-smooth px-0.5 py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden dark:[scrollbar-width:none] motion-reduce:scroll-auto md:grid md:touch-auto md:grid-cols-[repeat(auto-fit,minmax(8.5rem,1fr))] md:overflow-visible md:p-0"
        @scroll.passive="syncScrollEdges"
      >
        <li v-for="section in SITE_SECTIONS" :key="section.to" class="min-w-0 shrink-0">
          <NuxtLink
            :to="section.to"
            :aria-current="activeSection === section ? (currentPath === section.to ? 'page' : 'location') : undefined"
            class="flex h-full min-h-11 items-center justify-center gap-1.5 rounded-xl border border-b-2 px-2.5 py-2 text-sm font-bold leading-none whitespace-nowrap transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-500 motion-reduce:transition-none"
            :class="activeSection === section
              ? 'border-brand-700 border-b-red-500 bg-slate-950 text-white hover:bg-slate-800 dark:border-brand-400 dark:border-b-red-500 dark:bg-slate-950 dark:hover:bg-slate-800'
              : 'border-slate-200 bg-white text-slate-800 hover:border-brand-400 hover:bg-brand-50 hover:text-brand-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:border-brand-400 dark:hover:bg-slate-700 dark:hover:text-white'"
          >
            <span
              class="inline-flex shrink-0 items-center justify-center"
              :class="activeSection === section
                ? 'text-brand-200'
                : 'text-brand-700 dark:text-brand-200'"
            >
              <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path :d="section.icon" />
              </svg>
            </span>
            <span>{{ section.compactLabel ?? section.label }}</span>
          </NuxtLink>
        </li>
      </ul>
      <span
        aria-hidden="true"
        class="pointer-events-none absolute inset-y-1 left-0 w-4 bg-gradient-to-r from-slate-100 to-transparent opacity-0 transition-opacity duration-200 dark:from-slate-900 md:hidden"
        :class="{ 'opacity-100': showLeftFade }"
      />
      <span
        aria-hidden="true"
        class="pointer-events-none absolute inset-y-1 right-0 w-4 bg-gradient-to-l from-slate-100 to-transparent opacity-0 transition-opacity duration-200 dark:from-slate-900 md:hidden"
        :class="{ 'opacity-100': showRightFade }"
      />
    </div>
    <div
      v-if="thumb"
      aria-hidden="true"
      class="relative mx-3 mb-1 mt-1 h-1.5 overflow-hidden rounded-full bg-slate-200 ring-1 ring-inset ring-slate-300/70 dark:bg-slate-800 dark:ring-slate-700 md:hidden"
    >
      <span
        class="absolute inset-y-px rounded-full bg-gradient-to-r from-brand-700 to-brand-500 dark:from-brand-500 dark:to-brand-300"
        :style="{ width: `${thumb.width}%`, left: `${thumb.left}%` }"
      />
    </div>
  </nav>
</template>

<script setup lang="ts">
import { SITE_SECTIONS, findSiteSection } from '~/utils/siteSections'

const route = useRoute()
const currentPath = computed(() => route.path.replace(/\/+$/, '') || '/')
const activeSection = computed(() => findSiteSection(currentPath.value))
const sections = useTemplateRef<HTMLUListElement>('sections')
const showLeftFade = ref(false)
const showRightFade = ref(false)
const thumb = ref<{ width: number, left: number } | null>(null)

function syncScrollEdges() {
  const list = sections.value
  if (!list) return
  const overflow = list.scrollWidth - list.clientWidth
  const scrollLeft = Math.max(0, Math.min(list.scrollLeft, overflow))
  showLeftFade.value = scrollLeft > 2
  showRightFade.value = overflow - scrollLeft > 2
  if (overflow <= 2) {
    thumb.value = null
    return
  }
  const width = Math.max(16, (list.clientWidth / list.scrollWidth) * 100)
  thumb.value = { width, left: (scrollLeft / overflow) * (100 - width) }
}

function revealActiveSection() {
  const list = sections.value
  if (!list) return
  if (list.scrollWidth > list.clientWidth) {
    const active = list.querySelector('[aria-current]')
    if (active) {
      const viewport = list.getBoundingClientRect()
      const tab = active.getBoundingClientRect()
      if (tab.left < viewport.left) list.scrollLeft += tab.left - viewport.left
      else if (tab.right > viewport.right) list.scrollLeft += tab.right - viewport.right
    }
  }
  syncScrollEdges()
}

watch(activeSection, revealActiveSection, { flush: 'post' })

onMounted(() => {
  revealActiveSection()
  window.addEventListener('resize', revealActiveSection)
})

onBeforeUnmount(() => window.removeEventListener('resize', revealActiveSection))
</script>
