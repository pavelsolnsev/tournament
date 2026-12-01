<!-- Топ-10 рейтинга игроков для гостя на главной: место, фото, имя, рейтинг и стрелка прогресса. -->
<template>
  <MoleculesRankingListCard
    v-if="top.length > 0"
    heading-id="rfoi-rating-title"
    heading="Топ-10 игроков"
    to="/players"
    link-label="Вся таблица игроков"
  >
    <li v-for="(p, i) in top" :key="p.id" class="min-w-0">
      <button type="button" class="ranking-list-row" aria-haspopup="dialog" @click="openedPlayerId = p.id">
        <span class="ranking-list-position">{{ i + 1 }}</span>
        <AtomsPlayerAvatar :photo="p.photo" :fallback-name="displayPlayerLabelWithoutRating(p)" size="xs" aria-hidden="true" />
        <span class="min-w-0 flex-1 truncate font-semibold text-slate-800 dark:text-slate-100">{{ displayPlayerLabelWithoutRating(p) }}</span>
        <span class="flex shrink-0 items-center gap-1 font-bold tabular-nums text-slate-800 dark:text-slate-100">
          <AtomsRatingTrend :trend="p.ratingTrend" />
          <span class="min-w-10 text-right">{{ formatPlayerRatingDisplay(Number(p.rating)) }}</span>
        </span>
      </button>
    </li>
    <template #dialog>
      <OrganismsPlayersDetailsDialog
        :player-id="openedPlayerId"
        :players="players"
        @close="openedPlayerId = null"
        @refresh="emit('refreshPlayers')"
      />
    </template>
  </MoleculesRankingListCard>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Player } from '~/types/tournament'
import { displayPlayerLabelWithoutRating, formatPlayerRatingDisplay } from '~/composables/usePlayerDisplay'
import { rankPlayersByRating } from '~/utils/playerStatLeaders'

const TOP_SIZE = 10

const props = defineProps<{
  players: Player[]
}>()

const openedPlayerId = ref<number | null>(null)
const emit = defineEmits<{ refreshPlayers: [] }>()

const top = computed(() => rankPlayersByRating(props.players).slice(0, TOP_SIZE))

</script>
