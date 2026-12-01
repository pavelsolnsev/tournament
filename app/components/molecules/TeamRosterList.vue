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
        <AtomsPlayerAvatar :photo="player.photo" :fallback-name="player.name" aria-hidden="true" />
        <span class="min-w-0 truncate font-semibold text-slate-900 dark:text-slate-100" :title="label">{{ label }}</span>
        <AtomsTeamPlayerRoleIcon v-if="player.captain" captain class="text-amber-700 dark:text-amber-300" />
        <AtomsTeamPlayerRoleIcon v-if="player.mainPlayer || player.automaticMainPlayer" class="text-brand-700 dark:text-brand-300" />
        <AtomsPlayerRatingBadge :rating="formatPlayerRatingLabel(player.rating) ?? '—'" class="ml-auto" />
      </component>
    </li>
  </ul>
  <p v-else class="py-2 text-sm text-slate-600 dark:text-slate-400">В составе пока нет игроков.</p>
</template>

<script setup lang="ts">
import { NuxtLink } from '#components'
import { formatPlayerRatingLabel, getPlayerDisplayName } from '~/composables/usePlayerDisplay'
import type { TeamRosterListMember } from '~/types/teamRoster'
import { rankingSeasonQuery, type RankingArchiveSeason } from '~/utils/rankingSeasons'

const props = withDefaults(defineProps<{ players: TeamRosterListMember[], season?: RankingArchiveSeason }>(), { season: undefined })
const { openDirectoryCard } = useDirectoryCardTransition()
const rows = computed(() => props.players.map(player => ({ player, label: getPlayerDisplayName(player) || '—' })))

function playerTarget(id: number) {
  return { path: '/players', query: { ...rankingSeasonQuery(props.season), player: String(id) } }
}
</script>
