<template>
  <section v-if="leaders.length || trophyLeader" aria-labelledby="rfoi-stat-leaders-title">
    <h2 id="rfoi-stat-leaders-title" class="mb-2 text-sm font-semibold text-slate-900 dark:text-slate-300 sm:text-slate-600">
      Лидеры за всё время
    </h2>
    <div class="space-y-4">
      <section v-if="leaders.length" aria-labelledby="rfoi-player-leaders-title">
        <h3 id="rfoi-player-leaders-title" class="mb-2 text-sm font-bold text-slate-900 dark:text-slate-100">Игроки</h3>
        <div class="grid grid-cols-1 items-start gap-3 sm:grid-cols-2 sm:gap-4">
          <MoleculesRankingLeaderCard
            v-for="leader in leaders"
            :key="leader.stat"
            :stat="leader.stat === 'goalContributions' ? 'points' : leader.stat"
            :title="leader.title"
            :name="leader.name"
            :value="leader.stat === 'rating' ? formatPlayerRatingDisplay(leader.total) : countFormatter.format(leader.total)"
            :label="leader.label"
            @activate="openedPlayerId = leader.player.id"
          >
            <template #avatar>
              <AtomsPlayerAvatar :photo="leader.player.photo" :fallback-name="leader.name" size="md" aria-hidden="true" />
            </template>
            <span v-for="team in getPlayerTeams(leader.player.id)" :key="team.id" class="mt-1 flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300">
              <AtomsTeamMarkerOrLogo :team-name="team.name" :avatar="team.avatar" size="xs" aria-hidden="true" />
              <span class="min-w-0 break-words leading-tight"><span class="sr-only">Команда </span>{{ team.name }}</span>
            </span>
          </MoleculesRankingLeaderCard>
        </div>
      </section>
      <section v-if="trophyLeader" aria-labelledby="rfoi-team-leaders-title">
        <h3 id="rfoi-team-leaders-title" class="mb-2 text-sm font-bold text-slate-900 dark:text-slate-100">Команды</h3>
        <MoleculesRankingLeaderCard
          stat="trophies"
          title="Лидер по трофеям"
          :name="trophyLeader.name"
          :value="countFormatter.format(trophyLeader.trophies)"
          label="Трофеи"
          :to="{ path: '/teams', query: { team: String(trophyLeader.id) } }"
        >
          <template #avatar>
            <AtomsTeamMarkerOrLogo :team-name="trophyLeader.name" :avatar="trophyLeader.avatar" size="lg" aria-hidden="true" />
          </template>
        </MoleculesRankingLeaderCard>
      </section>
    </div>
    <OrganismsPlayersDetailsDialog
      :player-id="openedPlayerId"
      :players="players"
      @close="openedPlayerId = null"
      @refresh="emit('refreshPlayers')"
    />
  </section>
</template>

<script setup lang="ts">
import { formatPlayerRatingDisplay } from '~/composables/usePlayerDisplay'
import type { Player, TeamStanding } from '~/types/tournament'
import { findPlayerStatLeader } from '~/utils/playerStatLeaders'
import { findTeamTrophyLeader } from '~/utils/teamRankings'

const props = defineProps<{ players: Player[], teams: TeamStanding[] }>()
const emit = defineEmits<{ refreshPlayers: [] }>()
const getPlayerTeams = usePlayerTeams()
const openedPlayerId = ref<number | null>(null)
const countFormatter = new Intl.NumberFormat('ru-RU')
const categories = [
  { stat: 'rating', title: 'Лучший рейтинг', label: 'Рейтинг' },
  { stat: 'mvp', title: 'Больше всего наград MVP', label: 'MVP' },
  { stat: 'goals', title: 'Лучший бомбардир', label: 'Голы' },
  { stat: 'assists', title: 'Лучший ассистент', label: 'Ассисты' },
  { stat: 'saves', title: 'Лучший вратарь', label: 'Сейвы' },
  { stat: 'gamesPlayed', title: 'Больше всего игр', label: 'Игры' },
  { stat: 'goalContributions', title: 'Лучший по результативности', label: 'Гол + пас' },
] as const

const leaders = computed(() => categories.flatMap(category => {
  const leader = findPlayerStatLeader(props.players, category.stat)
  return leader ? [{ ...category, ...leader }] : []
}))
const trophyLeader = computed(() => findTeamTrophyLeader(props.teams))
</script>
