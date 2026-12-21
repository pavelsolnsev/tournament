<template>
  <span v-if="cards.length" class="ml-1 inline-flex max-w-full flex-wrap items-center gap-1 align-middle">
    <span v-for="card in cards" :key="card.key" :title="card.label" class="inline-flex max-w-full flex-wrap items-center gap-0.5">
      <span
        v-for="number in card.count"
        :key="number"
        class="h-3.5 w-2.5 -rotate-6 rounded-sm ring-1 ring-inset ring-black/10"
        :class="card.color"
        aria-hidden="true"
      />
      <span class="sr-only">{{ card.label }}: {{ card.count }}</span>
    </span>
  </span>
</template>

<script setup lang="ts">
import type { rosterCards } from '~/utils/rosterStats'

defineProps<{ cards: (typeof rosterCards[number] & { count: number })[] }>()
</script>
