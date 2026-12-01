<template>
  <NuxtLink to="/" :aria-label="viewer ? undefined : label" @click.capture="setHomeMode(viewer === true && isAdmin, $event)">
    <slot>{{ label }}</slot>
  </NuxtLink>
</template>

<script setup lang="ts">
const props = defineProps<{ viewer?: boolean }>()
const { isAdmin } = useAdminAuth()
const { setHomeMode } = useTournamentViewerPreview()
const label = computed(() => isAdmin.value && !props.viewer ? 'Управление' : 'Главная')
</script>
