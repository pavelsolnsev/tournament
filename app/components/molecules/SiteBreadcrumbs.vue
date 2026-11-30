<template>
  <nav v-if="section" aria-label="Хлебные крошки">
    <ol class="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-sm">
      <li class="shrink-0">
        <NuxtLink to="/" :class="linkClass">Главная</NuxtLink>
      </li>
      <li v-if="currentLabel" class="flex min-w-0 items-center gap-2">
        <span aria-hidden="true" class="text-slate-400">/</span>
        <NuxtLink :to="section.to" :class="linkClass">{{ section.label }}</NuxtLink>
      </li>
      <li class="flex min-w-0 max-w-full items-center gap-2">
        <span aria-hidden="true" class="shrink-0 text-slate-400">/</span>
        <span aria-current="page" class="min-w-0 truncate font-semibold text-slate-800 dark:text-slate-100">
          {{ currentLabel || section.label }}
        </span>
      </li>
    </ol>
  </nav>
</template>

<script setup lang="ts">
import { findSiteSection } from '~/utils/siteSections'

defineProps<{ currentLabel?: string }>()

const route = useRoute()
const section = computed(() => findSiteSection(route.path))
const linkClass = 'inline-flex min-h-8 items-center rounded-md font-medium text-brand-700 underline-offset-4 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 dark:text-brand-300'
</script>
