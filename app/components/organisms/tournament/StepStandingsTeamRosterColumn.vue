<!-- Компонент StepStandingsTeamRosterColumn: колонка игроков команды — выбор и добавление событий. -->
<template>
  <div class="flex flex-col gap-1.5 p-2 sm:p-3">

    <!-- Заголовок колонки: маркер + название команды -->
    <div class="mb-1 flex min-w-0 items-center gap-1.5 px-0.5">
      <span v-if="teamName" aria-hidden="true" class="shrink-0 text-base leading-none">
        <AtomsTeamMarkerOrLogo :team-name="teamName" :marker="teamMarker(teamName)" size="sm" />
      </span>
      <span class="min-w-0 truncate text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
        {{ teamDisplayNameByMarker(teamName, teamMarker(teamName)) }}
      </span>
    </div>

    <!-- Список игроков -->
    <ul class="min-h-0 space-y-1.5" role="list">
      <li
        v-for="(p, idx) in players"
        :key="p.id"
        class="relative min-w-0 overflow-visible rounded-xl border transition-colors duration-150"
        :class="isActivePlayer(side, p.id)
          ? ['z-20', activeShadowClass]
          : 'z-0 border-transparent'"
      >
        <!-- Строка игрока: одна строка — имя слева, бейджи справа -->
        <!-- Кнопка строки: фон только slate + hover, без цвета команды — так спокойнее для глаз. -->
        <button
          type="button"
          class="h-12 flex w-full min-w-0 items-center gap-2 px-3 text-left
                 transition-colors active:opacity-80
                 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/40"
          :class="[
            playerRowBg(isActivePlayer(side, p.id)),
            !isActivePlayer(side, p.id) && 'md:hover:bg-slate-200/90 dark:md:hover:bg-slate-700/55',
          ]"
          @click="handlePlayerRowClick(side, p.id)"
        >
          <AtomsPlayerAvatar
            class="shrink-0"
            :photo="p.photo"
            :fallback-name="labelParts(p).name"
            size="md"
          />
          <!-- Имя сжимается; суффикс рейтинга — только если showPlayerRating (в управлении матчем выкл.). -->
          <span class="flex min-w-0 flex-1 items-center gap-2 overflow-hidden">
            <span class="min-w-0 flex-1 truncate text-sm font-medium leading-tight text-slate-800 dark:text-slate-100">
              {{ labelParts(p).name }}
            </span>
            <AtomsPlayerRatingBadge
              v-if="rosterColumnProps.showPlayerRating"
              :rating="labelParts(p).rating"
            />
          </span>

          <!-- Бейджи событий — только показ счётчика, без кнопки «−» на карточке -->
          <!-- Убираем «−» отсюда, чтобы исключить случайные нажатия вне dropdown -->
          <div class="flex shrink-0 items-center gap-1">
            <template v-for="stat in STAT_BADGES" :key="stat.key">
              <span
                v-if="playerStat(side, p.id)[stat.key] > 0"
                class="inline-flex items-center rounded-md px-1.5 py-0.5 text-[11px] font-semibold tabular-nums"
                :class="[stat.bgClass, stat.textClass]"
              >
                {{ stat.icon }}{{ playerStat(side, p.id)[stat.key] }}
              </span>
            </template>
          </div>

          <!-- Шеврон — показывает что строку можно раскрыть -->
          <svg
            class="h-4 w-4 shrink-0 transition-transform duration-200"
            :class="isActivePlayer(side, p.id) ? 'rotate-180 text-slate-600 dark:text-slate-300' : 'text-slate-600 dark:text-slate-600'"
            viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"
          >
            <path fill-rule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clip-rule="evenodd" />
          </svg>
        </button>

        <!-- Панель событий: для активного игрока — 4 карточки, каждая с «+» и «−» -->
        <!-- «+» добавляет событие и закрывает панель; «−» убирает одно событие, если оно есть -->
        <Transition
          enter-active-class="transition-all duration-150 ease-out"
          enter-from-class="opacity-0 -translate-y-1"
          enter-to-class="opacity-100 translate-y-0"
          leave-active-class="transition-all duration-100 ease-in"
          leave-from-class="opacity-100 translate-y-0"
          leave-to-class="opacity-0 -translate-y-1"
          @after-enter="scrollExpandedPanelIntoView"
        >
          <div
            v-if="isActivePlayer(side, p.id)"
            class="absolute left-0 right-0 z-30 rounded-xl border border-slate-200 bg-white px-2.5 py-2.5 shadow-lg shadow-slate-200/40 backdrop-blur-sm
                   dark:border-slate-700/60 dark:bg-slate-950/95 dark:shadow-xl dark:shadow-slate-950/40"
            :class="opensUp(idx, players.length) ? 'bottom-full mb-1.5' : 'top-full mt-1.5'"
          >
            <!-- 2 колонки × 2 строки — каждая карточка шире, кнопкам есть куда разместиться -->
            <div class="grid grid-cols-2 gap-2">
              <!-- Карточка события: иконка по центру, кнопки «−» и «+» по бокам в одну строку -->
              <div
                v-for="action in EVENT_ACTIONS"
                :key="action.value"
                class="flex items-center overflow-hidden rounded-xl border border-transparent"
                :class="action.colorClass"
              >
                <!-- Кнопка «−»: занимает фиксированную ширину, высота равна всей карточке -->
                <!-- disabled когда нечего убирать — прозрачная, не кликается -->
                <button
                  type="button"
                  class="flex h-14 w-12 shrink-0 items-center justify-center text-xl font-bold
                         transition-colors active:scale-95
                         focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/40
                         disabled:cursor-not-allowed disabled:text-slate-300 disabled:opacity-60 dark:disabled:opacity-20"
                  :class="action.removeBtnClass"
                  :disabled="playerStat(side, p.id)[action.value] === 0"
                  :title="'Отменить: ' + action.label"
                  @click.stop="removeAndClose(side, p.id, action.value)"
                >
                  −
                </button>

                <!-- Центр карточки: только иконка — информация без счётчика -->
                <div class="flex min-w-0 flex-1 items-center justify-center py-2">
                  <span class="text-2xl leading-none">{{ action.icon }}</span>
                </div>

                <!-- Кнопка «+»: добавить событие и закрыть панель -->
                <button
                  type="button"
                  class="flex h-14 w-12 shrink-0 items-center justify-center text-xl font-bold
                         transition-colors active:scale-95
                         focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/40"
                  :class="action.addBtnClass"
                  :title="'Добавить: ' + action.label"
                  @click.stop="fireAndClose(side, p.id, action.value)"
                >
                  +
                </button>
              </div>
            </div>
          </div>
        </Transition>

      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import type { Player } from '~/types/tournament'
import type { StatKey } from '~/composables/tournament-standings/types'
import { playerLabelRatingParts } from '~/composables/usePlayerDisplay'
import { scrollExpandedPanelIntoView } from '~/utils/scrollExpandedPanelIntoView'
import { teamDisplayNameByMarker } from '~/utils/teamDisplayName'

type Side = 'home' | 'away'
// Сторона матча: домашняя или гостевая.

type PlayerMatchStats = {
  goals: number
  assists: number
  saves: number
  yellows: number
  reds: number
}
// Счётчики событий игрока в текущем матче.

// Конфигурация карточек событий в дропдауне.
// colorClass — общий фон и рамка карточки.
// countClass — цвет счётчика текущих очков.
// addBtnClass — стиль кнопки «+» (добавить).
// removeBtnClass — стиль кнопки «−» (убрать), когда она активна.
const EVENT_ACTIONS = [
  {
    value: 'goals' as StatKey,
    icon: '⚽',
    label: 'Гол',
    colorClass: 'bg-emerald-50 border-emerald-200/90 dark:bg-emerald-500/10 dark:border-emerald-500/25',
    countClass: 'text-emerald-700 dark:text-emerald-300',
    addBtnClass: 'text-emerald-600 dark:text-emerald-300 md:hover:bg-emerald-100 dark:md:hover:bg-emerald-500/20',
    removeBtnClass: 'text-emerald-700 dark:text-emerald-400 md:hover:bg-emerald-100 dark:md:hover:bg-emerald-500/20 md:hover:text-emerald-800 dark:md:hover:text-emerald-300',
  },
  {
    value: 'assists' as StatKey,
    icon: '🎯',
    label: 'Ассист',
    colorClass: 'bg-sky-50 border-sky-200/90 dark:bg-sky-500/10 dark:border-sky-500/25',
    countClass: 'text-sky-700 dark:text-sky-300',
    addBtnClass: 'text-sky-600 dark:text-sky-300 md:hover:bg-sky-100 dark:md:hover:bg-sky-500/20',
    removeBtnClass: 'text-sky-700 dark:text-sky-400 md:hover:bg-sky-100 dark:md:hover:bg-sky-500/20 md:hover:text-sky-800 dark:md:hover:text-sky-300',
  },
  {
    value: 'saves' as StatKey,
    icon: '🧤',
    label: 'Сейв',
    colorClass: 'bg-violet-50 border-violet-200/90 dark:bg-violet-500/10 dark:border-violet-500/25',
    countClass: 'text-violet-700 dark:text-violet-300',
    addBtnClass: 'text-violet-600 dark:text-violet-300 md:hover:bg-violet-100 dark:md:hover:bg-violet-500/20',
    removeBtnClass: 'text-violet-700 dark:text-violet-400 md:hover:bg-violet-100 dark:md:hover:bg-violet-500/20 md:hover:text-violet-800 dark:md:hover:text-violet-300',
  },
  {
    value: 'yellows' as StatKey,
    icon: '🟨',
    label: 'Жёлтая',
    colorClass: 'bg-amber-50 border-amber-200/90 dark:bg-yellow-500/10 dark:border-yellow-500/25',
    countClass: 'text-amber-800 dark:text-yellow-300',
    addBtnClass: 'text-amber-700 dark:text-yellow-300 md:hover:bg-amber-100 dark:md:hover:bg-yellow-500/20',
    removeBtnClass: 'text-amber-800 dark:text-yellow-400 md:hover:bg-amber-100 dark:md:hover:bg-yellow-500/20 md:hover:text-amber-900 dark:md:hover:text-yellow-300',
  },
  {
    value: 'reds' as StatKey,
    icon: '🟥',
    label: 'Красная',
    colorClass: 'bg-red-50 border-red-200/90 dark:bg-red-500/10 dark:border-red-500/25',
    countClass: 'text-red-700 dark:text-red-300',
    addBtnClass: 'text-red-600 dark:text-red-300 md:hover:bg-red-100 dark:md:hover:bg-red-500/20',
    removeBtnClass: 'text-red-700 dark:text-red-400 md:hover:bg-red-100 dark:md:hover:bg-red-500/20 md:hover:text-red-800 dark:md:hover:text-red-300',
  },
] as const

// Конфигурация бейджей на карточке игрока — только фон и цвет текста (без кнопки «−»).
const STAT_BADGES = [
  { key: 'goals' as StatKey,   icon: '⚽', bgClass: 'bg-emerald-500/15', textClass: 'text-emerald-900 dark:text-emerald-300' },
  { key: 'assists' as StatKey, icon: '🎯', bgClass: 'bg-sky-500/15',     textClass: 'text-sky-900 dark:text-sky-300' },
  { key: 'saves' as StatKey,   icon: '🧤', bgClass: 'bg-violet-500/15',  textClass: 'text-violet-900 dark:text-violet-300' },
  { key: 'yellows' as StatKey, icon: '🟨', bgClass: 'bg-amber-500/15',  textClass: 'text-amber-950 dark:text-yellow-300' },
  { key: 'reds' as StatKey,    icon: '🟥', bgClass: 'bg-red-500/15',    textClass: 'text-red-900 dark:text-red-300' },
] as const

function labelParts(p: Player) {
  return playerLabelRatingParts(p)
}

const rosterColumnProps = withDefaults(
  defineProps<{
    side: Side
    teamName: string
    players: Player[]
    activeShadowClass: string
    teamMarker: (teamName: string) => string
    displayPlayerLabel: (player: Player) => string
    /** false — в «Управлении матчем» не показываем эмодзи уровня и число рейтинга в строке. */
    showPlayerRating?: boolean
    isActivePlayer: (side: Side, playerId: number) => boolean
    selectPlayerForMark: (side: Side, playerId: number) => void
    playerStat: (side: Side, playerId: number) => PlayerMatchStats
    addPlayerEvent: (side: Side, playerId: number, key: StatKey) => void
    removePlayerEvent: (side: Side, playerId: number, key: StatKey) => void
  }>(),
  { showPlayerRating: true },
)

// Фон строки игрока — только slate, без цвета команды: так список спокойнее и единообразнее.
function playerRowBg(isActive: boolean): string {
  // Активная строка чуть темнее, чтобы было видно кого выбрали для событий.
  return isActive ? 'bg-slate-200 dark:bg-slate-800/60' : 'bg-slate-100 dark:bg-slate-800/40'
}

// Клик по строке игрока — выбирает или снимает выбор (toggle).
function handlePlayerRowClick(side: Side, playerId: number) {
  rosterColumnProps.selectPlayerForMark(side, playerId)
}

// Добавляет событие и сразу закрывает панель — меньше лишних действий на телефоне.
function fireAndClose(side: Side, playerId: number, key: StatKey) {
  rosterColumnProps.addPlayerEvent(side, playerId, key)
  rosterColumnProps.selectPlayerForMark(side, playerId)
}

// Убирает событие и сразу закрывает панель — то же поведение что у «+».
function removeAndClose(side: Side, playerId: number, key: StatKey) {
  rosterColumnProps.removePlayerEvent(side, playerId, key)
  rosterColumnProps.selectPlayerForMark(side, playerId)
}

// Для последних строк открываем панель вверх, чтобы она не обрезалась снизу.
function opensUp(index: number, total: number): boolean {
  return index === total - 1
}
</script>
