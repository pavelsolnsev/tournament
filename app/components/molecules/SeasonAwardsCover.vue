<template>
  <header class="awards-cover grid items-center gap-3 rounded-2xl border border-transparent p-3 text-white shadow-sm sm:grid-cols-[2fr_3fr] sm:gap-4 sm:p-4">
    <div class="flex items-center justify-center gap-3 py-1 text-[#eed3a1] sm:flex-col sm:gap-4 sm:text-center">
      <AtomsAwardLaurels class="w-16 sm:w-24">
        <AtomsRankingStatIcon icon="trophy" class="size-7 sm:size-10" />
      </AtomsAwardLaurels>
      <div>
        <p class="mb-1 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] sm:mb-2 sm:justify-center">
          <span class="hidden h-px w-6 bg-current opacity-60 sm:block" />
          Сезон {{ season }}
          <span class="h-px w-6 bg-current opacity-60" />
        </p>
        <h1 id="gallery-title" class="text-xl font-extrabold leading-tight tracking-tight text-white min-[360px]:text-2xl sm:text-3xl md:text-4xl">
          Галерея номинантов
        </h1>
      </div>
    </div>
    <button
      type="button"
      class="group relative cursor-zoom-in overflow-hidden rounded-xl ring-1 ring-[#eed3a1]/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-300"
      aria-haspopup="dialog"
      :aria-label="`Увеличить фото наград сезона ${season}`"
      @click="dialog?.showModal()"
    >
      <img :src="src" :alt="description" width="1200" height="800" class="w-full" />
      <span class="absolute left-2 top-2 grid size-8 place-items-center rounded-full bg-brand-950/70 transition-colors group-hover:bg-brand-950">
        <svg aria-hidden="true" class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6m0-6-7 7M10 20H4v-6m0 6 7-7" /></svg>
      </span>
    </button>
    <Teleport to="body">
      <dialog
        ref="dialog"
        :aria-label="description"
        class="app-modal-viewport app-modal-layout border-0 bg-transparent backdrop:bg-[#030b1c]/85 backdrop:backdrop-blur-md"
        @click.self="dialog?.close()"
      >
        <figure class="relative w-fit max-w-full rounded-xl border border-[#eed3a1]/80 bg-brand-950 p-1 shadow-2xl sm:p-2">
          <img :src="src" :alt="description" width="1200" height="800" class="max-h-[calc(100dvh-4rem)] w-auto rounded-lg object-contain" />
          <button type="button" aria-label="Закрыть фото наград" class="absolute left-2 top-2 grid size-11 place-items-center rounded-full bg-brand-950/90 text-white hover:bg-brand-950 focus-visible:outline-brand-300 sm:left-4 sm:top-4" @click="dialog?.close()">
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="size-5"><path d="m5 5 14 14M19 5 5 19" /></svg>
          </button>
        </figure>
      </dialog>
    </Teleport>
  </header>
</template>

<script setup lang="ts">
const props = defineProps<{ season: '2026' }>()
const src = `/ranking-seasons/${props.season}/awards.webp`
const description = `Кубки и индивидуальные награды сезона ${props.season}`
const dialog = useTemplateRef<HTMLDialogElement>('dialog')
</script>

<style scoped>
.awards-cover {
  background:
    radial-gradient(ellipse at 18% 0%, #27476d, #102442 52%, #09152b) padding-box,
    linear-gradient(135deg, #f8dfaf, #9b784b 35%, #f5d399 65%, #a67e48) border-box;
}
</style>
