<template>
  <article class="relative min-w-0 rounded-xl border border-slate-200 bg-white/90 p-3 transition-colors duration-200 hover:border-brand-400 hover:bg-brand-50/95 motion-reduce:transition-none dark:border-slate-700/70 dark:bg-slate-800/90 dark:hover:border-brand-400 dark:hover:bg-slate-700/95 sm:p-4">
    <h4 class="flex items-center gap-2 text-sm font-bold leading-tight text-slate-900 dark:text-white">
      <span class="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-900" :class="appearance.iconColor">
        <AtomsRankingStatIcon :icon="appearance.icon" />
      </span>
      {{ title }}
    </h4>
    <component
      :is="to ? NuxtLink : 'button'"
      :to="to"
      :type="to ? undefined : 'button'"
      :aria-haspopup="to ? undefined : 'dialog'"
      class="mt-2 flex min-h-11 w-full min-w-0 items-center gap-2 rounded-lg p-2 text-left before:absolute before:inset-0 before:rounded-xl focus:outline-none focus-visible:before:ring-2 focus-visible:before:ring-brand-500 sm:gap-3"
      @click="emit('activate')"
    >
      <slot name="avatar" />
      <span class="min-w-0 flex-1">
        <span class="block break-words text-sm font-semibold leading-tight text-slate-800 dark:text-slate-100 sm:text-base">{{ name }}</span>
        <slot />
      </span>
      <span class="shrink-0 text-right">
        <span class="block text-xl font-bold leading-none tabular-nums" :class="appearance.iconColor">{{ value }}</span>
        <span class="mt-1 block text-xs leading-none text-slate-600 dark:text-slate-300">{{ label }}</span>
      </span>
    </component>
  </article>
</template>

<script setup lang="ts">
import { NuxtLink } from '#components'
import type { RouteLocationRaw } from 'vue-router'
import { rankingStatAppearance, type RankingStatKey } from '~/utils/rankingStats'

const props = withDefaults(defineProps<{
  stat: RankingStatKey
  title: string
  name: string
  value: string
  label: string
  to?: RouteLocationRaw
}>(), { to: undefined })
const emit = defineEmits<{ activate: [] }>()
const appearance = computed(() => rankingStatAppearance(props.stat))
</script>
