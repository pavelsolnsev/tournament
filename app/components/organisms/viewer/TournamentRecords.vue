<template>
  <section v-if="categories.length || records?.teams.length" aria-labelledby="tournament-records-title" class="min-w-0 space-y-4">
    <h2 id="tournament-records-title" class="text-xl font-bold leading-tight text-slate-900 dark:text-white sm:text-2xl">
      Рекорды за один турнир
    </h2>
    <div v-if="categories.length" class="grid min-w-0 items-start gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
      <article
        v-for="category in categories"
        :key="category.stat"
        class="record-card"
      >
        <h3 class="flex items-center gap-2 text-sm font-bold leading-tight text-slate-900 dark:text-white">
          <span class="grid size-7 shrink-0 place-items-center rounded-lg bg-slate-100 dark:bg-slate-900" :class="category.appearance.iconColor">
            <AtomsRankingStatIcon :icon="category.appearance.icon" />
          </span>
          {{ category.title }}
          <span class="ml-auto text-2xl tabular-nums" :class="category.appearance.iconColor">{{ category.value }}</span>
        </h3>
        <ul class="mt-2 divide-y divide-slate-200 dark:divide-slate-700">
          <li v-for="holder in category.holders" :key="`${holder.tournamentId}-${holder.playerId}`">
            <NuxtLink
              :to="`/tournaments/${holder.tournamentId}`"
              class="record-link group min-h-12 items-center gap-2"
            >
              <AtomsPlayerAvatar :photo="holder.photo" :fallback-name="holder.name" size="md" aria-hidden="true" />
              <span class="min-w-0 flex-1">
                <span class="block break-words text-sm font-semibold leading-tight text-slate-900 dark:text-slate-100">{{ holder.name }}</span>
                <span class="mt-1 flex flex-wrap items-center gap-x-2 text-xs text-slate-600 dark:text-slate-300">
                  <span class="sr-only">Открыть турнир за</span>
                  <time :datetime="holder.date" class="tabular-nums">{{ formatDate(holder.date) }}</time>
                  <span v-if="category.stat === 'goalContributions'" class="whitespace-nowrap font-semibold tabular-nums text-cyan-700 dark:text-cyan-300">
                    {{ holder.goals }} + {{ holder.assists }}
                  </span>
                </span>
              </span>
              <span aria-hidden="true" class="text-xl text-slate-400 group-hover:text-brand-500">›</span>
            </NuxtLink>
          </li>
        </ul>
      </article>
    </div>
    <article v-if="records?.teams.length" class="record-card">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h3 class="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
          <span class="grid size-7 place-items-center rounded-lg bg-amber-100 text-amber-700 dark:bg-amber-400/10 dark:text-amber-300">
            <AtomsRankingStatIcon icon="trophy" />
          </span>
          Больше всего побед
        </h3>
        <p class="text-xs text-slate-600 dark:text-slate-300">При равенстве побед решает разница мячей.</p>
      </div>
      <ul class="mt-2 divide-y divide-slate-200 dark:divide-slate-700">
        <li v-for="team in records.teams" :key="`${team.tournamentId}-${team.teamName}`">
          <NuxtLink
            :to="`/tournaments/${team.tournamentId}`"
            class="record-link group flex-col gap-3 lg:flex-row lg:items-center"
          >
            <div class="flex min-w-0 flex-1 items-center gap-2">
              <AtomsTeamMarkerOrLogo :team-name="team.teamName" :marker="getMarkerByIndex(team.color)" size="lg" aria-hidden="true" />
              <div class="min-w-0 flex-1">
                <p class="break-words font-bold leading-tight text-slate-900 dark:text-slate-100">{{ teamDisplayName(team.teamName, team.color) }}</p>
                <span class="sr-only">Открыть турнир за</span>
                <time :datetime="team.date" class="text-xs tabular-nums text-slate-600 dark:text-slate-300">{{ formatDate(team.date) }}</time>
              </div>
              <span aria-hidden="true" class="text-xl text-slate-400 group-hover:text-brand-500 lg:hidden">›</span>
            </div>
            <dl class="grid grid-cols-3 gap-2 text-center sm:grid-cols-6 lg:w-2/3">
              <div v-for="item in teamStats(team)" :key="item.label" class="rounded-lg bg-slate-100/80 px-1 py-2 dark:bg-slate-900/60">
                <dt class="text-xs text-slate-600 dark:text-slate-300">{{ item.label }}</dt>
                <dd class="mt-1 text-lg font-bold leading-tight tabular-nums" :class="item.color">{{ item.value }}</dd>
              </div>
            </dl>
            <span aria-hidden="true" class="hidden text-xl text-slate-400 group-hover:text-brand-500 lg:block">›</span>
          </NuxtLink>
        </li>
      </ul>
    </article>
  </section>
</template>

<script setup lang="ts">
import type { Player } from '~/types/tournament'
import { recordStats, type TeamRecord, type TournamentRecords } from '~/types/tournamentRecords'
import { getPlayerDisplayName } from '~/composables/usePlayerDisplay'
import { rankingStatAppearance } from '~/utils/rankingStats'
import { teamDisplayName } from '~/utils/teamDisplayName'

const props = defineProps<{ players: Player[] }>()
const { data: records } = useFetch<TournamentRecords>('/api/tournament/records')
const { getMarkerByIndex } = useTeamColors()
const titles = { goals: 'Голы', assists: 'Ассисты', saves: 'Сейвы', goalContributions: 'Гол + пас' }
const categories = computed(() => {
  const players = new Map(props.players.map(player => [player.id, player]))
  return recordStats.flatMap(stat => {
    const leaders = records.value?.[stat]
    const first = leaders?.[0]
    if (!leaders || !first) return []
    const holders = leaders.map(leader => {
      const player = players.get(leader.playerId)
      return player ? { ...leader, name: getPlayerDisplayName(player) || leader.name, photo: player.photo } : leader
    })
    const appearance = rankingStatAppearance(stat === 'goalContributions' ? 'points' : stat)
    return [{ stat, title: titles[stat], appearance, holders, value: first[stat] }]
  })
})

function formatDate(date: string) {
  return date.split('-').reverse().join('.')
}

function teamStats(team: TeamRecord) {
  const neutral = 'text-slate-900 dark:text-slate-100'
  return [
    { label: 'Победы', value: team.wins, color: rankingStatAppearance('wins').iconColor },
    { label: 'Ничьи', value: team.draws, color: rankingStatAppearance('draws').iconColor },
    { label: 'Поражения', value: team.losses, color: rankingStatAppearance('losses').iconColor },
    { label: 'Игры', value: team.played, color: neutral },
    { label: 'Мячи', value: `${team.goalsFor}:${team.goalsAgainst}`, color: neutral },
    { label: 'Разница', value: team.goalDiff > 0 ? `+${team.goalDiff}` : team.goalDiff, color: neutral },
  ]
}
</script>

<style scoped>
.record-card {
  @apply relative min-w-0 rounded-xl border border-slate-200 bg-white/90 p-3 transition-colors duration-200 hover:border-brand-400 hover:bg-brand-50/95 motion-reduce:transition-none dark:border-slate-700/70 dark:bg-slate-800/90 dark:hover:border-brand-400 dark:hover:bg-slate-700/95 sm:p-4;
}

.record-link {
  @apply flex min-w-0 rounded-lg px-1 py-2 focus:outline-none;
}

li:first-child .record-link {
  @apply before:absolute before:inset-0 before:rounded-xl focus-visible:before:ring-2 focus-visible:before:ring-brand-500;
}

li + li .record-link {
  @apply relative focus-visible:ring-2 focus-visible:ring-brand-500;
}

li:not(:only-child) .record-link {
  @apply transition-colors duration-200 hover:bg-brand-100/70 motion-reduce:transition-none dark:hover:bg-brand-400/15;
}
</style>
