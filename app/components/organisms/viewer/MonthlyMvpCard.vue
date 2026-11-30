<template>
  <section
    v-if="mvp"
    aria-labelledby="rfoi-monthly-mvp-title"
  >
    <h2 id="rfoi-monthly-mvp-title" class="mb-4 text-xl font-bold leading-tight text-slate-900 dark:text-white sm:text-2xl">
      MVP месяца
    </h2>

    <article
      class="rounded-2xl border p-4 sm:p-6"
      :class="mvp.player
        ? 'border-brand-200 bg-brand-50/90 dark:border-brand-800 dark:bg-brand-950/90'
        : 'border-slate-200 bg-slate-50/90 dark:border-slate-700 dark:bg-slate-900/90'"
    >
      <p class="mb-3 text-sm font-medium text-brand-800 dark:text-brand-200">
        <span v-if="mvp.player">Победитель · </span><time :datetime="mvp.month" class="capitalize">{{ monthLabel }}</time>
      </p>
      <div class="flex min-w-0 items-center gap-3">
        <AtomsPlayerAvatar
          :key="mvp.player?.id ?? 'placeholder'"
          :photo="mvp.player?.photo"
          :fallback-name="mvp.player?.name ?? ''"
          :aria-hidden="!mvp.player ? true : undefined"
          size="md"
        />
        <p
          class="min-w-0 flex-1 break-words text-lg font-bold leading-tight sm:text-xl"
          :class="mvp.player ? 'text-slate-900 dark:text-white' : 'text-slate-600 dark:text-slate-300'"
        >
          {{ mvp.player?.name ?? 'Игрок месяца' }}
        </p>
        <p v-if="mvp.player" class="shrink-0 text-right text-brand-800 dark:text-brand-200">
          <span class="block text-2xl font-bold leading-none tabular-nums">{{ formatPoints(mvp.player.points) }}</span>
          <span class="text-xs">Баллы</span>
        </p>
      </div>
      <dl v-if="mvp.player" class="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <div
          v-for="stat in stats"
          :key="stat.label"
          class="flex items-center justify-between gap-2 rounded-lg bg-white/70 px-3 py-2 text-sm dark:bg-slate-900/50"
        >
          <dt class="text-slate-600 dark:text-slate-300">{{ stat.label }}</dt>
          <dd class="font-bold tabular-nums text-slate-900 dark:text-white">{{ stat.value }}</dd>
        </div>
      </dl>
      <div v-else class="mt-4 border-t border-slate-200 pt-4 dark:border-slate-700">
        <h3 class="text-base font-semibold leading-tight text-slate-900 dark:text-white">
          MVP не определён
        </h3>
        <p class="mt-1 text-sm leading-normal text-slate-600 dark:text-slate-300">
          {{ mvp.hasTournaments
            ? 'В архиве за этот месяц нет результативных действий для выбора MVP.'
            : 'В этом месяце турниры РФОИ не проводились.' }}
        </p>
      </div>
    </article>
  </section>
</template>

<script setup lang="ts">
import type { MonthlyMvp } from '~/types/monthlyMvp'

const { data: mvp, refresh } = useFetch<MonthlyMvp>('/api/tournament/monthly-mvp')
const monthFormatter = new Intl.DateTimeFormat('ru-RU', { month: 'long', year: 'numeric', timeZone: 'UTC' })
const pointsFormatter = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 1 })

const monthLabel = computed(() =>
  mvp.value ? monthFormatter.format(new Date(`${mvp.value.month}-01T00:00:00Z`)) : '',
)
const stats = computed(() => {
  const player = mvp.value?.player
  if (!player) return []
  return [
    { label: 'Турниры', value: player.tournaments },
    { label: 'Голы', value: player.goals },
    { label: 'Ассисты', value: player.assists },
    { label: 'Сейвы', value: player.saves },
  ]
})

function formatPoints(points: number): string {
  return pointsFormatter.format(points)
}

function refreshWhenVisible() {
  if (document.visibilityState === 'visible') void refresh({ dedupe: 'defer' })
}

let timer: ReturnType<typeof setInterval> | undefined
onMounted(() => {
  document.addEventListener('visibilitychange', refreshWhenVisible)
  timer = setInterval(refreshWhenVisible, 60_000)
})
onBeforeUnmount(() => {
  document.removeEventListener('visibilitychange', refreshWhenVisible)
  if (timer !== undefined) clearInterval(timer)
})
</script>
