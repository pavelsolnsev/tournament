<template>
  <div class="space-y-4">
    <MoleculesSectionPanel title="Как определяется MVP" icon="star">
      <div class="space-y-4">
        <div class="space-y-2">
          <p>При сохранении итогов MVP турнира выбирают среди всех участников, MVP команды — среди игроков этой команды. Очки и разница мячей влияют только на выбор MVP турнира.</p>
        </div>
        <div class="space-y-2">
          <h3 class="font-bold text-slate-950 dark:text-white">Награды и рейтинг</h3>
          <p>В колонке MVP таблицы игроков учитываются только звания MVP турнира. Если MVP турнира также лучший в своей команде, ему начисляется одна награда за MVP турнира. Размеры бонусов указаны на вкладке <NuxtLink :to="{ path: '/info', query: { tab: 'rating' } }" class="font-semibold text-emerald-700 underline-offset-2 hover:underline dark:text-emerald-300">«Рейтинг»</NuxtLink>.</p>
        </div>
        <div class="space-y-2 rounded-xl bg-emerald-100 p-4 text-emerald-950 dark:bg-emerald-400/10 dark:text-emerald-200">
          <h3 class="font-bold">1. Результативные действия</h3>
          <p>Гол и ассист дают по 1 баллу, сейв даёт {{ saveWeight }} балла. Баллы складываются.</p>
        </div>
        <ol class="list-decimal space-y-2 pl-5" start="2">
          <li><strong>Голы.</strong> При равной сумме баллов выше тот, кто забил больше.</li>
          <li><strong>Ассисты.</strong> Если голов поровну, сравнивают передачи.</li>
          <li><strong>Сейвы.</strong> Если и передач поровну, сравнивают сейвы.</li>
          <li><strong>Очки команды.</strong> 3 за победу и 1 за ничью. Только для MVP турнира.</li>
          <li><strong>Разница мячей команды.</strong> Забитые минус пропущенные. Только для MVP турнира.</li>
          <li><strong>Большее изменение рейтинга</strong> за матчи турнира до начисления бонусов.</li>
          <li><strong>Меньше жёлтых карточек.</strong></li>
          <li><strong>Больше личных побед</strong> в матчах турнира, где учтено участие игрока.</li>
          <li><strong>Более высокий рейтинг на старте турнира.</strong></li>
          <li><strong>Меньший числовой ID</strong>, если совпало всё остальное.</li>
        </ol>
        <p>В карточке MVP турнира в подробных итогах пропускается критерий личных побед. В карточках MVP команд при равной сумме баллов сравниваются голы, изменение рейтинга за матчи и ID игрока. При равенстве показателей победитель в карточке может отличаться от игрока, которому начислен бонус.</p>
      </div>
    </MoleculesSectionPanel>
    <MoleculesSectionPanel id="monthly-mvp-help-title" title="Как определяется MVP месяца" icon="calendar">
      <div class="space-y-4">
        <div class="space-y-2">
          <p>На главной показывается победитель за предыдущий календарный месяц по московскому времени. Учитываются архивные турниры по дате проведения. Для каждого игрока складываются голы, ассисты и сейвы за все турниры этого месяца.</p>
          <p class="font-semibold text-slate-950 dark:text-white">Баллы = голы + ассисты + сейвы × {{ saveWeight }}.</p>
          <p>Побеждает игрок с наибольшей суммой баллов. При равенстве по порядку сравнивают голы, ассисты и сейвы. Затем преимущество получает игрок с меньшим числом турниров, в которых учтена его статистика. Следующий критерий — более высокий рейтинг по итогам последнего турнира месяца, для которого известен рейтинг игрока. При полном равенстве побеждает игрок с меньшим числовым ID.</p>
          <p>Если за месяц не было результативных действий, победитель не определяется.</p>
        </div>
      </div>
    </MoleculesSectionPanel>
  </div>
</template>

<script setup lang="ts">
import { MVP_SAVE_WEIGHT } from '~/composables/tournament-standings/mvp'

const saveWeight = new Intl.NumberFormat('ru-RU').format(MVP_SAVE_WEIGHT)
</script>
