<template>
  <div class="flex min-h-full flex-col">
    <div ref="siteNavigation" class="top-0 z-20 shrink-0 print:hidden" :class="showSiteSections ? 'md:sticky' : 'sticky'">
      <header class="border-b border-slate-200 bg-white pt-[env(safe-area-inset-top)] dark:border-slate-800 dark:bg-slate-950">
        <div
          class="mx-auto flex min-h-14 w-full max-w-4xl flex-wrap items-center justify-between gap-x-2 gap-y-1 px-4 py-1 max-[359px]:gap-x-1 max-[359px]:px-2 sm:px-6"
          :class="wideHome && wideHomeClass"
        >
          <div class="flex min-w-0 items-center gap-2 max-[359px]:gap-1 sm:gap-3">
            <MoleculesTournamentRootLink class="shrink-0 rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500">
              <img src="/logorfoi.png" alt="" width="36" height="36" decoding="async" class="h-8 w-8 shrink-0 object-contain sm:h-9 sm:w-9" />
            </MoleculesTournamentRootLink>
            <AtomsMatchStatusBadge :status="matchStatus" role="status" class="max-[359px]:px-1.5 max-[359px]:[&>svg]:hidden" />
            <span v-if="isAdmin" class="min-w-0 truncate text-xs font-semibold text-emerald-700 dark:text-emerald-400 sm:text-sm">
              {{ adminRole === 'limited' ? 'Режим судьи' : 'Админ' }}
            </span>
          </div>
          <div class="ml-auto flex shrink-0 items-center gap-px sm:gap-1">
            <AtomsHeaderRefreshButton :busy="false" @click="reloadWithScrollRestore" />
            <AtomsFeedbackButton />
            <AtomsThemeToggle />
            <OrganismsAdminHeaderSession />
          </div>
        </div>
      </header>
      <div v-if="showSiteSections" class="border-b border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-900">
        <div class="mx-auto w-full max-w-4xl px-4 py-1 sm:px-6 md:py-3" :class="wideHome && wideHomeClass">
          <MoleculesSiteSections />
        </div>
      </div>
    </div>
    <div ref="pageHost" data-page-host class="relative flex-1" :class="wideHome && 'flex flex-col'">
      <slot />
    </div>
    <MoleculesDirectoryCardVeil />
    <footer class="mt-auto shrink-0 border-t border-slate-200 bg-white px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4 dark:border-slate-800 dark:bg-slate-950 sm:px-6 print:hidden">
      <div class="mx-auto flex w-full max-w-4xl flex-wrap items-center justify-between gap-3 text-sm" :class="wideHome && 'lg:max-w-none lg:px-2 2xl:px-6'">
        <p class="text-slate-600 dark:text-slate-300">РФОИ — Раменское Футбол | Открытые Игры</p>
        <nav aria-label="Ссылки в подвале" class="flex flex-wrap items-center gap-x-4 gap-y-2">
          <NuxtLink to="/info" class="font-semibold text-brand-700 hover:underline dark:text-brand-300">Где поиграть в футбол в Раменском</NuxtLink>
          <NuxtLink
            to="/tournaments"
            class="font-semibold text-brand-700 transition-colors hover:text-brand-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 dark:text-brand-300 dark:hover:text-brand-200"
          >
            Список турниров
          </NuxtLink>
          <a
            href="https://vk.com/rmsfootball"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Сообщество РФОИ во ВКонтакте"
            class="inline-flex items-center gap-2 font-semibold text-brand-700 transition-colors hover:text-brand-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 dark:text-brand-300 dark:hover:text-brand-200"
          >
            <AtomsVkLogoIcon />
            Группа РФОИ в ВК
          </a>
          <a :href="VK_ORGANIZER_URL" target="_blank" rel="noopener noreferrer" class="font-semibold text-brand-700 hover:underline dark:text-brand-300">Организатор в ВК</a>
          <a href="https://t.me/RmsFootball" target="_blank" rel="noopener noreferrer" class="font-semibold text-brand-700 hover:underline dark:text-brand-300">Telegram</a>
        </nav>
      </div>
    </footer>
    <MoleculesFeedbackModal />
  </div>
</template>

<script setup lang="ts">
import { useAdminAuth } from '~/composables/useAdminAuth'
import { useAdminSiteSections } from '~/composables/useAdminSiteSections'
import { tournamentStateKey } from '~/composables/useTournamentState'
import { useTournamentViewerPreview } from '~/composables/useTournamentViewerPreview'
import { reloadWithScrollRestore } from '~/utils/reloadWithScrollRestore'
import { VK_ORGANIZER_URL } from '~/utils/footballCommunity'

const { isAdmin, adminRole } = useAdminAuth()
const route = useRoute()
const showAdminSiteSections = useAdminSiteSections()
const { showViewerPreview } = useTournamentViewerPreview()
const wideHome = computed(() => route.path === '/' && (!isAdmin.value || showViewerPreview.value))
const wideHomeClass = 'lg:max-w-none lg:px-8 2xl:px-12'
const tournament = inject(tournamentStateKey)!
const matchStatus = computed(() => tournament.serverState.value?.matchStatus ?? 'upcoming')
const showSiteSections = computed(() =>
  !isAdmin.value || showViewerPreview.value ||
  (adminRole.value === 'full' && route.path === '/' && showAdminSiteSections.value),
)
const siteNavigation = useTemplateRef<HTMLElement>('siteNavigation')
const pageHost = useTemplateRef<HTMLElement>('pageHost')
let scrollRoot: HTMLElement | null = null
let observer: ResizeObserver | null = null

function syncScrollPadding() {
  if (scrollRoot && siteNavigation.value) {
    const navigationHeight = `${siteNavigation.value.offsetHeight}px`
    const isSticky = getComputedStyle(siteNavigation.value).position === 'sticky'
    scrollRoot.style.scrollPaddingTop = isSticky ? navigationHeight : '0px'
    pageHost.value?.style.setProperty('--site-navigation-height', navigationHeight)
  }
}

watch(showSiteSections, syncScrollPadding, { flush: 'post' })

onMounted(() => {
  scrollRoot = document.getElementById('scroll-root')
  syncScrollPadding()
  window.addEventListener('resize', syncScrollPadding)
  if (typeof ResizeObserver !== 'undefined' && siteNavigation.value) {
    observer = new ResizeObserver(syncScrollPadding)
    observer.observe(siteNavigation.value)
  }
})

onBeforeUnmount(() => {
  observer?.disconnect()
  window.removeEventListener('resize', syncScrollPadding)
  scrollRoot?.style.removeProperty('scroll-padding-top')
})
</script>
