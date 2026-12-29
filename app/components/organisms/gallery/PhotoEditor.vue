<template>
  <div class="space-y-2">
    <input ref="fileInput" type="file" accept="image/jpeg,image/png,image/webp" class="hidden" @change="choosePhoto" />
    <div v-if="preview === undefined" class="flex flex-wrap gap-2">
      <button type="button" class="photo-action" :disabled="busy" @click="fileInput?.click()">
        {{ nominee.photo || nominee.archivePhoto ? 'Заменить фото' : 'Загрузить фото' }}
      </button>
      <button v-if="nominee.photo" type="button" class="photo-secondary" :disabled="busy" @click="resetPhoto">
        Вернуть {{ fallbackLabel }}
      </button>
    </div>
    <div v-else class="flex flex-wrap gap-2">
      <button type="button" class="photo-action" :disabled="busy" @click="save">
        {{ preview === null ? 'Удалить фото' : 'Сохранить фото' }}
      </button>
      <button type="button" class="photo-secondary" :disabled="busy" @click="cancel">Отмена</button>
    </div>
    <p v-if="error" role="alert" class="text-sm text-red-700 dark:text-red-200">{{ error }}</p>
    <p v-else-if="busy" role="status" class="text-sm">{{ preview === undefined ? 'Открываем фото…' : 'Сохраняем…' }}</p>
    <p v-else-if="preview === null" class="text-sm">Загруженное фото будет удалено из галереи.</p>
    <p v-else-if="preview === undefined" class="text-xs leading-normal text-slate-600 dark:text-slate-300">
      {{ nominee.kind === 'team' ? 'Для команды подойдёт горизонтальный кадр.' : 'Лучше вертикальный кадр 4:5.' }}
      JPG, PNG или WebP до 20 МБ.
    </p>
  </div>
</template>

<script setup lang="ts">
import type { SeasonNominee } from '~/utils/seasonNominees'
import { base64ByteLength } from '~/utils/playerPhotoSize'

const props = defineProps<{ nominee: SeasonNominee }>()
const fallbackLabel = computed(() => {
  if (props.nominee.archivePhoto) return 'исходное фото'
  return props.nominee.kind === 'team' ? 'эмблему' : 'аватар'
})
const emit = defineEmits<{ saved: [photo: string | null] }>()
const preview = defineModel<string | null>('preview')
const busy = defineModel<boolean>('busy', { required: true })
const fileInput = useTemplateRef<HTMLInputElement>('fileInput')
const error = ref('')

function resetPhoto() {
  error.value = ''
  preview.value = null
}

function cancel() {
  error.value = ''
  preview.value = undefined
}

function makePreview(image: HTMLImageElement) {
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('2d')
  if (!context) throw new Error()
  for (const limit of [1600, 1280, 960, 640]) {
    const scale = Math.min(1, limit / Math.max(image.naturalWidth, image.naturalHeight))
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale))
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale))
    context.fillStyle = '#102442'
    context.fillRect(0, 0, canvas.width, canvas.height)
    context.drawImage(image, 0, 0, canvas.width, canvas.height)
    const url = canvas.toDataURL('image/jpeg', 0.88)
    const data = url.split(',')[1]
    if (data && base64ByteLength(data) <= 380_000) return url
  }
  throw new Error()
}

async function choosePhoto() {
  const input = fileInput.value
  const file = input?.files?.[0]
  if (!input || !file) return
  input.value = ''
  if (file.size > 20 * 1024 * 1024) {
    error.value = 'Выберите фотографию до 20 МБ.'
    return
  }
  error.value = ''
  busy.value = true
  const url = URL.createObjectURL(file)
  try {
    const image = new Image()
    image.src = url
    await image.decode()
    preview.value = makePreview(image)
  } catch {
    error.value = 'Не удалось открыть фото. Попробуйте JPG, PNG или WebP.'
  } finally {
    URL.revokeObjectURL(url)
    busy.value = false
  }
}

async function save() {
  if (busy.value || preview.value === undefined) return
  error.value = ''
  busy.value = true
  try {
    const { photo } = await $fetch(`/api/gallery/${props.nominee.season}/${props.nominee.key}`, {
      method: 'PUT',
      body: { photo: preview.value === null ? null : preview.value.split(',')[1] },
    })
    emit('saved', photo)
    preview.value = undefined
  } catch {
    error.value = 'Не удалось сохранить фото. Проверьте права администратора и повторите попытку.'
  } finally {
    busy.value = false
  }
}
</script>

<style scoped>
.photo-action, .photo-secondary {
  @apply min-h-11 rounded-xl px-3 text-sm font-bold transition-colors focus-visible:outline-brand-500 disabled:opacity-50;
}
.photo-action {
  @apply bg-brand-700 text-white hover:bg-brand-800 dark:bg-brand-200 dark:text-brand-950 dark:hover:bg-brand-100;
}
.photo-secondary {
  @apply border border-slate-300 hover:bg-slate-100 dark:border-slate-600 dark:hover:bg-slate-800;
}
</style>
