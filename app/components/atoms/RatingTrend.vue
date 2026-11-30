<template>
  <svg
    v-if="direction"
    class="h-[0.85em] w-[0.85em] shrink-0"
    :class="direction > 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-700 dark:text-red-400'"
    viewBox="0 0 12 12"
    fill="currentColor"
    role="img"
    :aria-label="label"
  >
    <title>{{ label }}</title>
    <path :d="direction > 0 ? 'M6 2.5 11 9H1Z' : 'M6 9.5 1 3h10Z'" />
  </svg>
</template>

<script setup lang="ts">
const props = defineProps<{ trend: number | null | undefined }>()
const direction = computed(() => Math.sign(Number(props.trend) || 0))
const label = computed(() => direction.value > 0 ? 'Рейтинг вырос' : 'Рейтинг снизился')
</script>
