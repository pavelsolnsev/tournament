<template>
  <div class="flex min-h-full flex-col bg-slate-100 dark:bg-slate-900 text-slate-900 dark:text-slate-100">
    <main class="mx-auto w-full min-w-0 max-w-4xl flex-1 px-4 pb-8 pt-4 sm:px-6 print:max-w-none print:!px-0 print:!pt-6">
      <MoleculesSiteBreadcrumbs :current-label="tournament?.tournamentName || 'Турнир'" class="mb-5 print:hidden" />

      <div v-if="tournament" class="mb-4 flex items-center justify-between gap-2 print:hidden">
        <h1 class="min-w-0 break-words text-2xl font-extrabold leading-tight tracking-tight sm:text-3xl">{{ tournament.tournamentName || 'Турнир' }}</h1>
        <div class="flex shrink-0 gap-1">
          <button
            type="button"
            class="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800 text-slate-600 dark:text-slate-400 transition-colors hover:bg-slate-100/60 dark:hover:bg-slate-800/60 hover:text-slate-700 dark:hover:text-slate-200 active:bg-slate-200 dark:active:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50"
            :class="copied && 'text-emerald-600 dark:text-emerald-400'"
            :aria-label="copied ? 'Ссылка скопирована' : 'Скопировать ссылку'"
            @click="copyLink"
          >
            <svg v-if="copied" class="h-5 w-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M20 6 9 17l-5-5" />
            </svg>
            <svg v-else class="h-5 w-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
              <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
            </svg>
          </button>
          <button
            v-if="isAdmin"
            type="button"
            class="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800 text-red-500 dark:text-red-400 transition-colors hover:bg-red-50 dark:hover:bg-red-900/20 active:bg-red-100 dark:active:bg-red-900/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500/50 disabled:opacity-50"
            :disabled="isDeleting"
            aria-label="Удалить турнир из архива"
            @click="deleteTournament"
          >
            <svg v-if="isDeleting" class="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <path d="M21 12a9 9 0 1 1-6.219-8.56" />
            </svg>
            <svg v-else class="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <polyline points="3 6 5 6 21 6" />
              <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
              <path d="M10 11v6M14 11v6" />
              <path d="M9 6V4h6v2" />
            </svg>
          </button>
        </div>
      </div>

      <!-- Ошибка 404 -->
      <div
        v-if="error?.statusCode === 404"
        class="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700/60 px-6 py-16 text-center"
      >
        <span class="text-5xl" aria-hidden="true">🏆</span>
        <div class="flex flex-col gap-1.5">
          <p class="text-base font-semibold text-slate-700 dark:text-slate-300">Турнир не найден</p>
          <p class="text-sm text-slate-500 dark:text-slate-500">Возможно, ссылка устарела или неверна.</p>
        </div>
        <NuxtLink
          to="/tournaments"
          class="mt-2 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50"
        >
          К архиву турниров
        </NuxtLink>
      </div>

      <!-- Другая ошибка -->
      <div
        v-else-if="error"
        class="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-red-300 dark:border-red-800/50 px-6 py-12 text-center"
      >
        <span class="text-4xl" aria-hidden="true">⚠️</span>
        <p class="text-sm text-slate-600 dark:text-slate-400">Не удалось загрузить турнир. Попробуйте обновить страницу.</p>
      </div>

      <!-- Итоги турнира — тот же компонент что зритель видит на главной -->
      <div
        v-else-if="tournament && tournamentSummary"
        class="w-full min-w-0"
      >
        <OrganismsViewerTournamentSummary
          :summary="tournamentSummary"
          :venue-label="tournament.venueLabel"
          :format-label="tournament.formatLabel"
          :tournament-date="tournament.tournamentDate"
          :team-colors="teamColors"
          :players="players"
          :assignment-by-player-id="assignmentByPlayerId"
          :aggregate-player-stats="tournament.snapshot.aggregatePlayerStats"
          :player-rating-deltas="tournament.snapshot.playerRatingDeltas"
          :played-matches-list="tournament.snapshot.playedMatchesList"
          :can-remove-player="canRemovePlayerFromArchive"
          :update-archive-match="canRemovePlayerFromArchive ? saveArchiveMatch : undefined"
          @remove-player="handleRemovePlayerFromArchive"
        />

        <!-- Только для админа: все итоги обычным текстом, чтобы скопировать и вставить куда угодно. -->
        <OrganismsViewerTournamentTextExport
          v-if="isAdmin"
          :tournament-name="tournament.tournamentName"
          :tournament-date="tournament.tournamentDate"
          :venue-label="tournament.venueLabel"
          :format-label="tournament.formatLabel"
          :page-url="pageCanonical"
          :summary="tournamentSummary"
          :players="players"
          :assignment-by-player-id="assignmentByPlayerId"
          :aggregate-player-stats="tournament.snapshot.aggregatePlayerStats"
          :player-rating-deltas="tournament.snapshot.playerRatingDeltas"
          :played-matches-list="tournament.snapshot.playedMatchesList"
          :team-colors="teamColors"
        />
      </div>

    </main>

  </div>
</template>

<script setup lang="ts">
import { useTournamentSummary } from '~/composables/useTournamentSummary'
import type { TournamentArchiveApiResponse } from '~/types/tournamentArchive'
import type { Player } from '~/types/tournament'
import { normalizeTeamColorsMap, normalizeTeamName, resolveTeamColorIndexFor } from '~/utils/teamNames'
import { teamDisplayName } from '~/utils/teamDisplayName'
import { useAdminAuth } from '~/composables/useAdminAuth'
import { archiveMatchVersion, type UpdateArchiveMatch } from '~/utils/archiveMatchStats'
import { SITE_ORIGIN } from '~/utils/siteOrigin'

definePageMeta({ layout: 'landing' })

const route = useRoute()
const id = route.params.id as string

// Загружаем данные турнира по id из URL.
const { data: tournament, error } = await useFetch<TournamentArchiveApiResponse>(`/api/tournaments/${id}`)

// Абсолютный URL страницы — для canonical и текстового превью в соцсетях.
const pageCanonical = computed(() => `${SITE_ORIGIN}/tournaments/${id}`)

// Нормализуем цвета команд — как в TournamentViewer.
const teamColors = computed(() =>
  normalizeTeamColorsMap(tournament.value?.teamColors ?? {}),
)

// Нормализуем назначение игроков — ключи из JSON могут быть строками, нужны числа.
const assignmentByPlayerId = computed<Record<number, string>>(() => {
  const raw = tournament.value?.assignmentByPlayerId ?? {}
  const out: Record<number, string> = {}
  for (const [idStr, team] of Object.entries(raw)) {
    const n = normalizeTeamName(String(team))
    if (n) out[Number(idStr)] = n
  }
  return out
})

// Список игроков — нужен для составов и наград.
const players = computed(() => tournament.value?.players ?? [])

// Вычисляем итоги — те же вычисления что и у зрителя на главной.
const tournamentSummary = computed(() => {
  const t = tournament.value
  if (!t?.snapshot || t.snapshot.playedMatchesList.length === 0) return null
  return useTournamentSummary({
    players: players.value,
    previousRecords: t.previousRecords,
    assignmentByPlayerId: assignmentByPlayerId.value,
    aggregatePlayerStats: t.snapshot.aggregatePlayerStats,
    playedMatchesList: t.snapshot.playedMatchesList,
    standingsRows: t.snapshot.standingsRows,
    playerRatingDeltas: t.snapshot.playerRatingDeltas,
    tournamentRatingDeltas: t.snapshot.tournamentRatingDeltas,
    teamColors: teamColors.value,
  })
})

const tournamentPageTitle = computed(() => tournament.value?.tournamentName.replace(/\s*—\s*/g, ' ').trim() || 'Итоги турнира')

// Текст для соцсетей и поиска: название, чемпион по таблице, сухие цифры.
const tournamentSeoDescription = computed(() => {
  const t = tournament.value
  if (!t) return 'Итоги турнира РФОИ. Таблица, награды и матчи в архиве.'
  const sum = tournamentSummary.value
  if (!sum) {
    return `Карточка турнира «${tournamentPageTitle.value}» в архиве РФОИ.`
  }
  const sorted = [...sum.standingsRows].sort((a, b) => a.place - b.place)
  const champRaw = sorted[0]?.teamName ?? ''
  const champ = champRaw
    ? teamDisplayName(
        champRaw,
        resolveTeamColorIndexFor(champRaw, teamColors.value, sum.standingsRows, t.snapshot.playedMatchesList),
      )
    : ''
  const { totalMatches, totalGoals, avgGoalsPerMatch } = sum.stats
  const avg = Number.isInteger(avgGoalsPerMatch) ? String(avgGoalsPerMatch) : avgGoalsPerMatch.toFixed(1)
  const bits = [
    `Итоги турнира «${tournamentPageTitle.value}».`,
    champ ? `Чемпион: ${champ}.` : '',
    `${totalMatches} матчей, ${totalGoals} голов, в среднем ${avg} за матч.`,
  ]
  return bits.filter(Boolean).join(' ')
})

useSeoMeta({
  title: tournamentPageTitle,
  description: tournamentSeoDescription,
  ogSiteName: 'РФОИ',
  ogTitle: tournamentPageTitle,
  ogDescription: tournamentSeoDescription,
  ogType: 'article',
  ogUrl: pageCanonical,
  ogLocale: 'ru_RU',
  twitterCard: 'summary_large_image',
  twitterTitle: tournamentPageTitle,
  twitterDescription: tournamentSeoDescription,
  robots: 'index, follow',
})

// Breadcrumbs для поисковиков — улучшает сниппет в выдаче.
const breadcrumbSchema = computed(() =>
  JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Главная', item: `${SITE_ORIGIN}/` },
      { '@type': 'ListItem', position: 2, name: 'Архив турниров', item: `${SITE_ORIGIN}/tournaments` },
      { '@type': 'ListItem', position: 3, name: tournament.value?.tournamentName || 'Турнир', item: pageCanonical.value },
    ],
  }),
)

// SportsEvent — поисковик понимает что это спортивное событие с датой и местом.
const sportsEventSchema = computed(() => {
  const t = tournament.value
  if (!t) return null
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'SportsEvent',
    name: t.tournamentName,
    ...(t.tournamentDate ? { startDate: t.tournamentDate } : {}),
    url: pageCanonical.value,
    sport: 'Футбол',
    location: {
      '@type': 'Place',
      name: t.venueLabel || 'Раменское',
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Раменское',
        addressRegion: 'Московская область',
        addressCountry: 'RU',
      },
    },
    organizer: {
      '@type': 'SportsOrganization',
      name: 'Раменское Футбол Открытые Игры',
      url: SITE_ORIGIN,
    },
  })
})

useHead({
  link: [{ rel: 'canonical', href: pageCanonical }],
  script: [
    { type: 'application/ld+json', innerHTML: breadcrumbSchema },
    { type: 'application/ld+json', innerHTML: sportsEventSchema },
  ],
})

// Состояние кнопки «Копировать ссылку» — на 2 секунды меняет иконку на галочку.
const copied = ref(false)

async function copyLink() {
  try {
    await navigator.clipboard.writeText(window.location.href)
    copied.value = true
    // Через 2 секунды возвращаем кнопку в исходное состояние.
    setTimeout(() => { copied.value = false }, 2000)
  } catch {
    // Если буфер обмена недоступен — ничего не делаем.
  }
}

// Логика входа/выхода администратора.
const { isAdmin, adminRole } = useAdminAuth()


// Удаление игрока из состава архивного турнира — только показ, матчи и рейтинг не трогает.
// Как и удаление игрока в живом турнире — доступно только полному админу.
const canRemovePlayerFromArchive = computed(() => adminRole.value === 'full')

const saveArchiveMatch: UpdateArchiveMatch = async (match, homeStats, awayStats) => {
  const response = await $fetch<Pick<TournamentArchiveApiResponse, 'snapshot'>>(
    `/api/tournaments/${id}/match-stats`,
    { method: 'PATCH', body: { matchNumber: match.matchNumber, version: archiveMatchVersion(match), homeStats, awayStats } },
  )
  if (tournament.value) tournament.value = { ...tournament.value, snapshot: response.snapshot }
}

async function handleRemovePlayerFromArchive(playerId: number) {
  if (!tournament.value) return
  try {
    const res = await $fetch<{ players: Player[]; assignmentByPlayerId: Record<string, string> }>(
      `/api/tournaments/${id}/remove-player`,
      { method: 'POST', body: { playerId } },
    )
    // Обновляем локально — без перезагрузки страницы игрок сразу пропадает из состава.
    tournament.value = {
      ...tournament.value,
      players: res.players,
      assignmentByPlayerId: res.assignmentByPlayerId,
    }
  } catch {
    alert('Не удалось убрать игрока из состава. Попробуйте ещё раз.')
  }
}

// Удаление турнира — с подтверждением, затем редирект на архив.
const isDeleting = ref(false)

async function deleteTournament() {
  const name = tournament.value?.tournamentName || 'этот турнир'
  if (!confirm(`Удалить «${name}» из архива? Это действие нельзя отменить.`)) return

  isDeleting.value = true
  try {
    await $fetch(`/api/tournaments/${id}`, { method: 'DELETE' })
    // После удаления возвращаемся в архив.
    await navigateTo('/tournaments')
  } catch {
    alert('Не удалось удалить турнир. Попробуйте ещё раз.')
    isDeleting.value = false
  }
}
</script>
