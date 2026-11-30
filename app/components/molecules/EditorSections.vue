<template>
  <div class="flex gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800" role="group" aria-label="Разделы редактора">
    <button
      v-for="section in sections"
      :key="section.id"
      type="button"
      class="min-h-10 min-w-0 flex-1 rounded-lg px-2 text-sm font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
      :class="modelValue === section.id ? 'bg-white text-brand-800 shadow-sm dark:bg-slate-700 dark:text-brand-100' : 'text-slate-600 dark:text-slate-300'"
      :aria-pressed="modelValue === section.id"
      :disabled="disabled"
      @click="emit('update:modelValue', section.id)"
    >{{ section.label }}</button>
  </div>
</template>

<script setup lang="ts" generic="T extends string">
defineProps<{ sections: ReadonlyArray<{ id: T; label: string }>; modelValue: T; disabled: boolean }>()
const emit = defineEmits<{ 'update:modelValue': [section: T] }>()
</script>
