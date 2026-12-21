<template>
  <div class="flex flex-wrap items-center gap-2 bg-slate-50 p-3 dark:bg-slate-800/80 sm:p-4">
    <label class="flex min-w-0 flex-1 basis-full items-center gap-2 rounded-xl border border-slate-300 bg-white px-3 text-slate-500 focus-within:border-emerald-500 dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-400 sm:basis-auto">
      <svg class="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
        <circle cx="11" cy="11" r="6" /><path d="m16 16 4 4" />
      </svg>
      <span class="sr-only">{{ placeholder }}</span>
      <input v-model="query" type="search" :placeholder="placeholder" class="min-h-11 w-full min-w-0 bg-transparent text-base text-slate-900 focus:outline-none dark:text-slate-100 sm:text-sm" />
    </label>
    <div class="flex min-w-0 flex-1 items-center gap-2 md:hidden">
      <MoleculesDropdownSelect
        class="min-w-0 flex-1"
        :model-value="sortKey"
        variant="field"
        title="Сортировать по"
        :options="sortOptions"
        @update:model-value="emit('sort', $event)"
      />
      <button
        type="button"
        class="h-11 w-11 shrink-0 rounded-xl border border-slate-300 bg-emerald-50 text-lg font-bold text-emerald-800 dark:bg-emerald-400/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 dark:border-slate-700 dark:text-emerald-300"
        :aria-label="ascending ? 'Сортировать по убыванию' : 'Сортировать по возрастанию'"
        @click="ascending = !ascending"
      >{{ ascending ? '↑' : '↓' }}</button>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  placeholder: string
  sortKey: string
  sortOptions: { value: string, label: string }[]
}>()

const query = defineModel<string>('query', { required: true })
const ascending = defineModel<boolean>('ascending', { required: true })
const emit = defineEmits<{ sort: [value: string | number] }>()
</script>
