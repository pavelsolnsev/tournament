<template>
  <span class="frame relative flex w-fit max-w-full rounded-xl border border-transparent p-3 md:p-4">
    <svg
      v-for="corner in corners"
      :key="corner"
      aria-hidden="true"
      viewBox="0 0 40 40"
      class="pointer-events-none absolute size-9 text-[#eed3a1] md:size-12"
      :class="corner"
    >
      <path d="M1 34V8L8 1H34M1 14h4V5h9V1" fill="none" stroke="currentColor" stroke-width="0.8" />
      <path d="m1 18 2 4-2 4Zm17-17 4 2 4-2Z" fill="currentColor" />
    </svg>
    <AtomsNomineePortrait
      :nominee="nominee"
      :preview="preview"
      class="rounded-sm ring-1 ring-[#e2c99a]/80"
      full
    />
    <span aria-hidden="true" class="absolute inset-x-0 bottom-0 flex translate-y-1/4 justify-center gap-1">
      <span v-for="award in nominee.awards" :key="award.stat" class="seal grid size-9 place-items-center rounded-full border-2 border-transparent md:size-12">
        <AtomsAwardEmblem :icon="award.icon" class="size-5 text-[#f1d29a] md:size-6" />
      </span>
    </span>
  </span>
</template>

<script setup lang="ts">
import type { SeasonNominee } from '~/utils/seasonNominees'

withDefaults(defineProps<{ nominee: SeasonNominee, preview?: string | null }>(), { preview: undefined })

const corners = [
  'left-1 top-1',
  'right-1 top-1 rotate-90',
  'bottom-1 right-1 rotate-180',
  'bottom-1 left-1 -rotate-90',
]
</script>

<style scoped>
.frame, .seal {
  background:
    linear-gradient(135deg, #253d60, #09152b 65%, #1b2c49) padding-box,
    linear-gradient(135deg, #fff1d2, #ac8451 30%, #f5d399 53%, #9c7442 78%, #fff1d2) border-box;
}
.frame {
  box-shadow: 0 12px 28px -8px #02061766, inset 0 0 0 3px #09152b;
}
.seal {
  box-shadow: 0 3px 8px #02061780, inset 0 0 0 2px #09152b, inset 0 0 0 3px #d4ae6e77;
}
</style>
