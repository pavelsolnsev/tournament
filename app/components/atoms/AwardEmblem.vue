<template>
  <span aria-hidden="true" class="inline-flex shrink-0 items-center justify-center">
    <svg v-if="icon === 'goalContributions'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="size-full">
      <path d="M3 10V9a5 5 0 0 1 5-5h11m-3-3 3 3-3 3" />
      <circle cx="12" cy="15.5" r="6.8" />
      <path d="m12 13 2.6 1.8-1 3.1h-3.2l-1-3.1L12 13Zm0 0V9m2.6 5.8 3.7-1.6m-4.7 4.7 2.3 2.8m-5.5-2.8-2.3 2.8m1.3-5.9-3.7-1.6" />
    </svg>
    <svg v-else-if="icon === 'megaphone'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="size-full">
      <path d="M4 8h4l10-5v15L8 13H4a2 2 0 0 1-2-2v-1a2 2 0 0 1 2-2Zm4 0v5m-4 0 2 8h4l-2-8m13-5a4 4 0 0 1 0 5" />
    </svg>
    <svg v-else-if="icon === 'first' || icon === 'second'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="size-full">
      <circle cx="12" cy="12" r="10" />
      <path :d="icon === 'first' ? 'm9 10 3-3v10m-3 0h6' : 'M9 10a3 3 0 1 1 5 2l-5 5h6'" />
    </svg>
    <AtomsRankingStatIcon v-else :icon="icon" class="size-full" />
  </span>
</template>

<script setup lang="ts">
import type { SeasonNominee } from '~/utils/seasonNominees'

defineProps<{ icon: SeasonNominee['awards'][number]['icon'] }>()
</script>
