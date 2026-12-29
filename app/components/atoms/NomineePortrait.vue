<template>
  <span class="isolate flex max-w-full items-center justify-center overflow-hidden bg-brand-950">
    <img
      v-if="src && !broken"
      :src="src"
      :alt="nominee.name"
      :width="archive && full ? 960 : undefined"
      :height="archive && full ? (nominee.season === '2025' ? 1280 : 1440) : undefined"
      :class="[
        full ? 'h-auto max-h-[var(--portrait-height)] w-auto' : 'absolute inset-0 size-full',
        full || nominee.kind === 'team' ? 'object-contain' : 'object-cover',
        !full && archive && (nominee.season === '2025' ? framing2025[archive] : 'object-bottom'),
      ]"
      :loading="full ? 'eager' : 'lazy'"
      decoding="async"
      @error="broken = true"
    />
    <span v-else class="medallion relative flex items-center justify-center" :class="full ? 'aspect-[2/3] w-[calc(var(--portrait-height)*2/3)] max-w-full' : 'size-full pb-8'">
      <AtomsPitchDecoration class="absolute w-[150%] max-w-none -rotate-12 text-brand-100/10" />
      <span class="gold-rim relative aspect-square w-[46%] rounded-full p-1" :class="full ? 'max-w-44' : 'max-w-32'">
        <AtomsTeamMarkerOrLogo v-if="nominee.kind === 'team'" :team-name="nominee.name" :avatar="nominee.avatar" class="!size-full rounded-full border-4 border-brand-950 bg-white" />
        <AtomsPlayerAvatar v-else :photo="nominee.avatar" :fallback-name="nominee.name" size="lg" class="!size-full border-4 border-brand-950 !ring-0 [&>span]:!text-3xl" />
      </span>
    </span>
  </span>
</template>

<script setup lang="ts">
import type { SeasonNominee } from '~/utils/seasonNominees'

const props = withDefaults(defineProps<{ nominee: SeasonNominee, preview?: string | null, full?: boolean }>(), { preview: undefined })
const framing2025: Record<string, string> = {
  rating: 'origin-[60%_58%] scale-[1.75]',
  'runner-up': 'origin-left scale-[1.15]',
  games: 'origin-right scale-[1.15]',
  trashtalk: 'origin-[50%_67%] scale-[1.75]',
}
const photo = computed(() => props.preview === undefined ? props.nominee.photo : props.preview)
const archive = computed(() => !photo.value && props.nominee.archivePhoto)
const src = computed(() => archive.value
  ? `/ranking-seasons/${props.nominee.season}/${archive.value}${props.full ? '' : '-small'}.webp`
  : photo.value)
const broken = ref(false)
watch(src, () => { broken.value = false })
</script>

<style scoped>
.medallion {
  background: radial-gradient(ellipse at 50% 42%, #3b5a85, #142945 80%);
}
.gold-rim {
  background: linear-gradient(135deg, #fae5be, #a5804a 36%, #ecd09a 62%, #ffefd5);
  box-shadow: 0 8px 36px #09152baa;
}
.gold-rim::before, .gold-rim::after {
  content: '';
  position: absolute;
  inset: -8%;
  border: 1px solid #f5d69c66;
  border-radius: 50%;
}
.gold-rim::after {
  inset: -18%;
  border-color: #f5d69c33;
}
</style>
