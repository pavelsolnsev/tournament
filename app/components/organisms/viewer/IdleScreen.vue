<!-- Экран гостя до начала турнира: заглушка с кнопкой «Прошлые турниры» и топ-10 рейтинга под ней. -->
<template>
  <div class="viewer-idle-screen relative isolate flex w-full flex-1 flex-col">
    <div aria-hidden="true" class="viewer-mobile-field pointer-events-none absolute inset-x-0 bottom-0 -z-10 overflow-hidden sm:hidden print:hidden">
      <AtomsRankingStatIcon
        icon="pitch"
        class="absolute -left-36 top-10 h-80 w-80 -rotate-12 text-emerald-900/20 dark:text-emerald-100/15 [&_path]:[vector-effect:non-scaling-stroke]"
      />
      <AtomsRankingStatIcon
        icon="pitch"
        class="absolute -right-36 top-1/2 h-80 w-80 rotate-12 text-brand-700/20 dark:text-brand-200/20 [&_path]:[vector-effect:non-scaling-stroke]"
      />
    </div>
    <div aria-hidden="true" class="viewer-mobile-scene pointer-events-none absolute inset-x-0 top-0 -z-10 max-h-full overflow-hidden opacity-30 dark:opacity-20 sm:hidden print:hidden">
      <video
        v-if="showBgVideo"
        ref="bgVideo"
        class="absolute inset-0 h-full w-full object-cover object-center"
        src="/bg-video.mp4"
        autoplay
        muted
        loop
        playsinline
        preload="none"
        poster="/bg-video-poster.jpg"
      />
    </div>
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
const bgVideo = useTemplateRef<HTMLVideoElement>('bgVideo')
let mobileQuery: MediaQueryList | undefined

function syncBgVideo() {
  showBgVideo.value = mobileQuery?.matches ?? false
}

watch(bgVideo, (video, _previous, onCleanup) => {
  if (!video) return
  video.defaultMuted = true
  video.muted = true
  if (typeof IntersectionObserver === 'undefined') {
    void video.play().catch(() => {})
    return
  }
  const observer = new IntersectionObserver(([entry]) => {
    if (entry?.isIntersecting) {
      if (video.paused) void video.play().catch(() => {})
    } else {
      video.pause()
    }
  }, { threshold: 0.01 })
  observer.observe(video)
  onCleanup(() => observer.disconnect())
})

onMounted(() => {
  mobileQuery = window.matchMedia('(max-width: 639px)')
  syncBgVideo()
  mobileQuery.addEventListener('change', syncBgVideo)
})

onBeforeUnmount(() => {
  mobileQuery?.removeEventListener('change', syncBgVideo)
})
</script>

<style scoped>
.viewer-idle-screen {
  --viewer-intro-height: max(0px, calc(100vh - var(--site-navigation-height, 0px)));
}

@supports (height: 100svh) {
  .viewer-idle-screen {
    --viewer-intro-height: max(0px, calc(100svh - var(--site-navigation-height, 0px)));
  }
}

.viewer-mobile-scene {
  height: var(--viewer-intro-height);
  background: url('/bg-video-poster.jpg') center / cover no-repeat;
  -webkit-mask-image: linear-gradient(#000 52%, rgb(0 0 0 / 65%) 70%, transparent 100%);
  mask-image: linear-gradient(#000 52%, rgb(0 0 0 / 65%) 70%, transparent 100%);
}

.viewer-mobile-field {
  --field-emerald: rgb(16 120 98 / 13%);
  --field-blue: rgb(55 117 206 / 10%);
  --field-stripe: rgb(25 99 100 / 5%);
  top: calc(var(--viewer-intro-height) * .64);
  background-image:
    radial-gradient(ellipse 96% 28rem at 0% 12rem, var(--field-emerald), transparent),
    radial-gradient(ellipse 86% 30rem at 100% 70%, var(--field-blue), transparent),
    repeating-linear-gradient(155deg, transparent 0 3rem, var(--field-stripe) 3rem 6rem);
  -webkit-mask-image: linear-gradient(transparent, #000 9rem, #000 calc(100% - 5rem), transparent);
  mask-image: linear-gradient(transparent, #000 9rem, #000 calc(100% - 5rem), transparent);
}

:global(.dark .viewer-mobile-field) {
  --field-emerald: rgb(45 212 191 / 12%);
  --field-blue: rgb(96 165 250 / 12%);
  --field-stripe: rgb(130 210 236 / 5%);
}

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
