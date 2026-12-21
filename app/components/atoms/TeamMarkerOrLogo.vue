<template>
  <span class="inline-flex shrink-0 align-middle" :class="sizes[size]">
    <picture v-if="logo.src && !imageFailed" class="block size-full">
      <source v-if="logo.fallback" :srcset="logo.src" type="image/webp" />
      <img
        ref="logoImage"
        :src="logo.fallback ?? logo.src"
        :alt="teamName"
        class="block size-full rounded-full object-cover"
        loading="lazy"
        decoding="async"
        @error="imageFailed = true"
      />
    </picture>
    <span
      v-else
      class="grid size-full place-items-center rounded-full bg-slate-200/80 text-slate-600 ring-1 ring-inset ring-slate-400/25 dark:bg-slate-700/60 dark:text-slate-300 dark:ring-slate-500/30"
      :style="marker ? { color: `rgb(${teamMarkerRgb(marker)})` } : undefined"
      aria-hidden="true"
    >
      <span class="h-[65%] w-[55%] bg-current [clip-path:polygon(50%_0,100%_15%,100%_52%,87%_75%,50%_100%,13%_75%,0_52%,0_15%)]" />
    </span>
  </span>
</template>

<script setup lang="ts">
import { teamMarkerRgb } from '~/composables/useTeamColors'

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
const sizes = { xs: 'size-4', sm: 'size-5', md: 'size-6', lg: 'size-8', xl: 'size-10' }

watch(() => logo.value.src, () => { imageFailed.value = false })

onMounted(() => {
  const image = logoImage.value
  if (logo.value.src && image?.complete && image.naturalWidth === 0) imageFailed.value = true
})
</script>
