<template>
  <MoleculesSectionPanel v-if="records.length || teamRecords.length" id="summary-records" title="Новые рекорды" icon="trophy">
    <div class="space-y-4">
      <div v-if="records.length">
        <h3 class="mb-2 text-sm font-semibold text-slate-700 dark:text-slate-200">Игроки</h3>
        <ul class="grid items-start gap-2 sm:grid-cols-2">
          <MoleculesViewerPersonalRecordCard
            v-for="{ player, improvements } in records"
            :key="player.id"
            :name="getPlayerDisplayName(player)"
            :improvements="improvements"
            :class="{ 'sm:col-span-2': records.length === 1 }"
          >
            <template #avatar>
              <AtomsPlayerAvatar :photo="player.photo" :fallback-name="getPlayerDisplayName(player)" size="roster" />
            </template>
          </MoleculesViewerPersonalRecordCard>
        </ul>
      </div>
      <div v-if="teamRecords.length">
        <h3 class="mb-2 text-sm font-semibold text-slate-700 dark:text-slate-200">Команды</h3>
        <ul class="grid items-start gap-2 sm:grid-cols-2">
          <MoleculesViewerPersonalRecordCard
            v-for="{ teamName, improvements } in teamRecords"
            :key="teamName"
            :name="teamDisplayNameByMarker(teamName, teamMarkerForRow(teamName))"
            :improvements="improvements"
            :class="{ 'sm:col-span-2': teamRecords.length === 1 }"
          >
            <template #avatar>
              <AtomsTeamMarkerOrLogo :team-name="teamName" :marker="teamMarkerForRow(teamName)" size="lg" aria-hidden="true" />
            </template>
          </MoleculesViewerPersonalRecordCard>
        </ul>
      </div>
    </div>
  </MoleculesSectionPanel>
</template>

<script setup lang="ts">
import type { TournamentSummary } from '~/composables/useTournamentSummary'
import { getPlayerDisplayName } from '~/composables/usePlayerDisplay'
import { teamDisplayNameByMarker } from '~/utils/teamDisplayName'

defineProps<{
  records: TournamentSummary['personalRecords']
  teamRecords: TournamentSummary['teamPersonalRecords']
  teamMarkerForRow: (teamName: string) => string
}>()
</script>
