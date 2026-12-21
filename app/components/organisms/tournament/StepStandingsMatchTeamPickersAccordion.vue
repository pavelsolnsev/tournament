<template>
  <MoleculesTournamentStandingsCollapsibleSection
    v-model="isTeamPickersOpen"
    title="Команды матча"
    icon="teams"
    :toggle-id="teamPickersToggleId"
    :panel-id="teamPickersPanelId"
  >
    <OrganismsTournamentStepStandingsTeamPickers
      :teams="teams"
      :home-team="homeTeam"
      :away-team="awayTeam"
      :team-marker="teamMarker"
      @update:home-team="$emit('update:homeTeam', $event)"
      @update:away-team="$emit('update:awayTeam', $event)"
    />
  </MoleculesTournamentStandingsCollapsibleSection>
</template>

<script setup lang="ts">
defineProps<{
  teams: string[]
  homeTeam: string
  awayTeam: string
  teamMarker: (teamName: string) => string
}>()

defineEmits<{
  'update:homeTeam': [value: string]
  'update:awayTeam': [value: string]
}>()

const uid = useId?.() ?? Math.random().toString(36).slice(2)
const teamPickersToggleId = `match-team-pickers-toggle-${uid}`
const teamPickersPanelId = `match-team-pickers-panel-${uid}`
const isTeamPickersOpen = ref(true)

/** Simple10: Родитель вызывает после выбора обеих команд — ref снаружи разворачивается, нельзя писать в .value. */
function collapseTeamPickersSection() {
  isTeamPickersOpen.value = false
}

defineExpose({
  collapseTeamPickersSection,
})
</script>
