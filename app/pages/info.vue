<template>
    <main class="mx-auto w-full min-w-0 max-w-4xl flex-1 px-4 pb-8 pt-4 sm:px-6" aria-labelledby="info-title">
      <MoleculesSiteBreadcrumbs :current-label="activeTopic.id === defaultTopic.id ? undefined : activeTopic.label" class="mb-5" />
      <h1 id="info-title" class="mb-6 text-3xl font-extrabold leading-tight tracking-tight text-slate-950 dark:text-white sm:text-4xl">Информация</h1>

      <nav aria-label="Темы справки" class="mb-4">
        <ul class="grid grid-cols-2 gap-1 rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-slate-700 dark:bg-slate-950 sm:grid-cols-4">
          <li v-for="topic in topics" :key="topic.id" class="min-w-0">
            <NuxtLink
              :to="topic.id === defaultTopic.id ? '/info' : { path: '/info', query: { tab: topic.id } }"
              :aria-current="topic.id === activeTopic.id ? 'page' : undefined"
              class="flex h-full min-h-11 items-center justify-center rounded-lg border-b-2 px-2 py-2 text-center text-sm font-bold leading-tight transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
              :class="topic.id === activeTopic.id
                ? 'border-emerald-500 bg-white text-emerald-950 dark:bg-slate-800 dark:text-white'
                : 'border-transparent text-slate-600 hover:bg-white/70 hover:text-emerald-800 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'"
            >
              {{ topic.label }}
            </NuxtLink>
          </li>
        </ul>
      </nav>

      <article class="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 text-sm leading-relaxed text-slate-700 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-300 sm:p-6 sm:text-base">
        <OrganismsInfoFootballSection v-if="activeTopic.id === 'football'" />
        <OrganismsInfoTournamentSection v-else-if="activeTopic.id === 'tournament'" />
        <OrganismsInfoRatingSection v-else-if="activeTopic.id === 'rating'" />
        <OrganismsInfoMvpSection v-else />
      </article>
    </main>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'landing' })

const topics = [
  { id: 'football', label: 'Футбол для всех' },
  { id: 'tournament', label: 'Турнир' },
  { id: 'rating', label: 'Рейтинг' },
  { id: 'mvp', label: 'MVP' },
] as const

const defaultTopic = topics[0]
const route = useRoute()
const activeTopic = computed(() => topics.find(topic => topic.id === route.query.tab) ?? defaultTopic)

const title = 'Информация — РФОИ Раменское'
const description = 'Как записаться на игру, где проходят матчи, как считается рейтинг и MVP в РФОИ — Раменское Футбол | Открытые Игры.'
useSeoMeta({ title, ogTitle: title, description, ogDescription: description })
</script>
