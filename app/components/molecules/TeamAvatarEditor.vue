<template>
  <fieldset class="min-w-0 space-y-3 rounded-xl border border-slate-200 p-3 dark:border-slate-700">
    <legend class="px-1 text-sm font-semibold">Аватарка</legend>
    <div class="flex min-w-0 items-center gap-3">
      <AtomsTeamMarkerOrLogo :team-name="teamName" :avatar="avatar" size="xl" aria-hidden="true" />
      <label class="min-w-0 flex-1">
        <span class="sr-only">Готовая аватарка команды</span>
        <select
          v-model="avatar"
          class="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-2 text-sm dark:border-slate-600 dark:bg-slate-800"
          :disabled="pending || Boolean(upload)"
        >
          <option :value="null">По умолчанию</option>
          <option v-if="original && !library.includes(original)" :value="original">Текущая аватарка</option>
          <option v-for="file in library" :key="file" :value="file">{{ file }}</option>
        </select>
      </label>
    </div>
    <MoleculesPlayerPhotoUpload preserve-transparency @change="upload = $event" @pending="pending = $event" />
  </fieldset>
</template>

<script setup lang="ts">
defineProps<{ teamName: string; original: string | null }>()
const avatar = defineModel<string | null>('avatar', { required: true })
const upload = defineModel<string | null>('upload', { required: true })
const pending = defineModel<boolean>('pending', { required: true })

const library = Object.keys(import.meta.glob('../../../public/team-photos/*.{webp,png,jpg,jpeg,gif,avif}', { query: '?url', import: 'default' }))
  .map(path => path.slice(path.lastIndexOf('/') + 1))
  .sort((a, b) => a.localeCompare(b, 'ru'))
</script>
