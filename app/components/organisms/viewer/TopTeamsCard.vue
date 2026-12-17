<template>
  <MoleculesRankingListCard
    v-if="top.length"
    heading-id="rfoi-team-ranking-title"
    heading="Топ-5 команд"
    to="/teams"
    link-label="Вся таблица команд"
  >
    <li v-for="(team, index) in top" :key="team.id" class="min-w-0">
      <NuxtLink :to="{ path: '/teams', query: { team: String(team.id) } }" class="ranking-list-row" :title="team.name">
        <span class="ranking-list-position">{{ index + 1 }}</span>
        <AtomsTeamMarkerOrLogo :team-name="team.name" :avatar="team.avatar" size="sm" aria-hidden="true" />
        <span class="min-w-0 flex-1 truncate font-semibold text-slate-800 dark:text-slate-100">{{ team.name }}</span>
        <span class="inline-flex shrink-0 items-center gap-1 tabular-nums" :class="rankingTableStatClass('trophies')">
          <AtomsRankingStatIcon icon="trophy" />
          <span class="sr-only">Трофеи</span>
          {{ countFormatter.format(team.trophies) }}
        </span>
        <span class="min-w-14 shrink-0 text-right tabular-nums" :class="rankingTableStatClass('points')">
          {{ countFormatter.format(team.points) }} <abbr title="Очки" class="text-xs no-underline">очк.</abbr>
        </span>
      </NuxtLink>
    </li>
  </MoleculesRankingListCard>
</template>

<script setup lang="ts">
import type { TeamStanding } from '~/types/tournament'
import { rankingTableStatClass } from '~/utils/rankingStats'
import { rankTeamsByTrophies } from '~/utils/teamRankings'

const props = defineProps<{ teams: TeamStanding[] }>()
const countFormatter = new Intl.NumberFormat('ru-RU')
const top = computed(() => rankTeamsByTrophies(props.teams).slice(0, 5))
</script>
