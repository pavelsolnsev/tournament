<template>
  <Teleport to="body">
    <dialog
      ref="dialog"
      class="app-modal-viewport app-modal-layout border-0 bg-transparent text-slate-950 backdrop:bg-[#030b1c]/85 backdrop:backdrop-blur-md dark:text-slate-50"
      aria-labelledby="nominee-name"
      @click.self="close"
      @cancel.prevent="onEscape"
      @keydown.left.prevent="move(-1)"
      @keydown.right.prevent="move(1)"
    >
      <article :class="{ enlarged }" class="viewer relative flex max-h-full w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900 md:max-w-4xl">
        <button
          type="button"
          class="viewer-button absolute right-2 top-2 z-10 bg-white/95 dark:bg-slate-900/95 md:right-4 md:top-4"
          aria-label="Закрыть галерею"
          @click="close"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="size-5"><path d="m5 5 14 14M19 5 5 19" /></svg>
        </button>
        <div class="viewer-content grid w-full overflow-y-auto overscroll-contain" aria-live="polite">
          <header class="viewer-heading self-end">
            <p class="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.16em] text-[#896128] dark:text-[#e8c68b]">
              <span class="h-px w-8 bg-current opacity-50" />
              Сезон {{ nominee.season }}
              <span class="h-px w-8 bg-current opacity-50" />
            </p>
            <h2 id="nominee-name" class="mt-1 break-words text-xl font-extrabold leading-tight tracking-tight min-[390px]:text-2xl">{{ nominee.name }}</h2>
          </header>
          <div
            ref="stage"
            class="stage flex min-w-0 bg-gradient-to-br from-slate-100 to-slate-50 dark:from-slate-800 dark:to-slate-950"
            @touchstart.passive="touchStart = $event.touches[0]"
            @touchend.passive="swipe"
          >
            <button
              type="button"
              class="m-auto w-max max-w-full shrink-0 rounded-xl outline-offset-2 focus-visible:outline-brand-400"
              :class="enlarged ? 'cursor-zoom-out' : 'cursor-zoom-in disabled:cursor-default'"
              :aria-label="canZoom ? (enlarged ? 'Показать награды' : 'Увеличить фотографию') : nominee.name"
              :disabled="!canZoom"
              @click="enlarged = !enlarged"
            >
              <MoleculesAwardPhotoFrame :key="nominee.key" :nominee="nominee" :preview="preview" />
              <span v-if="canZoom" class="viewer-button absolute right-16 top-2 z-10 bg-white/95 dark:bg-slate-900/95 md:right-20 md:top-4">
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" class="size-5">
                  <circle cx="10" cy="10" r="7" />
                  <path d="m15 15 6 6M7 10h6" />
                  <path v-if="!enlarged" d="M10 7v6" />
                </svg>
              </span>
            </button>
          </div>
          <ul class="award-list divide-y divide-slate-200 rounded-xl border border-slate-200 bg-slate-50 dark:divide-slate-700 dark:border-slate-700 dark:bg-slate-800/70">
            <li v-for="award in nominee.awards" :key="award.stat" class="award-row" :class="{ special: award.stat === 'trashtalk' }">
              <AtomsAwardLaurels class="laurels w-10 self-center text-[#946423] dark:text-[#e8c68b]">
                <AtomsAwardEmblem :icon="award.icon" class="award-icon size-4" />
              </AtomsAwardLaurels>
              <span class="text-xs font-medium leading-tight text-slate-600 dark:text-slate-300 min-[390px]:text-sm">{{ award.title }}</span>
              <strong class="text-right text-sm font-bold leading-tight tracking-tight tabular-nums min-[360px]:text-base">{{ award.result }}</strong>
              <span v-if="award.breakdown" class="breakdown text-xs text-slate-600 dark:text-slate-300">{{ award.breakdown }}</span>
            </li>
          </ul>
          <NuxtLink
            :to="profile"
            class="profile-link inline-flex min-h-11 w-fit items-center gap-1 self-center rounded text-sm font-semibold text-brand-700 underline-offset-4 hover:underline focus-visible:outline-brand-500 dark:text-brand-200"
          >
            Статистика <span>{{ nominee.kind === 'team' ? 'команды' : 'игрока' }}</span>
            <svg aria-hidden="true" class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 12h16m-7-7 7 7-7 7" /></svg>
          </NuxtLink>
          <OrganismsGalleryPhotoEditor
            v-if="adminRole === 'full'"
            :key="nominee.key"
            v-model:preview="preview"
            v-model:busy="busy"
            class="photo-editor"
            :nominee="nominee"
            @saved="emit('saved', nominee.key, $event)"
          />
          <div class="viewer-nav flex items-center justify-center gap-2 self-end">
            <button type="button" class="viewer-button" aria-label="Предыдущий номинант" :disabled="locked" @click="move(-1)">
              <svg aria-hidden="true" viewBox="0 0 24 24" class="size-5" fill="none" stroke="currentColor" stroke-width="2"><path d="m15 5-7 7 7 7" /></svg>
            </button>
            <span class="flex gap-1 text-sm font-semibold tabular-nums">{{ index + 1 }} <span class="text-slate-500">/</span> {{ nominees.length }}</span>
            <button type="button" class="viewer-button" aria-label="Следующий номинант" :disabled="locked" @click="move(1)">
              <svg aria-hidden="true" viewBox="0 0 24 24" class="size-5" fill="none" stroke="currentColor" stroke-width="2"><path d="m9 5 7 7-7 7" /></svg>
            </button>
          </div>
        </div>
      </article>
    </dialog>
  </Teleport>
</template>

<script setup lang="ts">
import type { SeasonNominee } from '~/utils/seasonNominees'

const props = defineProps<{ nominees: SeasonNominee[] }>()
const index = defineModel<number>('index', { required: true })
const emit = defineEmits<{ close: [], saved: [key: string, photo: string | null] }>()
const { adminRole } = useAdminAuth()
const dialog = useTemplateRef<HTMLDialogElement>('dialog')
const stage = useTemplateRef<HTMLDivElement>('stage')
const nominee = computed(() => props.nominees[index.value]!)
const profile = computed(() => ({
  path: nominee.value.kind === 'team' ? '/teams' : '/players',
  query: { season: nominee.value.season, [nominee.value.kind]: String(nominee.value.id) },
}))
const preview = ref<string | null>()
const busy = ref(false)
const enlarged = ref(false)
const canZoom = computed(() => Boolean(preview.value || nominee.value.archivePhoto || (preview.value === undefined && nominee.value.photo)))
const locked = computed(() => enlarged.value || busy.value || preview.value !== undefined)
let touchStart: Touch | undefined

watch(enlarged, (zoom) => {
  const el = stage.value
  if (!el || !zoom) return
  el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2
  el.scrollTop = (el.scrollHeight - el.clientHeight) / 2
}, { flush: 'post' })

function onEscape() {
  if (enlarged.value) enlarged.value = false
  else close()
}

function move(step: number) {
  if (locked.value) return
  index.value = (index.value + step + props.nominees.length) % props.nominees.length
}

function swipe(event: TouchEvent) {
  const end = event.changedTouches[0]
  if (!touchStart || !end) return
  const distance = end.clientX - touchStart.clientX
  if (Math.abs(distance) > Math.max(50, Math.abs(end.clientY - touchStart.clientY))) move(distance < 0 ? 1 : -1)
  touchStart = undefined
}

function close() {
  if (busy.value) return
  dialog.value?.close()
  emit('close')
}

onMounted(() => dialog.value?.showModal())
</script>

<style scoped>
.viewer {
  --portrait-height: clamp(11rem, 100dvh - 22rem, 34rem);
  --gutter: 0.75rem;
}
.viewer-content {
  grid-template:
    "heading heading" auto
    "photo photo" auto
    "awards awards" auto
    "editor editor" auto
    "profile nav" auto / 1fr auto;
  padding-bottom: 0.75rem;
}
.viewer-heading {
  grid-area: heading;
  @apply py-3 pl-4 pr-28;
}
.viewer-heading p span:first-child, .profile-link span {
  @apply hidden;
}
.stage {
  grid-area: photo;
  @apply px-3 pb-5 pt-3;
}
.award-list, .photo-editor {
  margin: 0.75rem var(--gutter) 0.5rem;
}
.award-list {
  grid-area: awards;
}
.award-row {
  @apply grid grid-cols-[auto_1fr_auto] items-center gap-x-2 gap-y-1 px-2 py-2 min-[360px]:px-3;
}
.breakdown {
  @apply col-span-2 col-start-2;
}
.award-row.special {
  @apply grid-cols-[auto_1fr];
}
.special .laurels {
  @apply row-span-3;
}
.special strong {
  @apply text-left;
}
.special .breakdown {
  @apply col-span-1 col-start-2 text-pretty;
}
.profile-link {
  grid-area: profile;
  margin-left: var(--gutter);
}
.photo-editor {
  grid-area: editor;
}
.viewer-nav {
  grid-area: nav;
  margin-right: var(--gutter);
}
.viewer-button {
  @apply grid size-11 place-items-center rounded-full border border-slate-200 text-slate-700 transition-colors hover:bg-brand-50 focus-visible:outline-brand-500 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800;
}
@media (min-width: 768px), (min-width: 560px) and (max-height: 560px) {
  .viewer {
    --portrait-height: clamp(10rem, 100dvh - 6rem, 38rem);
    @apply max-w-4xl;
  }
  .viewer-content {
    grid-template:
      "photo heading heading" 1fr
      "photo awards awards" auto
      "photo editor editor" auto
      "photo profile nav" 1fr / 42% 1fr auto;
    @apply pb-0;
  }
  .viewer-nav, .profile-link {
    @apply self-center;
  }
}
@media (min-width: 768px) and (min-height: 561px) {
  .viewer {
    --portrait-height: clamp(18rem, 100dvh - 9rem, 38rem);
    --gutter: 1.5rem;
  }
  .viewer-content {
    grid-template:
      "photo heading" 1fr
      "photo awards" auto
      "photo profile" auto
      "photo editor" auto
      "photo nav" 1fr / 1.1fr 1fr;
  }
  .viewer-heading {
    @apply px-4 pb-0 pt-16 text-center;
  }
  .viewer-heading h2 {
    @apply mt-2 text-3xl lg:text-4xl;
  }
  .viewer-heading p {
    @apply justify-center;
  }
  .viewer-heading p span:first-child, .profile-link span {
    @apply block;
  }
  .stage {
    @apply p-6 pb-8;
  }
  .award-list {
    @apply mt-6;
  }
  .award-row {
    @apply grid-cols-[auto_1fr] gap-x-4 p-4;
  }
  .laurels {
    @apply row-span-2 w-16;
  }
  .award-icon {
    @apply size-7;
  }
  .award-row strong {
    @apply text-left text-2xl;
  }
  .breakdown {
    @apply col-span-1 col-start-2 text-sm;
  }
  .profile-link {
    @apply mx-auto mt-1 gap-2;
  }
  .viewer-nav {
    margin: 0 var(--gutter);
    @apply gap-6 self-end border-t border-slate-200 pb-6 pt-4 dark:border-slate-700;
  }
}
.viewer.enlarged {
  --portrait-height: max(56rem, 100dvh - 8rem);
  @apply h-full max-w-screen-xl;
}
.enlarged .viewer-content {
  @apply flex overflow-hidden p-0;
}
.enlarged .stage {
  @apply w-full overflow-auto overscroll-contain;
}
.enlarged .stage button {
  max-width: max(100%, 38rem);
}
.enlarged .viewer-heading {
  @apply sr-only;
}
.enlarged .viewer-content > :not(.stage, .viewer-heading) {
  display: none;
}
</style>
