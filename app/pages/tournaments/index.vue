<template>
  <div class="flex min-h-full flex-col bg-slate-100 dark:bg-slate-900 text-slate-900 dark:text-slate-100">
    <main class="mx-auto w-full min-w-0 max-w-4xl flex-1 px-4 pb-8 pt-4 sm:px-6" aria-labelledby="tournaments-title">
      <MoleculesSiteBreadcrumbs class="mb-5" />
      <h1 id="tournaments-title" class="mb-6 text-3xl font-extrabold leading-tight tracking-tight text-slate-950 dark:text-white sm:text-4xl">Архив турниров</h1>

      <MoleculesRankingSeasonTabs
        v-if="seasons.length"
        :season="season"
        :seasons="seasons"
        class="mb-4"
      />

      <div v-if="status !== 'pending'" class="section-tabs mb-4 grid-cols-2">
        <button
          v-for="tab in tabs"
          :key="tab.id"
          class="section-tab max-[359px]:flex-col max-[359px]:gap-1 min-[360px]:max-sm:text-[13px]"
          :aria-pressed="activeTab === tab.id"
          @click="activeTab = tab.id"
        >
          <span>{{ tab.label }}</span>
          <span class="rounded-md bg-slate-950/10 px-1.5 py-0.5 text-xs tabular-nums dark:bg-slate-950/40">{{ tab.count }}</span>
        </button>
      </div>

      <!-- Состояние загрузки -->
      <div v-if="status === 'pending'" class="flex flex-col gap-3">
        <div
          v-for="i in 4"
          :key="i"
          class="h-20 animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800"
        />
      </div>

      <!-- Ошибка загрузки -->
      <div
        v-else-if="status === 'error'"
        class="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-red-300 dark:border-red-800/50 px-6 py-12 text-center"
      >
        <span class="text-4xl" aria-hidden="true">⚠️</span>
        <p class="text-sm text-slate-600 dark:text-slate-400">Не удалось загрузить архив. Попробуйте обновить страницу.</p>
      </div>

      <!-- Пустой архив -->
      <div
        v-else-if="!seasonTournaments.length"
        class="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700/60 px-6 py-16 text-center"
      >
        <span class="text-amber-500"><AtomsRankingStatIcon icon="trophy" class="size-10" /></span>
        <div class="flex flex-col gap-1.5">
          <p class="text-base font-semibold text-slate-700 dark:text-slate-300">{{ season ? 'Архив пока пуст' : `Старт сезона — ${currentSeasonStartLabel}` }}</p>
          <p class="text-sm text-slate-500 dark:text-slate-500 leading-relaxed">
            После завершения первого турнира его итоги появятся здесь.
          </p>
        </div>
      </div>

      <!-- Пустой результат после фильтрации -->
      <div
        v-else-if="filteredTournaments.length === 0"
        class="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700/60 px-6 py-16 text-center"
      >
        <span class="text-emerald-500"><AtomsRankingStatIcon icon="pitch" class="size-10" /></span>
        <p class="text-sm text-slate-500 dark:text-slate-500">Турниров на этой площадке пока нет</p>
      </div>

      <!-- Список турниров -->
      <div v-else class="grid min-w-0 gap-4 sm:gap-5">
        <article
          v-for="tournament in filteredTournaments"
          :key="tournament.id"
          class="group relative overflow-hidden rounded-2xl border bg-white shadow-sm transition-colors focus-within:border-emerald-500 hover:border-emerald-500 dark:bg-slate-800/50 dark:hover:border-emerald-400/70"
          :class="tournament.highlights?.length
            ? 'border-amber-400/80 before:pointer-events-none before:absolute before:inset-y-0 before:left-0 before:z-20 before:w-1 before:bg-amber-500 dark:border-amber-400/60'
            : 'border-slate-300 dark:border-slate-600'"
        >
          <!-- Ссылка на весь блок (кроме кнопки удаления) -->
          <NuxtLink
            :to="`/tournaments/${tournament.id}`"
            class="absolute inset-0 z-0 rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-500/50"
            :aria-label="archiveCardAriaLabel(tournament)"
          />

          <div class="pointer-events-none relative z-10 min-w-0">
            <!-- Заголовок и дата: на широком экране в одну линию -->
            <div class="flex flex-wrap items-center justify-between gap-2 bg-slate-50 py-3 pl-3 pr-12 dark:bg-slate-800/80 sm:pl-4 sm:pr-14">
              <h2 class="min-w-0 text-base font-bold leading-tight [overflow-wrap:anywhere] text-slate-900 transition-colors group-hover:text-emerald-700 dark:text-slate-50 dark:group-hover:text-emerald-400 sm:text-lg">
                {{ archiveCardTitle(tournament) }}
              </h2>
              <div
                v-if="isAdmin"
                role="button"
                tabindex="0"
                aria-label="Изменить дату турнира в архиве"
                class="relative z-20 inline-flex min-h-9 max-w-full shrink-0 cursor-pointer items-center gap-1.5 self-center rounded-lg border border-slate-200/80 bg-slate-50 px-2 py-1 text-xs text-slate-600 pointer-events-auto hover:border-slate-300/90 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 dark:border-slate-600/50 dark:bg-slate-900/50 dark:text-slate-200 dark:hover:border-slate-500"
                @click.stop="(e) => void openArchiveDatePickerUi(e.currentTarget as HTMLElement)"
                @keydown.enter.prevent="(e) => void openArchiveDatePickerUi(e.currentTarget as HTMLElement)"
                @keydown.space.prevent="(e) => void openArchiveDatePickerUi(e.currentTarget as HTMLElement)"
              >
                <AtomsRankingStatIcon icon="calendar" class="pointer-events-none size-4 text-emerald-700 dark:text-emerald-300" />
                <span class="pointer-events-none whitespace-nowrap tabular-nums">{{ formatDate(tournament.tournament_date) || 'Указать дату' }}</span>
                <input type="date" data-archive-date-input class="sr-only" :value="archiveDateInputValue(tournament.tournament_date)" :disabled="savingDateId === tournament.id" :aria-label="`Дата турнира в архиве: ${formatDate(tournament.tournament_date) || 'не задана'}`" @change="onArchiveDateInputChange(tournament, $event)" />
              </div>
              <div
                v-else-if="formatDate(tournament.tournament_date)"
                class="inline-flex max-w-full shrink-0 items-center gap-1.5 self-center rounded-lg border border-slate-200/80 bg-slate-50 px-2 py-1 text-xs text-slate-600 dark:border-slate-600/50 dark:bg-slate-900/50 dark:text-slate-200"
              >
                <AtomsRankingStatIcon icon="calendar" class="size-4 text-emerald-700 dark:text-emerald-300" />
                <span class="whitespace-nowrap tabular-nums">{{ formatDate(tournament.tournament_date) }}</span>
              </div>
            </div>

            <ul v-if="tournament.highlights?.length" class="flex flex-wrap gap-x-3 gap-y-2 border-t border-amber-200/70 bg-amber-50/70 px-3 py-2 dark:border-amber-400/25 dark:bg-amber-400/10 sm:px-4">
              <li
                v-for="highlight in tournament.highlights"
                :key="highlight.kind"
                class="flex min-w-0 flex-wrap items-center gap-1.5 text-xs leading-normal text-amber-900 dark:text-amber-200"
              >
                <span class="inline-flex min-w-0 items-center gap-1.5 font-bold">
                  <AtomsRankingStatIcon :icon="highlight.kind === 'record' ? 'star' : 'trophy'" class="size-4 shrink-0" />
                  {{ highlight.label }}
                  <span v-if="highlight.record" class="font-medium">{{ highlight.record.label }}</span>
                </span>
                <MoleculesViewerRecordChange v-if="highlight.record" :record="highlight.record" :holders="highlight.record.holders" />
                <span v-else-if="highlight.detail" class="tabular-nums text-amber-800 dark:text-amber-100">{{ highlight.detail }}</span>
              </li>
            </ul>

            <!-- Чемпион и MVP: стек на узком экране, в ряд на sm+ -->
            <div
              v-if="championTeamLabel(tournament) || mvpPlayerLabel(tournament)"
              class="flex flex-col gap-2 border-t border-slate-200 p-3 dark:border-slate-700 sm:flex-row sm:gap-4 sm:p-4"
            >
              <div
                v-if="championTeamLabel(tournament)"
                class="flex min-w-0 flex-1 items-center gap-3 rounded-xl bg-gradient-to-r from-amber-400/15 to-slate-50 px-3 py-2 dark:to-slate-800/60"
              >
                <AtomsTeamMarkerOrLogo :team-name="tournament.champion_team_name || championTeamLabel(tournament)" :marker="championMarker(tournament)" size="lg" />
                <div class="min-w-0 flex-1">
                  <p class="text-xs font-bold uppercase tracking-wide text-amber-800 dark:text-amber-300">Чемпион</p>
                  <p class="text-sm font-bold leading-snug [overflow-wrap:anywhere] sm:text-base">{{ championTeamLabel(tournament) }}</p>
                </div>
                <AtomsRankingStatIcon icon="trophy" class="size-6 shrink-0 text-amber-600 dark:text-amber-300" />
              </div>
              <div
                v-if="mvpPlayerLabel(tournament)"
                class="flex min-w-0 flex-1 items-center gap-3 rounded-xl bg-gradient-to-r from-emerald-400/15 to-slate-50 px-3 py-2 dark:to-slate-800/60"
              >
                <AtomsPlayerAvatar :photo="tournament.mvp_photo" :fallback-name="mvpPlayerLabel(tournament)" size="md" />
                <div class="min-w-0 flex-1">
                  <p class="flex items-center gap-1.5 text-xs font-bold text-emerald-800 dark:text-emerald-300">
                    MVP
                    <AtomsTeamMarkerOrLogo v-if="mvpTeamLabel(tournament)" :team-name="tournament.mvp_team_name || mvpTeamLabel(tournament)" :marker="mvpMarker(tournament)" size="xs" :title="mvpTeamLabel(tournament)" />
                  </p>
                  <p class="text-sm font-bold leading-snug [overflow-wrap:anywhere] sm:text-base">{{ mvpPlayerLabel(tournament) }}</p>
                </div>
                <AtomsRankingStatIcon icon="star" class="size-6 shrink-0 text-emerald-700 dark:text-emerald-300" />
              </div>
            </div>
          </div>

          <!-- Кнопка удаления — только для администратора -->
          <button
            v-if="isAdmin"
            type="button"
            class="absolute right-1 top-1 z-30 flex size-11 shrink-0 items-center justify-center rounded-xl text-slate-500 dark:text-slate-400 transition-colors hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-500 dark:hover:text-red-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500/50"
            :aria-label="`Удалить запись: ${archiveCardTitle(tournament)}`"
            :disabled="deletingId === tournament.id"
            @click.prevent="deleteTournament(tournament.id)"
          >
            <svg v-if="deletingId === tournament.id" class="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <path d="M21 12a9 9 0 1 1-6.219-8.56" />
            </svg>
            <svg v-else class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <polyline points="3 6 5 6 21 6" />
              <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
              <path d="M10 11v6M14 11v6" />
              <path d="M9 6V4h6v2" />
            </svg>
          </button>

          <!-- Стрелка вправо — только не для администратора -->
          <svg v-if="!isAdmin" class="absolute right-4 top-3.5 z-10 size-5 text-slate-500 transition-colors group-hover:text-emerald-500 dark:text-slate-400 pointer-events-none" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M5 12h14M12 5l7 7-7 7" />
          </svg>
        </article>
      </div>

    </main>

  </div>
</template>

<script setup lang="ts">
import { useAdminAuth } from '~/composables/useAdminAuth'
import type { ArchiveListRow } from '~/composables/tournamentsArchiveTypes'
import { useTournamentsArchiveList } from '~/composables/useTournamentsArchiveList'
import { currentSeasonStartLabel, tournamentArchiveSeason } from '~/utils/rankingSeasons'
import { SITE_ORIGIN } from '~/utils/siteOrigin'

definePageMeta({ layout: 'landing' })

// Мета-теги страницы — для SEO и вкладки браузера.
useSeoMeta({
  title: 'Архив турниров РФОИ',
  description: 'Результаты, чемпионы, MVP и статистика всех турниров РФОИ по любительскому футболу в Раменском.',
  ogTitle: 'Архив турниров РФОИ',
  ogDescription: 'Результаты, чемпионы и MVP всех турниров РФОИ по любительскому футболу в Раменском.',
  ogUrl: `${SITE_ORIGIN}/tournaments`,
  robots: 'index, follow',
})

// Breadcrumbs для поисковиков — улучшает сниппет и навигационный путь в выдаче.
useHead({
  link: [{ rel: 'canonical', href: `${SITE_ORIGIN}/tournaments` }],
  script: [{
    type: 'application/ld+json',
    innerHTML: JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Главная', item: `${SITE_ORIGIN}/` },
        { '@type': 'ListItem', position: 2, name: 'Архив турниров', item: `${SITE_ORIGIN}/tournaments` },
      ],
    }),
  }],
})

const { data: tournaments, status, refresh } = await useFetch<ArchiveListRow[]>('/api/tournaments')

const {
  localTournaments,
  deletingId,
  savingDateId,
  archiveCardTitle,
  archiveCardAriaLabel,
  championTeamLabel,
  championMarker,
  mvpMarker,
  mvpPlayerLabel,
  mvpTeamLabel,
  archiveDateInputValue,
  openArchiveDatePickerUi,
  onArchiveDateInputChange,
  deleteTournament,
  formatDate,
} = useTournamentsArchiveList(tournaments, refresh)

const route = useRoute()
const seasons = computed(() => {
  const archived = localTournaments.value.map(tournament => tournamentArchiveSeason(tournament.tournament_date))
  return [...new Set(archived.filter(year => year !== null))].sort().reverse()
})
const season = computed(() => seasons.value.find(year => year === route.query.season) ?? null)
const seasonTournaments = computed(() => localTournaments.value.filter(tournament =>
  tournament.tournament_date && tournamentArchiveSeason(tournament.tournament_date) === season.value,
))

const activeTab = ref('krasnoe')

const TABS = [
  { id: 'krasnoe', label: 'Красное Знамя', keyword: 'красное знамя' },
  { id: 'prof',    label: 'Профилакторий', keyword: 'профилакторий'  },
]

const tabs = computed(() => TABS.map(t => ({
  ...t,
  count: seasonTournaments.value.filter(x => (x.venue_label ?? '').toLowerCase().includes(t.keyword)).length,
})))

const filteredTournaments = computed(() => {
  const keyword = TABS.find(t => t.id === activeTab.value)?.keyword ?? ''
  return seasonTournaments.value.filter(x => (x.venue_label ?? '').toLowerCase().includes(keyword))
})

const { isAdmin } = useAdminAuth()

</script>
