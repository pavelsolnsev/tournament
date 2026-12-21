<template>
  <div class="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
    <div
      v-for="side in sides"
      :key="side.key"
      class="min-w-0"
      :style="{ '--team-rgb': side.name ? teamMarkerRgb(teamMarker(side.name)) : undefined }"
    >
      <MoleculesDropdownSelect
        :model-value="side.name"
        :options="side.options"
        variant="field"
        :title="side.title"
        trigger-class="!h-auto min-h-14 py-2 shadow-sm dark:!bg-slate-800"
        :class="{ 'has-team': side.name }"
        @update:model-value="selectTeam(side.key, String($event))"
      >
        <template #selection>
          <AtomsTeamMarkerOrLogo v-if="side.name" :team-name="side.name" :marker="teamMarker(side.name)" size="lg" aria-hidden="true" />
          <span v-else class="grid size-8 shrink-0 place-items-center rounded-lg bg-slate-100 text-slate-500 dark:bg-slate-950/60 dark:text-slate-300" aria-hidden="true">
            <AtomsRankingStatIcon icon="pitch" class="size-5" />
          </span>
          <span class="min-w-0 flex-1">
            <span class="block text-xs font-medium text-slate-600 dark:text-slate-300">{{ side.title }}</span>
            <span class="block font-bold leading-tight [overflow-wrap:anywhere]">
              {{ side.name ? label(side.name) : 'Выберите команду' }}
            </span>
          </span>
        </template>
        <template #option="{ option }">
          <span
            v-if="option.value"
            class="h-5 w-1 shrink-0 rounded-full"
            :style="{ backgroundColor: `rgb(${teamMarkerRgb(teamMarker(String(option.value)))})` }"
            aria-hidden="true"
          />
          <AtomsTeamMarkerOrLogo v-if="option.value" aria-hidden="true" :team-name="String(option.value)" :marker="teamMarker(String(option.value))" size="md" />
          <span class="min-w-0 flex-1 font-semibold leading-tight [overflow-wrap:anywhere]">{{ option.label }}</span>
        </template>
      </MoleculesDropdownSelect>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Side } from '~/composables/tournament-standings/types'
import { teamDisplayNameByMarker } from '~/utils/teamDisplayName'
import { teamMarkerRgb } from '~/composables/useTeamColors'

const props = defineProps<{
  teams: string[]
  homeTeam: string
  awayTeam: string
  teamMarker: (teamName: string) => string
}>()

const emit = defineEmits<{
  'update:homeTeam': [value: string]
  'update:awayTeam': [value: string]
}>()

function label(name: string) {
  return teamDisplayNameByMarker(name, props.teamMarker(name))
}

const sides = computed(() => (['home', 'away'] as const).map(key => ({
  key,
  name: props[`${key}Team`],
  title: key === 'home' ? 'Хозяева' : 'Гости',
  options: [
    { value: '', label: props[`${key}Team`] ? 'Снять выбор' : 'Выберите команду' },
    ...props.teams.map(name => ({
      value: name,
      label: label(name),
      disabled: name === (key === 'home' ? props.awayTeam : props.homeTeam),
    })),
  ],
})))

function selectTeam(side: Side, name: string) {
  if (side === 'home') emit('update:homeTeam', name)
  else emit('update:awayTeam', name)
}
</script>

<style scoped>
.has-team :deep(button) {
  background-image: linear-gradient(100deg, rgba(var(--team-rgb), .18), rgba(var(--team-rgb), .025));
  box-shadow: inset 3px 0 rgb(var(--team-rgb));
}
</style>
