<template>
  <!-- WebP + запасной PNG: старый Safari (до iOS 14) берёт PNG из img, остальные — WebP из source. -->
  <picture v-if="logoSrc && logoFallbackSrc" class="inline-flex shrink-0" :class="boxClass">
    <source :srcset="logoSrc" type="image/webp" />
    <img
      ref="logoImage"
      :src="logoFallbackSrc"
      :alt="teamName"
      class="h-full w-full overflow-hidden rounded-full object-cover"
      loading="lazy"
      decoding="async"
      @error="imageFailed = true"
    />
  </picture>
  <img
    v-else-if="imageSrc"
    ref="logoImage"
    :src="imageSrc"
    :alt="logoSrc ? teamName : 'Без логотипа'"
    :class="boxClass"
    class="shrink-0 overflow-hidden rounded-full object-cover"
    loading="lazy"
    decoding="async"
    @error="imageFailed = true"
  />
  <span
    v-else
    class="inline-flex shrink-0 items-center justify-center leading-none"
    :class="[boxClass, emojiClass]"
    aria-hidden="true"
  >{{ marker }}</span>
</template>

<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    teamName: string
    marker?: string
    avatar?: string | null
    /** xs таблица/строки, sm по умолчанию, md крупнее, lg/xl — шапки и карточки. */
    size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  }>(),
  { size: 'sm', avatar: undefined, marker: '' },
)

const logo = useTeamAvatar(() => props.teamName, () => props.avatar)
const logoImage = useTemplateRef<HTMLImageElement>('logoImage')
const imageFailed = ref(false)
const logoSrc = computed(() => !props.marker && imageFailed.value ? null : logo.value.src)
const logoFallbackSrc = computed(() => logo.value.fallback)
const imageSrc = computed(() => logoSrc.value ?? (props.marker ? null : '/team-photos/logo.jpg'))

watch(() => logo.value.src, () => { imageFailed.value = false })

onMounted(() => {
  const image = logoImage.value
  if (logoSrc.value && image?.complete && image.naturalWidth === 0) imageFailed.value = true
})

// Одна сетка размеров для картинки и для эмодзи — так круг логотипа совпадает с «кружком» маркера.
const boxClass = computed(() => {
  switch (props.size) {
    case 'xs':
      return 'h-4 w-4'
    case 'sm':
      return 'h-5 w-5'
    case 'md':
      return 'h-6 w-6'
    case 'lg':
      return 'h-8 w-8'
    case 'xl':
      return 'h-10 w-10'
    default:
      return 'h-5 w-5'
  }
})

// Кегль чуть крупнее клетки, чтобы 🔴 визуально заполнял тот же диаметр, что и фото в круге.
const emojiClass = computed(() => {
  switch (props.size) {
    case 'xs':
      return 'text-sm'
    case 'sm':
      return 'text-lg'
    case 'md':
      return 'text-xl'
    case 'lg':
      return 'text-2xl'
    case 'xl':
      return 'text-3xl'
    default:
      return 'text-lg'
  }
})
</script>
