<template>
  <section aria-labelledby="rfoi-monthly-mvp-title">
    <h2 id="rfoi-monthly-mvp-title" class="mb-4 text-xl font-bold leading-tight text-slate-900 dark:text-white sm:text-2xl">
      MVP месяца
    </h2>

    <article
      v-if="mvp"
      class="relative isolate rounded-2xl border p-4 sm:p-6"
      :class="mvp.player
        ? 'border-brand-200 bg-brand-50/90 transition-colors duration-200 hover:border-brand-400 motion-reduce:transition-none dark:border-brand-800 dark:bg-brand-950/90 dark:hover:border-brand-400'
        : 'border-slate-200 bg-slate-50/90 dark:border-slate-700 dark:bg-slate-900/90'"
    >
      <button
        v-if="mvp.player"
        type="button"
        aria-haspopup="dialog"
        :aria-label="`Открыть карточку игрока ${winnerLabel}`"
        class="absolute inset-0 cursor-pointer rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
        @click="openedPlayer = mvp.player"
      />
      <p class="mb-3 text-sm font-medium text-brand-800 dark:text-brand-200">
        <span v-if="mvp.player">Победитель · </span><time :datetime="mvp.month" class="capitalize">{{ monthLabel }}</time>
      </p>
      <div class="flex min-w-0 items-center gap-3">
        <AtomsPlayerAvatar
          :key="mvp.player?.id ?? 'placeholder'"
          :photo="mvp.player?.photo"
          :fallback-name="winnerLabel"
          :aria-hidden="!mvp.player ? true : undefined"
          size="md"
        />
        <div class="min-w-0 flex-1">
          <p
            class="break-words text-lg font-bold leading-tight sm:text-xl"
            :class="mvp.player ? 'text-slate-900 dark:text-white' : 'text-slate-600 dark:text-slate-300'"
          >
            {{ winnerLabel || 'Игрок месяца' }}
          </p>
          <NuxtLink
            v-for="team in playerTeams"
            :key="team.id"
            :to="{ path: '/teams', query: { team: String(team.id) } }"
            class="relative z-10 mt-1 flex w-fit max-w-full items-center gap-1.5 rounded text-xs font-medium text-slate-600 hover:text-brand-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-500 dark:text-slate-300 dark:hover:text-brand-200"
          >
            <AtomsTeamMarkerOrLogo :team-name="team.name" :avatar="team.avatar" size="xs" aria-hidden="true" />
            <span class="min-w-0 break-words leading-tight"><span class="sr-only">Команда </span>{{ team.name }}</span>
          </NuxtLink>
        </div>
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
    <p v-else role="status" class="rounded-2xl border border-slate-200 bg-slate-50/90 p-4 text-sm dark:border-slate-700 dark:bg-slate-900/90 sm:p-6">
      {{ error ? 'Не удалось загрузить MVP месяца.' : 'Загрузка…' }}
    </p>
    <OrganismsPlayersDetailsDialog
      :player-id="openedPlayer?.id ?? null"
      :players="players"
      :fallback-player="openedPlayer ?? undefined"
      @close="openedPlayer = null"
      @refresh="emit('refreshPlayers')"
    />
  </section>
</template>

<script setup lang="ts">
import { getPlayerDisplayName } from '~/composables/usePlayerDisplay'
import type { MonthlyMvp } from '~/types/monthlyMvp'
import type { Player } from '~/types/tournament'

const props = defineProps<{ players: Player[] }>()
const emit = defineEmits<{ refreshPlayers: [] }>()
const openedPlayer = ref<MonthlyMvp['player']>(null)
const { data: mvp, error, refresh } = useFetch<MonthlyMvp>('/api/tournament/monthly-mvp')
const winnerLabel = computed(() => {
  const winner = mvp.value?.player
  if (!winner) return ''
  const player = props.players.find(player => player.id === winner.id)
  return (player && getPlayerDisplayName(player)) || winner.name
})
const getPlayerTeams = usePlayerTeams()
const playerTeams = computed(() => mvp.value?.player ? getPlayerTeams(mvp.value.player.id) : [])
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
