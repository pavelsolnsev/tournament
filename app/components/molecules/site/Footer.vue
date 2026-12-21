<template>
  <footer class="relative isolate mt-auto shrink-0 overflow-hidden border-t border-slate-200 bg-white pb-[max(1rem,env(safe-area-inset-bottom))] pt-5 dark:border-slate-700 dark:bg-slate-950 print:hidden">
    <div class="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-r from-emerald-400/10 via-transparent to-transparent" />
    <AtomsPitchDecoration class="pointer-events-none absolute -left-12 -top-10 -z-10 w-80 -rotate-12 text-emerald-700/[0.07] dark:text-emerald-300/[0.07]" />
    <div class="mx-auto flex w-full max-w-4xl flex-col gap-4 px-4 sm:px-6 md:flex-row md:items-center md:justify-between" :class="wide && 'lg:max-w-none lg:px-8 2xl:px-12'">
      <MoleculesTournamentRootLink class="flex w-fit items-center gap-3 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500">
        <img src="/logorfoi.png" alt="" width="48" height="48" class="size-12 shrink-0 object-contain" />
        <span>
          <span class="block text-lg font-extrabold leading-tight tracking-wide text-slate-950 dark:text-white">РФОИ</span>
          <span class="block text-sm leading-snug text-slate-600 dark:text-slate-300">Раменское Футбол | Открытые Игры</span>
        </span>
      </MoleculesTournamentRootLink>
      <nav aria-label="Ссылки в подвале" class="flex min-w-0 flex-col gap-2 text-sm font-semibold">
        <div class="grid grid-cols-2 gap-2">
          <NuxtLink to="/info" class="section-tab bg-emerald-700 text-white hover:bg-emerald-800 dark:bg-emerald-400/15 dark:text-emerald-300 dark:hover:bg-emerald-400/25">
            <AtomsRankingStatIcon icon="ball" class="hidden size-4 min-[375px]:block" />
            Запись на игру
          </NuxtLink>
          <NuxtLink to="/tournaments" class="section-tab border border-slate-200 text-slate-800 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-100">
            <AtomsRankingStatIcon icon="trophy" class="hidden size-4 min-[375px]:block" />
            Архив турниров
          </NuxtLink>
        </div>
        <div class="flex flex-wrap items-center justify-between gap-x-3 text-[13px] text-slate-600 dark:text-slate-300 min-[375px]:text-sm">
          <a href="https://vk.com/rmsfootball" target="_blank" rel="noopener noreferrer" aria-label="Сообщество РФОИ во ВКонтакте">
            <AtomsVkLogoIcon />
            Группа
          </a>
          <a :href="VK_ORGANIZER_URL" target="_blank" rel="noopener noreferrer">Организатор в ВК</a>
          <a href="https://t.me/RmsFootball" target="_blank" rel="noopener noreferrer">
            <svg viewBox="0 0 24 24" class="size-4 text-sky-600 dark:text-sky-400" fill="currentColor" aria-hidden="true">
              <path d="M21.8 4.6 18.6 20c-.2 1-1 1.2-1.8.6l-5.1-3.8-2.5 2.4c-.3.3-.5.5-1 .5l.4-5.2 9.5-8.6c.4-.4-.1-.6-.6-.3L5.7 13l-5-1.6c-1.1-.3-1.1-1 .2-1.5l19.5-7.5c.9-.3 1.7.3 1.4 2.2Z" />
            </svg>
            Telegram
          </a>
        </div>
      </nav>
    </div>
  </footer>
</template>

<script setup lang="ts">
import { VK_ORGANIZER_URL } from '~/utils/footballCommunity'

defineProps<{ wide: boolean }>()
</script>

<style scoped>
nav > div:last-child a {
  @apply inline-flex min-h-10 items-center gap-1.5 rounded-md transition-colors hover:text-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 dark:hover:text-emerald-300;
}
</style>
