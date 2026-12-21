<template>
  <div class="space-y-4">
    <MoleculesSectionPanel title="Система рейтинга" icon="chart">
      <div class="space-y-4">
        <div class="space-y-2">
          <p>Изменение личного рейтинга рассчитывается после каждого матча и округляется до одного знака после запятой. В таблице игроков рейтинг обновляется после сохранения итогов турнира. Значение остаётся в пределах от 0 до 200.</p>
        </div>
        <div class="space-y-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 dark:border-emerald-800 dark:bg-emerald-950">
          <h3 class="font-bold text-emerald-950 dark:text-emerald-100">Коэффициент mod</h3>
          <p>Все прибавки за матч умножаются на mod. Для расчёта берётся рейтинг игрока на старте турнира. Чем он выше, тем меньше коэффициент.</p>
          <p class="font-semibold">mod = 1 − базовый рейтинг / 250, минимум 0,2.</p>
        </div>
      </div>
    </MoleculesSectionPanel>
    <MoleculesSectionPanel title="За что начисляются очки" icon="ball">
      <div class="space-y-4">
        <div class="space-y-2">
          <p>Значения ниже умножаются на mod.</p>
          <ul class="list-disc space-y-1 pl-5">
            <li>Гол +0,3, ассист +0,3, сейв +0,2.</li>
            <li>Победа +1,8, ничья +0,5.</li>
            <li>Сухая победа со счётом 3:0 или крупнее даёт дополнительно +0,5.</li>
            <li>За каждый мяч разницы сверх первого при победе добавляется +0,1. Максимальная прибавка за разницу — +0,5.</li>
            <li>Дубль +0,3, хет-трик +0,4, покер (4+) +0,7.</li>
            <li>Двойной пас +0,3, плеймейкер (3) +0,4, маэстро (4+) +0,7.</li>
            <li>Стена (2 сейва) +0,2, защитник (3) +0,3, супер-вратарь (4+) +0,5.</li>
            <li>Если соперник не забил, все учтённые игроки команды получают +0,2, в том числе при счёте 0:0.</li>
          </ul>
          <p>За голы, ассисты и сейвы берётся по одному бонусу за самый высокий достигнутый порог в каждой категории.</p>
        </div>
      </div>
    </MoleculesSectionPanel>
    <MoleculesSectionPanel title="Бонусы по итогам турнира" icon="star">
      <div class="space-y-4">
        <div class="space-y-2">
          <p>Игроки, записанные в состав команд турнира, получают +{{ formatBonus(ATTENDANCE_BONUS) }} за участие. Награды перечислены по убыванию приоритета.</p>
          <ul class="list-disc space-y-1 pl-5">
            <li>MVP турнира — +{{ formatBonus(TOURNAMENT_MVP_BONUS) }}.</li>
            <li>MVP команды — +{{ formatBonus(TEAM_MVP_BONUS) }}.</li>
            <li>Лучший бомбардир, ассистент или вратарь — +{{ formatBonus(TOP_PLAYER_BONUS) }}.</li>
          </ul>
          <p>Игрок получает прибавку за одну награду с наивысшим приоритетом. Коэффициент mod к этим бонусам не применяется.</p>
        </div>
      </div>
    </MoleculesSectionPanel>
    <MoleculesSectionPanel title="За что снимаются очки" icon="loss">
      <div class="space-y-4">
        <div class="space-y-2">
          <p>Штрафы не умножаются на mod.</p>
          <ul class="list-disc space-y-1 pl-5">
            <li>Поражение −1,3. Сухое поражение (соперник забил 3+ и ваша команда 0) −1,8.</li>
            <li>При поражении два и более гола игрока уменьшают штраф на 0,5. При меньшем числе голов штраф уменьшается на 0,4, если в сумме набралось хотя бы два действия из числа голов, ассистов и сейвов.</li>
            <li>За каждую жёлтую карточку снимается 1, за каждую красную — 2.</li>
          </ul>
        </div>
      </div>
    </MoleculesSectionPanel>
  </div>
</template>

<script setup lang="ts">
import { ATTENDANCE_BONUS, TEAM_MVP_BONUS, TOP_PLAYER_BONUS, TOURNAMENT_MVP_BONUS } from '~/composables/tournament-standings/tournamentRatingBonus'

const formatBonus = new Intl.NumberFormat('ru-RU').format
</script>
