<template>
  <svg
    class="h-4 w-4 shrink-0"
    viewBox="0 0 24 24"
    role="img"
    :aria-label="label"
    fill="none"
    stroke="currentColor"
    stroke-width="1.7"
    stroke-linecap="round"
    stroke-linejoin="round"
  >
    <title>{{ label }}</title>
    <path v-if="captain" d="M12 22c4.4-2 8-5.3 8-10V5l-8-3-8 3v7c0 4.7 3.6 8 8 10Zm-2.7-10 1.8 1.8 3.6-3.6" />
    <path v-else d="m12 3 2.75 5.57 6.15.9-4.45 4.33 1.05 6.13L12 17.04l-5.5 2.89 1.05-6.13L3.1 9.47l6.15-.9L12 3Z" />
  </svg>
</template>

<script setup lang="ts">
const props = defineProps<{ captain?: boolean }>()
const label = computed(() => props.captain ? 'Капитан' : 'Основной игрок')
</script>
