<template>
  <button
    type="button"
    class="group flex w-full min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-sm outline-offset-4 transition-colors duration-200 hover:border-brand-400 focus-visible:outline-brand-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:hover:border-brand-300"
    aria-haspopup="dialog"
    :aria-label="`${nominee.name}. ${awardList}. Открыть фото и номинации`"
  >
    <span class="relative isolate flex w-full items-end justify-center text-white" :class="nominee.season === '2025' ? 'aspect-[4/3]' : 'aspect-[10/11]'">
      <AtomsNomineePortrait class="absolute inset-0 -z-20" :nominee="nominee" />
      <span class="absolute inset-x-0 bottom-0 -z-10 h-1/3 bg-gradient-to-t from-[#09152b] via-[#09152b]/65 to-transparent" />
      <span class="absolute right-3 top-3 grid size-8 place-items-center rounded-full bg-brand-950/55 transition-colors group-hover:bg-brand-950">
        <svg aria-hidden="true" class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6m0-6-7 7M10 20H4v-6m0 6 7-7" /></svg>
      </span>
      <span class="px-2 pb-4 text-xl font-extrabold leading-tight tracking-tight min-[360px]:max-[539px]:text-2xl">{{ nominee.name }}</span>
    </span>
    <span class="grid w-full flex-1 divide-x divide-slate-200 py-4 dark:divide-slate-700" :class="nominee.awards.length > 1 && 'grid-cols-2'">
      <span v-for="award in nominee.awards" :key="award.stat" class="flex min-w-0 flex-col items-center justify-center gap-1 px-1">
        <AtomsAwardLaurels class="w-12 text-[#946423] dark:text-[#e8c68b]">
          <AtomsAwardEmblem :icon="award.icon" class="size-5" />
        </AtomsAwardLaurels>
        <span class="text-xs font-medium leading-tight text-slate-600 dark:text-slate-300">{{ award.title }}</span>
        <strong class="text-base leading-tight tracking-tight tabular-nums min-[540px]:max-[579px]:text-sm min-[840px]:max-[879px]:text-sm">{{ award.result }}</strong>
      </span>
    </span>
  </button>
</template>

<script setup lang="ts">
import type { SeasonNominee } from '~/utils/seasonNominees'

const props = defineProps<{ nominee: SeasonNominee }>()
const awardList = computed(() => props.nominee.awards.map(item => `${item.title} — ${item.result}`).join(', '))
</script>
