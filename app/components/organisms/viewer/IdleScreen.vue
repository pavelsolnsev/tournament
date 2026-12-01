<!-- Экран гостя до начала турнира: заглушка с кнопкой «Прошлые турниры» и топ-10 рейтинга под ней. -->
<template>
  <div class="relative isolate flex w-full flex-1 flex-col">
    <video
      v-if="showBgVideo"
      class="pointer-events-none absolute inset-0 -z-10 h-full w-full object-cover object-center opacity-25 dark:opacity-15 sm:hidden"
      autoplay
      muted
      loop
      playsinline
      preload="none"
      poster="/bg-video-poster.jpg"
    >
      <source src="/bg-video.mp4" type="video/mp4" />
    </video>
    <div aria-hidden="true" class="viewer-pitch-backdrop pointer-events-none absolute inset-0 -z-10 hidden overflow-hidden sm:block print:hidden">
      <AtomsRankingStatIcon
        icon="pitch"
        class="absolute -left-28 -top-8 h-80 w-80 -rotate-12 text-emerald-900/15 lg:left-[4%] lg:h-[26rem] lg:w-[26rem] dark:text-emerald-100/15 [&_path]:[vector-effect:non-scaling-stroke]"
      />
      <AtomsRankingStatIcon
        icon="pitch"
        class="absolute -right-24 top-20 h-72 w-72 rotate-12 text-brand-700/15 lg:right-[4%] lg:h-96 lg:w-96 dark:text-brand-200/15 [&_path]:[vector-effect:non-scaling-stroke]"
      />
    </div>

    <div class="flex w-full flex-1 flex-col gap-6 px-4 py-6 sm:gap-8 sm:px-6 sm:py-8 lg:gap-6 lg:px-8 2xl:px-12">
      <div
        v-if="showTournamentNotice"
        class="mx-auto flex w-full max-w-sm flex-col items-center gap-5 rounded-2xl border border-dashed border-slate-700 bg-white/90 px-6 py-10 text-center dark:border-slate-400 dark:bg-slate-900/90 sm:border-solid sm:border-emerald-900/20 sm:bg-gradient-to-br sm:from-emerald-50/95 sm:via-white/90 sm:to-brand-50/90 lg:max-w-none lg:flex-row lg:gap-4 lg:py-4 lg:text-left dark:sm:border-emerald-300/25 dark:sm:from-[#203b40]/95 dark:sm:via-slate-900/90 dark:sm:to-[#1b293c]/90"
      >
        <span class="text-5xl lg:text-4xl" aria-hidden="true">⚽</span>
        <p class="text-base font-semibold text-slate-700 dark:text-slate-300 lg:flex-1 lg:text-lg">
          Турнир ещё не начался
        </p>
        <NuxtLink
          to="/tournaments"
          class="inline-flex items-center gap-2.5 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white shadow-md shadow-emerald-900/20 transition-colors duration-200 hover:bg-emerald-800 active:bg-emerald-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 motion-reduce:transition-none lg:shrink-0"
        >
          <span aria-hidden="true">🏆</span>
          Прошлые турниры
        </NuxtLink>
      </div>

      <div v-if="$slots.actions" class="flex justify-end print:hidden">
        <slot name="actions" />
      </div>

      <div class="flex flex-col gap-6 empty:hidden sm:gap-8 lg:flex-row lg:items-start lg:gap-6">
        <div class="flex min-w-0 flex-col gap-6 empty:hidden sm:gap-8 lg:flex-[3] lg:gap-6">
          <OrganismsViewerMonthlyMvpCard :players="players" @refresh-players="emit('refreshPlayers')" />
          <OrganismsViewerStatLeaders :players="players" :teams="teams" @refresh-players="emit('refreshPlayers')" />
        </div>
        <div class="flex min-w-0 flex-col gap-6 empty:hidden sm:gap-8 lg:flex-[2] lg:gap-6">
          <OrganismsViewerTopRatingCard :players="players" @refresh-players="emit('refreshPlayers')" />
          <OrganismsViewerTopTeamsCard :teams="teams" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Player } from '~/types/tournament'

defineProps<{
  players: Player[]
}>()
const emit = defineEmits<{ refreshPlayers: [] }>()
const { data: teams } = useTeamDirectory()

const showTournamentNotice = false
const showBgVideo = ref(false)
let cancelVideoStart: (() => void) | undefined

function syncBgVideo() {
  showBgVideo.value = !window.matchMedia('(min-width: 640px)').matches
}

onMounted(() => {
  const start = () => {
    syncBgVideo()
    window.addEventListener('resize', syncBgVideo)
  }
  if (typeof window.requestIdleCallback === 'function') {
    const id = window.requestIdleCallback(start, { timeout: 3000 })
    cancelVideoStart = () => window.cancelIdleCallback(id)
  } else {
    const id = window.setTimeout(start, 1500)
    cancelVideoStart = () => window.clearTimeout(id)
  }
})

onBeforeUnmount(() => {
  cancelVideoStart?.()
  window.removeEventListener('resize', syncBgVideo)
})
</script>

<style scoped>
.viewer-pitch-backdrop {
  --pitch-emerald: rgba(16, 185, 129, 0.16);
  --pitch-blue: rgba(69, 131, 225, 0.16);
  --pitch-center: rgba(255, 255, 255, 0.5);
  background-image:
    radial-gradient(ellipse 54% 30rem at 10% 4rem, var(--pitch-emerald), transparent),
    radial-gradient(ellipse 54% 32rem at 90% 10rem, var(--pitch-blue), transparent),
    radial-gradient(ellipse 40rem 36rem at 50% 25rem, var(--pitch-center), transparent);
}

:global(.dark .viewer-pitch-backdrop) {
  --pitch-emerald: rgba(45, 212, 191, 0.13);
  --pitch-blue: rgba(96, 165, 250, 0.14);
  --pitch-center: rgba(100, 149, 216, 0.06);
}
</style>
