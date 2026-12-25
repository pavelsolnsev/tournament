<template>
  <div class="space-y-3">
    <p>На открытую игру можно прийти одному, без своей команды. Зимой играем в футбол 5×5 в зале «Красное Знамя» в Раменском.</p>
    <div v-if="game && venue" class="space-y-2 rounded-xl bg-slate-100 p-3 dark:bg-slate-800/80 sm:p-4">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h3 class="font-bold text-slate-950 dark:text-white">Ближайшая открытая игра</h3>
        <span class="rounded-lg bg-emerald-100 px-2 py-1 text-sm font-semibold text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200">
          {{ availability }}
        </span>
      </div>
      <time :datetime="game.startsAt" class="block text-lg font-bold leading-tight text-slate-950 dark:text-white">{{ dateTime }}</time>
      <p>«{{ venue.name }}» · {{ game.price }} ₽ с игрока</p>
      <a :href="venue.map" target="_blank" rel="noopener noreferrer" class="inline-flex items-center font-semibold text-emerald-700 underline underline-offset-4 dark:text-emerald-300">Раменское, {{ venue.address }}</a>
    </div>
    <p v-else>Время, адрес и стоимость ближайшей игры смотри в анонсе в чате ВКонтакте.</p>
    <div class="grid gap-3 sm:grid-cols-2">
      <a :href="chatUrl" target="_blank" rel="noopener noreferrer" class="inline-flex min-h-11 items-center justify-center rounded-xl bg-emerald-700 px-3 text-center text-sm font-semibold text-white hover:bg-emerald-600">{{ game?.available === 0 ? 'Встать в очередь в чате ВК' : 'Записаться в чате ВК' }}</a>
      <a :href="communityUrl" target="_blank" rel="noopener noreferrer" class="inline-flex min-h-11 items-center justify-center rounded-xl border border-emerald-600 px-3 text-sm font-semibold text-emerald-700 hover:bg-emerald-50 dark:text-emerald-300 dark:hover:bg-emerald-950">Сообщество РФОИ</a>
    </div>
  </div>
</template>

<script setup lang="ts">
import { openGameVenues, type OpenGameListing } from '~/utils/openGame'
import { withPlural } from '~/utils/tournamentSummaryPlurals'

defineProps<{ chatUrl: string, communityUrl: string }>()

const { data, refresh, error } = useFetch<{ game: OpenGameListing | null }>('/api/tournament/open-game')
const now = ref(Date.now())
const game = computed(() => {
  const listing = data.value?.game
  return !error.value && listing && Date.parse(listing.startsAt) > now.value ? listing : null
})
const venue = computed(() => game.value && openGameVenues[game.value.venue])
const dateTime = computed(() => game.value && new Date(game.value.startsAt).toLocaleString('ru-RU', {
  timeZone: 'Europe/Moscow', weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit',
}))
const availability = computed(() => {
  const count = game.value?.available
  if (count == null) return 'Места уточняй в чате'
  return count ? withPlural(count, 'свободное место', 'свободных места', 'свободных мест') : 'Запись в очередь'
})

function refreshGame() {
  if (document.visibilityState !== 'visible') return
  now.value = Date.now()
  void refresh({ dedupe: 'defer' })
}

let timer: ReturnType<typeof setInterval> | undefined
onMounted(() => {
  document.addEventListener('visibilitychange', refreshGame)
  timer = setInterval(refreshGame, 30_000)
})
onBeforeUnmount(() => {
  document.removeEventListener('visibilitychange', refreshGame)
  clearInterval(timer)
})
</script>
