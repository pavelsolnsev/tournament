<template>
  <dl class="grid font-sans" :class="columns === 3 ? 'grid-cols-3' : 'grid-cols-4'">
    <div
      v-for="(item, index) in items"
      :key="item.key"
      class="relative flex min-w-0 flex-col items-center px-0.5 text-center"
      :class="[
        compact ? 'py-2' : 'py-4 min-[400px]:py-5',
        index >= columns && 'border-t border-slate-200 dark:border-white/10',
        (index + 1) % columns !== 0 && [
          'after:absolute after:right-0 after:w-px after:bg-slate-200 dark:after:bg-white/10',
          compact ? 'after:inset-y-2' : 'after:inset-y-5',
        ],
      ]"
    >
      <dt class="order-2 mt-1 w-full text-[11px] font-medium leading-tight text-slate-600 dark:text-slate-300 min-[400px]:text-xs">
        {{ item.label }}
      </dt>
      <dd class="order-1 flex w-full min-w-0 items-center" :class="compact ? 'justify-center gap-1' : 'flex-col'">
        <AtomsRankingStatIcon :icon="item.appearance.icon" :class="[item.appearance.iconColor, compact ? 'h-4 w-4 shrink-0' : 'h-5 w-5']" />
        <span
          class="max-w-full break-words leading-none tracking-tight tabular-nums"
          :class="[
            compact ? 'min-w-0 text-base font-semibold' : 'mt-2 text-2xl font-medium min-[400px]:text-3xl min-[400px]:leading-none',
            item.key === 'assists' && item.value != null ? item.appearance.iconColor : item.appearance.valueColor,
          ]"
        >{{ item.value ?? '—' }}</span>
      </dd>
    </div>
  </dl>
</template>

<script setup lang="ts">
import { rankingStatAppearance, type RankingStatKey } from '~/utils/rankingStats'

const props = withDefaults(defineProps<{
  stats: { key: RankingStatKey; label: string; value: number | null }[]
  columns?: 3 | 4
  compact?: boolean
}>(), { columns: 4, compact: false })
const items = computed(() => props.stats.map(stat => ({ ...stat, appearance: rankingStatAppearance(stat.key) })))
</script>
