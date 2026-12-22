<template>
  <!-- Simple10: Четыре карточки наград (бомбардир, ассистент, вратарь, гол + пас) или заглушки, если статистики не было. -->
  <MoleculesSectionPanel id="summary-awards" title="Индивидуальные награды" icon="trophy">
    <OrganismsViewerTournamentSummaryMvpSection
      v-if="mvp.length"
      :mvp="mvp"
      :class="{ 'mb-3': showStatAwards }"
    />
    <div v-if="showStatAwards" class="grid items-start gap-3 sm:grid-cols-2">
      <AtomsAwardCard
        v-if="topScorers.length > 0"
        icon="ball"
        label="Бомбардир"
        :value-label="pluralGoals(topScorers[0]!.value)"
        :accent="rosterFields[0].background"
        :winners="topScorers"
      />
      <MoleculesViewerTournamentSummaryEmptyAward v-else icon="ball" text="Голов не забито" />

      <AtomsAwardCard
        v-if="topAssisters.length > 0"
        icon="pass"
        label="Ассистент"
        :value-label="pluralAssists(topAssisters[0]!.value)"
        :accent="rosterFields[1].background"
        :winners="topAssisters"
      />
      <MoleculesViewerTournamentSummaryEmptyAward v-else icon="pass" text="Передач не было" />

      <AtomsAwardCard
        v-if="topGoalkeepers.length > 0"
        icon="shield"
        label="Вратарь"
        :value-label="pluralSaves(topGoalkeepers[0]!.value)"
        :accent="rosterFields[2].background"
        :winners="topGoalkeepers"
      />
      <MoleculesViewerTournamentSummaryEmptyAward v-else icon="shield" text="Сейвов не было" />

      <!-- Гол + пас: кто больше всех участвовал в голах — забил сам или отдал передачу. -->
      <AtomsAwardCard
        v-if="topGoalPlusAssist.length > 0"
        icon="difference"
        label="Гол + пас"
        :value-label="goalPlusAssistLabel"
        accent="bg-amber-400/15 text-amber-800 dark:text-amber-300"
        :winners="topGoalPlusAssist"
      />
      <MoleculesViewerTournamentSummaryEmptyAward v-else icon="difference" text="Голов и передач не было" />
    </div>
  </MoleculesSectionPanel>
</template>

<script setup lang="ts">
import { rosterFields } from '~/utils/rosterStats'
import { computed } from 'vue'
import type { AwardWinner } from '~/composables/useTournamentSummary'
import { pluralAssists, pluralGoals, pluralSaves } from '~/utils/tournamentSummaryPlurals'

const props = defineProps<{
  mvp: AwardWinner[]
  showStatAwards: boolean
  topScorers: AwardWinner[]
  topAssisters: AwardWinner[]
  topGoalkeepers: AwardWinner[]
  topGoalPlusAssist: AwardWinner[]
}>()

// «7 (4 + 3)»: сумма и из чего она сложилась. При ничьей у лидеров одна сумма — расклад берём у первого.
const goalPlusAssistLabel = computed(() => {
  const w = props.topGoalPlusAssist[0]
  if (!w) return ''
  const g = w.tournamentStats?.goals ?? 0
  const a = w.tournamentStats?.assists ?? 0
  return props.topGoalPlusAssist.length === 1 ? `${w.value} (${g} + ${a})` : String(w.value)
})
</script>
