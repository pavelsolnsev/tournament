<template>
    <main class="mx-auto w-full min-w-0 max-w-4xl flex-1 px-4 pb-8 pt-4 sm:px-6" aria-labelledby="info-title">
      <MoleculesSiteBreadcrumbs :current-label="activeTopic.id === defaultTopic.id ? undefined : activeTopic.label" class="mb-5" />
      <h1 id="info-title" class="mb-5 text-2xl min-[375px]:text-3xl font-extrabold leading-tight tracking-tight text-slate-950 dark:text-white sm:text-4xl">{{ activeTopic.heading }}</h1>

      <nav aria-label="Темы справки" class="mb-4">
        <ul class="section-tabs grid-cols-2 sm:grid-cols-4">
          <li v-for="topic in topics" :key="topic.id" class="min-w-0">
            <NuxtLink
              :to="topic.id === defaultTopic.id ? '/info' : { path: '/info', query: { tab: topic.id } }"
              :aria-current="topic.id === activeTopic.id ? 'page' : undefined"
              class="section-tab h-full"
            >
              {{ topic.label }}
            </NuxtLink>
          </li>
        </ul>
      </nav>

      <article class="text-[15px] leading-relaxed text-slate-700 marker:font-bold marker:text-emerald-700 dark:text-slate-200 dark:marker:text-emerald-300 sm:text-base">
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
  { id: 'football', label: 'Футбол для всех', heading: 'Где поиграть в футбол в Раменском', description: 'Площадки «Профилакторий» и «Красное Знамя» в Раменском. Адреса, форматы матчей, стоимость участия и запись на ближайшую игру через чат РФОИ во ВКонтакте.' },
  { id: 'tournament', label: 'Турнир', heading: 'Как заявить команду на турнир в Раменском', description: 'Как капитану записать команду на футбольный турнир РФОИ, где искать анонсы и как проходят матчи.' },
  { id: 'rating', label: 'Рейтинг', heading: 'Как считается рейтинг игроков РФОИ', description: 'Правила расчёта личного рейтинга футболистов РФОИ. Узнай, как результат матча, бонусы и штрафы влияют на место в таблице.' },
  { id: 'mvp', label: 'MVP', heading: 'Как выбирают лучших игроков РФОИ', description: 'Критерии выбора MVP турнира и лучших игроков команд по итогам футбольных матчей в Раменском.' },
] as const

const defaultTopic = topics[0]
const route = useRoute()
const activeTopic = computed(() => topics.find(topic => topic.id === route.query.tab) ?? defaultTopic)

const title = computed(() => activeTopic.value.id === 'football' ? `${activeTopic.value.heading} — запись на игры РФОИ` : activeTopic.value.heading)
const description = computed(() => activeTopic.value.description)
usePublicPageSeo(title, description, () => activeTopic.value.id === defaultTopic.id ? '/info' : `/info?tab=${activeTopic.value.id}`)
</script>
