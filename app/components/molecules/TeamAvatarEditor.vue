<template>
  <fieldset class="min-w-0 space-y-3 rounded-xl border border-slate-200 p-3 dark:border-slate-700">
    <legend class="px-1 text-sm font-semibold">Аватарка</legend>
    <div class="flex min-w-0 items-center gap-3">
      <AtomsTeamMarkerOrLogo :team-name="teamName" :avatar="avatar" size="xl" aria-hidden="true" />
      <MoleculesDropdownSelect
        :model-value="avatar ?? ''"
        :options="options"
        :disabled="pending || Boolean(upload)"
        class="flex-1"
        title="Готовая аватарка команды"
        variant="field"
        @update:model-value="avatar = String($event) || null"
      />
    </div>
    <MoleculesPlayerPhotoUpload preserve-transparency @change="upload = $event" @pending="pending = $event" />
  </fieldset>
</template>

<script setup lang="ts">
const props = defineProps<{ teamName: string; original: string | null }>()
const avatar = defineModel<string | null>('avatar', { required: true })
const upload = defineModel<string | null>('upload', { required: true })
const pending = defineModel<boolean>('pending', { required: true })

const library = Object.keys(import.meta.glob('../../../public/team-photos/*.{webp,png,jpg,jpeg,gif,avif}', { query: '?url', import: 'default' }))
  .map(path => path.slice(path.lastIndexOf('/') + 1))
  .sort((a, b) => a.localeCompare(b, 'ru'))
const libraryOptions = library.map(file => ({ value: file, label: file }))
const options = computed(() => [
  { value: '', label: 'По умолчанию' },
  ...(props.original && !library.includes(props.original) ? [{ value: props.original, label: 'Текущая аватарка' }] : []),
  ...libraryOptions,
])
</script>
