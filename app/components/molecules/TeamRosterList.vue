<template>
  <ul v-if="rows.length" class="divide-y divide-slate-200 dark:divide-slate-800">
    <li v-for="({ player, label }, index) in rows" :key="player.id ?? `member-${index}`">
      <component
        :is="player.id == null ? 'div' : NuxtLink"
        :to="player.id == null ? undefined : playerTarget(player.id)"
        class="flex min-h-11 min-w-0 items-center gap-2 rounded-lg text-sm transition-colors focus:outline-none"
        :class="player.id != null && 'hover:bg-slate-50 dark:hover:bg-white/5'"
        @click.capture="player.id != null && openDirectoryCard($event, playerTarget(player.id))"
      >
        <AtomsPlayerAvatar :photo="player.photo" :fallback-name="label" aria-hidden="true" />
        <span class="line-clamp-2 min-w-0 py-0.5 font-semibold leading-tight text-slate-900 [overflow-wrap:anywhere] dark:text-slate-100" :title="label">{{ label }}</span>
        <AtomsTeamPlayerRoleIcon v-if="player.captain" kind="captain" class="text-amber-700 dark:text-amber-300" />
        <AtomsTeamPlayerRoleIcon v-if="isMainTeamPlayer(player)" class="text-brand-700 dark:text-brand-300" />
        <AtomsTeamPlayerRoleIcon v-if="player.injured" kind="injury" class="text-rose-700 dark:text-rose-300" />
        <AtomsPlayerRatingBadge :rating="formatPlayerRatingLabel(player.rating) ?? '—'" class="ml-auto" />
      </component>
    </li>
  </ul>
  <p v-else class="py-2 text-sm text-slate-600 dark:text-slate-400">В составе пока нет игроков.</p>
</template>

<script setup lang="ts">
import { NuxtLink } from '#components'
import { displayPlayerLabelWithoutRating, formatPlayerRatingLabel } from '~/composables/usePlayerDisplay'
import type { TeamRosterListMember } from '~/types/teamRoster'
import { rankingSeasonQuery, type RankingArchiveSeason } from '~/utils/rankingSeasons'
import { compareTeamRosterPlayers, isMainTeamPlayer } from '~/utils/teamRosterOrder'

const props = withDefaults(defineProps<{ players: TeamRosterListMember[], season?: RankingArchiveSeason }>(), { season: undefined })
const { openDirectoryCard } = useDirectoryCardTransition()
const rows = computed(() => [...props.players]
  .sort(compareTeamRosterPlayers)
  .map(player => ({ player, label: displayPlayerLabelWithoutRating(player) })))

function playerTarget(id: number) {
  return { path: '/players', query: { ...rankingSeasonQuery(props.season), player: String(id) } }
}
</script>
