<template>
  <MoleculesDropdownSelect
    :model-value="modelValue"
    title="Цвет команды"
    :options="options"
    @update:model-value="emit('update:modelValue', Number($event))"
  >
    <template #selection>
      <AtomsTeamKit class="size-5" :marker="getMarkerByIndex(modelValue)" />
    </template>
    <template #option="{ option }">
      <AtomsTeamKit class="size-5" :marker="getMarkerByIndex(Number(option.value))" />
      <span class="sr-only">{{ option.label }}</span>
    </template>
  </MoleculesDropdownSelect>
</template>

<script setup lang="ts">
import { useTeamColors } from '~/composables/useTeamColors'
import { TEAM_COLOR_NAMES } from '~/utils/teamDisplayName'

defineProps<{ modelValue: number }>()
const emit = defineEmits<{ 'update:modelValue': [value: number] }>()
const { getMarkerByIndex } = useTeamColors()
const options = TEAM_COLOR_NAMES.map((label, value) => ({ label, value }))
</script>
