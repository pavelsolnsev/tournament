<template>
  <main class="mx-auto w-full min-w-0 max-w-4xl flex-1 px-4 pb-8 pt-4 sm:px-6" aria-labelledby="partners-title">
    <MoleculesSiteBreadcrumbs class="mb-5" />
    <h1 id="partners-title" class="mb-6 text-3xl font-extrabold leading-tight tracking-tight text-slate-950 dark:text-white sm:text-4xl">Партнёры</h1>

    <ul v-if="partners.length" class="mb-6 grid gap-4 md:grid-cols-2 md:gap-6">
      <li v-for="partner in partners" :key="partner.id" class="min-w-0 md:only:col-span-2">
        <article
          class="grid h-full min-w-0 grid-rows-[auto_1fr] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900"
          :class="{ 'md:grid-cols-2 md:grid-rows-1': singlePartner }"
          :aria-labelledby="`partner-${partner.id}`"
        >
          <div class="relative aspect-[16/10] overflow-hidden bg-slate-100 dark:bg-slate-800" :class="{ 'md:aspect-auto md:min-h-64': singlePartner }">
            <img
              :src="partner.image.src"
              :srcset="partner.image.srcset"
              sizes="(min-width: 896px) 424px, (min-width: 768px) 48vw, calc(100vw - 2rem)"
              :width="partner.image.width"
              :height="partner.image.height"
              alt=""
              decoding="async"
              class="absolute inset-0 h-full w-full object-cover"
            />
          </div>
          <div class="flex min-w-0 flex-col p-4 sm:p-6" :class="{ 'md:justify-center md:p-8': singlePartner }">
            <h2 :id="`partner-${partner.id}`" class="break-words text-xl font-bold leading-tight text-slate-950 dark:text-white sm:text-2xl">
              {{ partner.name }}
            </h2>
            <p v-if="partner.description" class="mt-2 text-sm leading-normal text-slate-600 dark:text-slate-300">{{ partner.description }}</p>
            <div v-if="partner.links.length" class="mt-4 flex flex-wrap gap-2">
              <a
                v-for="link in partner.links"
                :key="link.url"
                :href="link.url"
                :aria-label="`${partner.name} — ${link.label}`"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 px-4 text-sm font-semibold text-brand-700 transition-colors hover:bg-brand-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 dark:border-slate-700 dark:text-brand-300 dark:hover:bg-slate-800"
              >
                {{ link.label }} <span aria-hidden="true">→</span>
              </a>
            </div>
          </div>
        </article>
      </li>
    </ul>

    <section
      aria-labelledby="partnership-title"
      class="grid min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900 md:grid-cols-2"
    >
      <div class="relative flex min-h-32 items-end overflow-hidden border-b border-slate-200 bg-gradient-to-br from-emerald-50 via-slate-50 to-brand-100 p-4 dark:border-slate-700 dark:from-[#203b40] dark:via-slate-900 dark:to-brand-950 md:min-h-64 md:border-b-0 md:border-r md:p-6">
        <AtomsRankingStatIcon icon="pitch" class="pointer-events-none absolute -right-6 -top-20 h-64 w-64 -rotate-12 text-emerald-900/20 dark:text-emerald-100/20 md:-right-8 md:-top-12 md:h-96 md:w-96 [&_path]:[vector-effect:non-scaling-stroke]" />
        <p class="relative rounded-xl border border-dashed border-brand-400 bg-white/80 px-3 py-2 text-sm font-semibold text-brand-900 dark:border-brand-400/60 dark:bg-slate-950/80 dark:text-brand-100">
          Здесь может быть ваш логотип
        </p>
      </div>

      <div class="flex min-w-0 flex-col justify-center p-4 sm:p-6 md:p-8">
        <h2 id="partnership-title" class="text-xl font-bold leading-tight tracking-tight text-slate-950 dark:text-white sm:text-2xl">
          Станьте партнёром РФОИ
        </h2>
        <p class="mt-2 text-sm leading-normal text-slate-600 dark:text-slate-300 sm:text-base">
          Приглашаем местный бизнес и спортивные бренды к сотрудничеству с футбольными турнирами в Раменском.
        </p>
        <ul class="mt-4 list-disc space-y-1 pl-5 text-sm leading-normal text-slate-700 marker:text-brand-500 dark:text-slate-200">
          <li>Реклама на сайте турниров</li>
          <li>Призы и подарки для игроков</li>
          <li>Поддержка турниров и совместные акции</li>
        </ul>
        <a
          href="https://vk.com/rmsfootball"
          target="_blank"
          rel="noopener noreferrer"
          class="mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-brand-700 px-4 text-center text-sm font-semibold text-white transition-colors hover:bg-brand-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 sm:self-start dark:bg-brand-300 dark:text-slate-950 dark:hover:bg-brand-200"
        >
          Обсудить во ВКонтакте <span aria-hidden="true">→</span>
        </a>
      </div>
    </section>
  </main>
</template>

<script setup lang="ts">
interface Partner {
  id: string
  name: string
  description?: string
  image: { src: string, srcset?: string, width: number, height: number }
  links: { label: string, url: string }[]
}

definePageMeta({ layout: 'landing' })

const partners: Partner[] = []
const singlePartner = partners.length === 1
const title = 'Партнёры и сотрудничество — РФОИ Раменское'
const description = 'Реклама, спонсорство и партнёрство с футбольными турнирами РФОИ в Раменском. Свяжитесь с организаторами во ВКонтакте.'

useSeoMeta({ title, ogTitle: title, description, ogDescription: description })
</script>
