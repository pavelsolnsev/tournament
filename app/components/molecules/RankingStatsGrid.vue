<template>
  <dl class="grid font-sans" :class="columns === 3 ? 'grid-cols-3' : 'grid-cols-4'">
    <div
      v-for="(item, index) in items"
      :key="item.key"
      class="relative flex min-w-0 flex-col items-center px-0.5 py-4 text-center min-[400px]:py-5"
      :class="{
        'border-t border-slate-200 dark:border-white/10': index >= columns,
        'after:absolute after:inset-y-5 after:right-0 after:w-px after:bg-slate-200 dark:after:bg-white/10': (index + 1) % columns !== 0,
      }"
    >
      <dt class="order-2 mt-1 w-full text-[11px] font-medium leading-tight text-slate-600 dark:text-slate-300 min-[400px]:text-xs">
        {{ item.label }}
      </dt>
      <dd class="order-1 flex w-full min-w-0 flex-col items-center">
        <AtomsRankingStatIcon :icon="item.appearance.icon" class="h-5 w-5" :class="item.appearance.iconColor" />
        <span
          class="mt-2 max-w-full break-words text-2xl font-medium leading-none tracking-tight tabular-nums min-[400px]:text-3xl min-[400px]:leading-none"
          :class="item.key === 'assists' && item.value != null ? item.appearance.iconColor : item.appearance.valueColor"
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
}>(), { columns: 4 })
const items = computed(() => props.stats.map(stat => ({ ...stat, appearance: rankingStatAppearance(stat.key) })))
</script>
