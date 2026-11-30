<template>
  <details class="group rounded-xl border border-slate-200 dark:border-slate-700">
    <summary class="flex min-h-11 cursor-pointer list-none items-center gap-3 rounded-xl px-3 py-2 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 [&::-webkit-details-marker]:hidden">
      <img v-if="upload" :src="previewUrl" alt="" class="h-8 w-8 shrink-0 rounded-full object-cover" />
      <AtomsPlayerAvatar v-else :photo="photo" :fallback-name="playerName" size="md" aria-hidden="true" />
      <span class="flex-1 font-semibold">Фотография</span>
      <svg class="h-4 w-4 shrink-0 text-slate-500 group-open:rotate-180 dark:text-slate-300" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 7.5 5 5 5-5" /></svg>
    </summary>
    <div class="space-y-3 border-t border-slate-200 p-3 dark:border-slate-700">
      <label class="block space-y-1 text-sm">
        <span class="block font-medium">Файл фотографии</span>
        <input v-model="photo" type="text" list="edit-player-photos" placeholder="Выбрать из папки" :disabled="pending || Boolean(upload)" class="block min-h-11 w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3 text-base focus:border-brand-500 dark:border-slate-600 dark:bg-slate-800" />
        <span class="block text-xs text-slate-600 dark:text-slate-400">Очистите поле, чтобы показывать инициалы.</span>
      </label>
      <datalist id="edit-player-photos">
        <option v-for="file in photos" :key="file" :value="file" />
      </datalist>
      <MoleculesPlayerPhotoUpload @change="upload = $event" @pending="pending = $event" />
    </div>
  </details>
</template>

<script setup lang="ts">
defineProps<{ playerName: string }>()
const photo = defineModel<string>()
const upload = defineModel<string | null>('upload', { required: true })
const pending = defineModel<boolean>('pending', { required: true })
const previewUrl = computed(() => `data:image/${upload.value?.startsWith('/9j/') ? 'jpeg' : 'webp'};base64,${upload.value}`)
const photos = Object.keys(import.meta.glob('../../../public/player-photos/*.{webp,png,jpg,jpeg,gif,avif}', { query: '?url', import: 'default' }))
  .map(path => path.slice(path.lastIndexOf('/') + 1)).sort()
</script>
