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
    <AtomsTeamKit v-else :marker="marker" class="size-full" />
  </span>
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
const sizes = { xs: 'size-4', sm: 'size-5', md: 'size-6', lg: 'size-8', xl: 'size-10' }

watch(() => logo.value.src, () => { imageFailed.value = false })

onMounted(() => {
  const image = logoImage.value
  if (logo.value.src && image?.complete && image.naturalWidth === 0) imageFailed.value = true
})
</script>
