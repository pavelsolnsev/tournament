<template>
  <div class="space-y-4">
    <div class="space-y-2">
      <h2 class="text-xl font-bold leading-tight text-slate-950 dark:text-white sm:text-2xl">Как определяется MVP</h2>
      <p>Выбираются MVP турнира среди всех участников и MVP каждой команды. Очки и разница мячей команды учитываются только для MVP турнира. У MVP команды сравниваются только игроки одной команды.</p>
    </div>
    <div class="space-y-2">
      <h3 class="font-bold text-slate-950 dark:text-white">Бонусы</h3>
      <ul class="list-disc space-y-1 pl-5">
        <li>MVP турнира — +1 к рейтингу.</li>
        <li>MVP команды — +0,5, если игрок уже не MVP турнира.</li>
      </ul>
      <p>В колонке MVP в таблице игроков копится только число званий MVP турнира. Звание MVP команды даёт только прибавку к рейтингу.</p>
    </div>
    <div class="space-y-2 rounded-xl bg-emerald-700 p-4 text-white">
      <h3 class="font-bold">1. Результативные действия</h3>
      <p>Гол и ассист дают по 1 баллу, сейв даёт {{ saveWeight }} балла. Баллы складываются.</p>
    </div>
    <ol class="list-decimal space-y-2 pl-5" start="2">
      <li><strong>Голы.</strong> При равной сумме меток выше тот, кто забил больше.</li>
      <li><strong>Ассисты.</strong> Если голов поровну, сравнивают передачи.</li>
      <li><strong>Сейвы.</strong> Если и передач поровну, сравнивают сейвы.</li>
      <li><strong>Очки команды.</strong> 3 за победу и 1 за ничью. Только для MVP турнира.</li>
      <li><strong>Разница мячей команды.</strong> Забитые минус пропущенные. Только для MVP турнира.</li>
      <li><strong>Прирост рейтинга за турнир</strong> до бонусов MVP.</li>
      <li><strong>Меньше жёлтых карточек.</strong></li>
      <li><strong>Личные победы</strong> — матчи турнира, которые выиграла команда, пока игрок в ней был.</li>
      <li><strong>Рейтинг на старте турнира.</strong></li>
      <li><strong>Меньший числовой id</strong>, если совпало всё остальное.</li>
    </ol>
    <section class="space-y-2 border-t border-slate-200 pt-4 dark:border-slate-700" aria-labelledby="monthly-mvp-help-title">
      <h2 id="monthly-mvp-help-title" class="text-xl font-bold leading-tight text-slate-950 dark:text-white sm:text-2xl">Как определяется MVP месяца</h2>
      <p>На главной показывается победитель за предыдущий календарный месяц по московскому времени. Учитываются архивные турниры по дате проведения. Для каждого игрока складываются голы, ассисты и сейвы за все турниры этого месяца.</p>
      <p class="font-semibold text-slate-950 dark:text-white">Баллы = голы + ассисты + сейвы × {{ saveWeight }}.</p>
      <p>Побеждает игрок с наибольшей суммой баллов. При равенстве по порядку сравнивают голы, ассисты и сейвы. Затем преимущество получает игрок с меньшим числом турниров, а после этого учитывается более высокий рейтинг по итогам последнего турнира с сохранённым рейтингом за этот месяц. При полном равенстве побеждает игрок с меньшим числовым ID.</p>
      <p>Если за месяц не было результативных действий, победитель не определяется.</p>
    </section>
  </div>
</template>

<script setup lang="ts">
import { MVP_SAVE_WEIGHT } from '~/composables/tournament-standings/mvp'

const saveWeight = new Intl.NumberFormat('ru-RU').format(MVP_SAVE_WEIGHT)
</script>
