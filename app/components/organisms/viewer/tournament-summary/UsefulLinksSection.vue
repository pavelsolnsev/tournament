<template>
  <MoleculesSectionPanel id="summary-links" title="Полезные ссылки" icon="pitch" class="print:hidden">
    <nav class="flex flex-wrap gap-2" aria-label="Полезные ссылки">
      <NuxtLink
        v-for="item in usefulLinks"
        :key="item.href"
        :to="item.href"
        :target="item.external ? '_blank' : undefined"
        class="section-tab border border-slate-200 bg-white px-3 dark:border-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700"
      >
        {{ item.label }}
        <span aria-hidden="true">{{ item.external ? '↗' : '→' }}</span>
      </NuxtLink>
      <MoleculesTournamentRootLink viewer class="section-tab bg-emerald-700 px-3 text-white hover:bg-emerald-800 dark:bg-emerald-400/15 dark:text-emerald-300">
        Главная
      </MoleculesTournamentRootLink>
    </nav>
  </MoleculesSectionPanel>
</template>

<script setup lang="ts">
const usefulLinks = [
  { href: '/players', label: 'Игроки' },
  { href: '/teams', label: 'Команды' },
  { href: '/info', label: 'Информация' },
  { href: 'https://vk.com/rmsfootball', label: 'Группа ВКонтакте', external: true },
]
</script>
