<template>
  <div
    class="relative isolate flex flex-col justify-center gap-2 overflow-hidden rounded-2xl bg-brand-950 text-white shadow-sm ring-1 ring-inset ring-brand-200/20"
    :class="compact ? 'min-h-24 px-4 py-3 sm:px-6' : 'min-h-32 px-4 py-4 sm:min-h-44 sm:px-8'"
  >
    <span aria-hidden="true" class="stadium absolute inset-y-0 -z-10 aspect-[3/1] h-full" :class="compact ? '-right-6 sm:right-0' : '-right-8 sm:right-0'" />
    <span class="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#eed3a1]">
      <AtomsRankingStatIcon icon="trophy" class="size-4" />
      Сезон {{ season }}
      <span class="h-px w-8 bg-current opacity-60" />
    </span>
    <slot />
  </div>
</template>

<script setup lang="ts">
import type { RankingArchiveSeason } from '~/utils/rankingSeasons'

defineProps<{ season: RankingArchiveSeason, compact?: boolean }>()
</script>

<style scoped>
.stadium {
  background:
    radial-gradient(ellipse 11% 33% at 76.4% 47%, transparent 92%, #24426c 104%),
    url('/ranking-seasons/2026-cover.webp') center / cover;
  background-blend-mode: color;
  mask-image: linear-gradient(to right, transparent, black 64%);
}
</style>
