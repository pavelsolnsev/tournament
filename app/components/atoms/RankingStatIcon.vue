<template>
  <svg width="16" height="16" class="block shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path :d="paths[icon]" />
  </svg>
</template>

<script setup lang="ts">
import type { RankingStatIcon } from '~/utils/rankingStats'

defineProps<{ icon: RankingStatIcon }>()

const paths: Record<RankingStatIcon, string> = {
  pitch: 'M4 4.5h16a1.5 1.5 0 0 1 1.5 1.5v12a1.5 1.5 0 0 1-1.5 1.5H4A1.5 1.5 0 0 1 2.5 18V6A1.5 1.5 0 0 1 4 4.5ZM12 4.5v5m0 5v5M14.5 12a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0ZM2.5 9H5v6H2.5m19-6H19v6h2.5',
  calendar: 'M7 3v4m10-4v4M4 10h16M6 5h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z',
  trophy: 'M7 3.5h10V9a5 5 0 0 1-10 0V3.5ZM7 5.5H3V7a4.5 4.5 0 0 0 4.5 4.5M17 5.5h4V7a4.5 4.5 0 0 1-4.5 4.5M12 14v4m-4 2.5h8M10 18h4l1 2.5H9l1-2.5Z',
  handshake: 'm2 12 4-7 4 2m12 5-4-7-4 2m-8 6 5 5a2 2 0 0 0 3 0l4-4m-9-3 3-3a2 2 0 0 1 3 0l4 4m-9 3 4 3m-1-5 4 4',
  loss: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM9 9l6 6m0-6-6 6',
  ball: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-4 4 3-1.5 4.5h-5L8 11l4-3Zm0 0V3m4 8 4.7-1.8M8 11 3.3 9.2m6.2 6.3L6 19m8.5-3.5L18 19',
  conceded: 'M4 20V6h16v14M4 10h16M8 6v9m8-9v9m-8 2 4 3 4-3',
  difference: 'M5 7h14M5 17h14M12 3v8',
  pass: 'M3 18v-2a6 6 0 0 1 6-6h11m-6-6 6 6-6 6',
  shield: 'M12 21c4.6-2.1 8-5.7 8-10V5.5l-8-3-8 3V11c0 4.3 3.4 7.9 8 10Zm-3-9.5 2 2 4-4',
  star: 'm12 3 2.8 5.6 6.2.9-4.5 4.4 1.1 6.1-5.6-2.9L6.4 20l1.1-6.1L3 9.5l6.2-.9L12 3Z',
  chart: 'M4 19h16M7 15v-4m5 4V6m5 9V9',
}
</script>
