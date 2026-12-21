<template>
  <div class="standings min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800/70">
    <table class="w-full border-collapse text-center tabular-nums text-slate-800 dark:text-slate-100" aria-label="Турнирная таблица">
      <thead class="border-b border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-300">
        <tr>
          <th scope="col" class="place" aria-label="Место">М</th>
          <th scope="col" class="text-left">Команда</th>
          <th v-for="field in fields" :key="field.key" scope="col" :class="field.key" :aria-label="field.label" :title="field.label">
            {{ field.short }}
          </th>
          <th scope="col" class="points" aria-label="Очки" title="Очки">О<span>чки</span></th>
        </tr>
      </thead>
      <tbody class="divide-y divide-slate-100 dark:divide-slate-700/70">
        <tr
          v-for="(row, i) in computedRows"
          :key="row.teamName"
          class="transition-colors duration-200 hover:bg-slate-50 dark:hover:bg-slate-700/40"
          :class="{ leader: row.place === 1 && row.points > 0 }"
        >
          <td class="place font-semibold text-slate-500 dark:text-slate-400">{{ row.place }}</td>
          <th scope="row" class="name text-left">
            <span class="flex items-center gap-1">
              <AtomsTeamMarkerOrLogo
                class="crest"
                :team-name="row.teamName"
                :marker="markerForTeam(row.teamName, i)"
                size="md"
                aria-hidden="true"
              />
              <span class="truncate font-semibold text-slate-950 dark:text-white" :title="labelForTeam(row.teamName, i)">
                {{ labelForTeam(row.teamName, i) }}
              </span>
            </span>
          </th>
          <td v-for="field in fields" :key="field.key" class="stat" :title="field.label">
            <span :class="valueClass(field.key, row[field.key])">{{ field.key === 'goalDiff' && row.goalDiff > 0 ? '+' : '' }}{{ row[field.key] }}</span>
          </td>
          <td class="points font-extrabold">{{ row.points }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useTeamColors } from '~/composables/useTeamColors'
import { resolveTeamColorIndex } from '~/utils/teamNames'
import { teamDisplayName } from '~/utils/teamDisplayName'

export interface StandingsRow {
  place: number
  teamName: string
  played: number
  wins: number
  draws: number
  losses: number
  goalsFor: number
  goalsAgainst: number
  goalDiff: number
  points: number
}

const props = defineProps<{
  teams: string[]
  /** Цвет команды: индекс 0–6 (🔴 🔵 🟢 🟡 ⚪ ⚫ 🟠) */
  teamColors?: Record<string, number>
  /** Готовые строки. Если нет — строим нули. */
  rows?: StandingsRow[]
}>()

const { teamMarkers, getMarkerByIndex } = useTeamColors()

// Берём переданные строки или строим заглушку с нулями.
const computedRows = computed<StandingsRow[]>(() => {
  if (props.rows && props.rows.length > 0) return props.rows
  return props.teams.map((name, index) => ({
    place: index + 1,
    teamName: name,
    played: 0,
    wins: 0,
    draws: 0,
    losses: 0,
    goalsFor: 0,
    goalsAgainst: 0,
    goalDiff: 0,
    points: 0,
  }))
})

// Маркер команды — один резолвер с остальным приложением (карта → иначе номер строки).
function markerForTeam(teamName: string, rowIndex: number): string {
  return getMarkerByIndex(colorIndexForTeam(teamName, rowIndex))
}

function colorIndexForTeam(teamName: string, rowIndex: number): number {
  return resolveTeamColorIndex(teamName, props.teamColors, rowIndex % teamMarkers.length)
}

// Команду без логотипа зовём по её цвету: 🔵 Синие вместо 🔵 Команда 2.
function labelForTeam(teamName: string, rowIndex: number): string {
  return teamDisplayName(teamName, colorIndexForTeam(teamName, rowIndex))
}

const fields = [
  { key: 'played', short: 'И', label: 'Игры' },
  { key: 'wins', short: 'В', label: 'Победы' },
  { key: 'draws', short: 'Н', label: 'Ничьи' },
  { key: 'losses', short: 'П', label: 'Поражения' },
  { key: 'goalsFor', short: 'ЗМ', label: 'Забитые мячи' },
  { key: 'goalsAgainst', short: 'ПМ', label: 'Пропущенные мячи' },
  { key: 'goalDiff', short: 'РМ', label: 'Разница мячей' },
] as const

function valueClass(key: typeof fields[number]['key'], value: number) {
  if (!value) return 'text-slate-500 dark:text-slate-400'
  if (key === 'wins' || (key === 'goalDiff' && value > 0)) return 'text-emerald-700 dark:text-emerald-300'
  if (key === 'losses' || key === 'goalDiff') return 'text-red-700 dark:text-red-300'
  return ''
}
</script>

<style scoped>
.standings {
  container-type: inline-size;
}

table {
  @apply whitespace-nowrap text-xs font-medium;
}

thead th {
  @apply py-2 text-[10px] font-semibold;
}

thead th:not(:nth-child(2)), .stat, .place {
  padding-inline: 2px;
}

.place, .played, .wins, .draws, .losses {
  width: 6.5%;
}

thead .goalsFor, thead .goalsAgainst {
  width: 8%;
}

thead .goalDiff {
  width: 10%;
}

.points {
  @apply bg-cyan-50 text-cyan-800 dark:bg-cyan-400/10 dark:text-cyan-200;
  width: 10%;
  padding-inline: 3px;
}

thead .points span {
  display: none;
}

td.points {
  @apply text-sm;
}

.name {
  @apply h-11 max-w-0 pr-1;
}

.crest {
  @apply size-4;
}

.leader .place {
  @apply font-bold text-emerald-700 dark:text-emerald-300;
  box-shadow: inset 2px 0 currentColor;
}

@container (min-width: 19rem) {
  table {
    @apply text-[13px];
  }

  thead th {
    @apply text-[11px];
  }

  .crest {
    @apply size-5;
  }
}

@container (min-width: 23rem) {
  table {
    @apply text-sm;
  }

  thead th {
    @apply text-xs;
  }

  td.points {
    @apply text-base;
  }

  .name {
    @apply h-12;
  }

  .name > span {
    @apply gap-2;
  }

  .crest {
    @apply size-6;
  }
}

@container (min-width: 32rem) {
  thead .points span {
    display: inline;
  }

  .name {
    @apply h-14;
  }

  .crest {
    @apply size-7;
  }

  table {
    @apply text-base;
  }

  td.points {
    @apply text-lg;
  }

  thead th {
    @apply py-2.5;
  }
}
</style>
