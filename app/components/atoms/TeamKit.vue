<template>
  <svg
    viewBox="0 2 32 27"
    preserveAspectRatio="none"
    class="shrink-0 drop-shadow-sm"
    :style="{ color: kitColor }"
    aria-hidden="true"
  >
    <path fill="currentColor" stroke="currentColor" stroke-linejoin="round" d="m11 3-6 2.5-4 7.2L6 16l2-3v15h16V13l2 3 5-3.3-4-7.2L21 3c-1 4-9 4-10 0Z" />
    <path fill="#0f172a" fill-opacity=".16" d="m8 13 2-5v18h12V8l2 5v15H8Z" />
    <path fill="none" stroke="white" stroke-opacity=".8" stroke-width="1.6" d="M10.8 3.2Q12 8 16 8t5.2-4.8M2.3 10.6l5 3.2m22.4-3.2-5 3.2" />
    <path fill="white" fill-opacity=".8" d="M17.5 11h3v1.7L19 14l-1.5-1.3Z" />
  </svg>
</template>

<script setup lang="ts">
import { teamMarkerRgb } from '~/composables/useTeamColors'

const props = defineProps<{ marker: string }>()

const kitColor = computed(() => {
  if (props.marker === '⚪') return '#e2e8f0'
  if (props.marker === '⚫') return '#374151'
  return `rgb(${teamMarkerRgb(props.marker)})`
})
</script>
