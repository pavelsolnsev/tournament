<template>
  <div class="space-y-4">
    <div class="space-y-2">
      <h2 class="text-xl font-bold leading-tight text-slate-950 dark:text-white sm:text-2xl">Система рейтинга</h2>
      <p>Рейтинг показывает вклад игрока в игры. Максимум — 200, ниже нуля значение не опускается. Итог округляется до одного знака после запятой.</p>
    </div>
    <div class="space-y-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 dark:border-emerald-800 dark:bg-emerald-950">
      <h3 class="font-bold text-emerald-950 dark:text-emerald-100">Коэффициент mod</h3>
      <p>Почти все плюсы умножаются на mod. Чем выше базовый рейтинг, тем меньше коэффициент. Минимум 0,2, максимум 1.</p>
      <p class="font-semibold">mod = max(0,2; 1 − базовый рейтинг / 250)</p>
    </div>
    <div class="space-y-2">
      <h3 class="font-bold text-slate-950 dark:text-white">За что начисляются очки</h3>
      <p>Значения ниже умножаются на mod.</p>
      <ul class="list-disc space-y-1 pl-5">
        <li>Гол +0,3, ассист +0,3, сейв +0,2.</li>
        <li>Победа +1,8, ничья +0,5.</li>
        <li>Сухая победа (забили 3+ и соперник 0) дополнительно +0,5, итого победа +2,5 × mod.</li>
        <li>Дубль +0,3, хет-трик +0,4, покер (4+) +0,7.</li>
        <li>Двойной пас +0,3, плеймейкер (3) +0,4, маэстро (4+) +0,7.</li>
        <li>Стена (2 сейва) +0,2, защитник (3) +0,3, супер-вратарь (4+) +0,5.</li>
        <li>«Сухарь» (есть сейвы и соперник не забил) +0,2.</li>
      </ul>
      <p>Бонусы внутри одной категории не суммируются: берётся старший — 4+ важнее 3, 3 важнее 2.</p>
    </div>
    <div class="space-y-2">
      <h3 class="font-bold text-slate-950 dark:text-white">Награды без mod</h3>
      <ul class="list-disc space-y-1 pl-5">
        <li>MVP турнира: +1,0 к рейтингу.</li>
        <li>MVP команды: +0,5 к рейтингу.</li>
      </ul>
    </div>
    <div class="space-y-2">
      <h3 class="font-bold text-slate-950 dark:text-white">За что снимаются очки</h3>
      <p>Штрафы не умножаются на mod.</p>
      <ul class="list-disc space-y-1 pl-5">
        <li>Поражение −1,3. Сухое поражение (соперник забил 3+ и ваша команда 0) −1,8.</li>
        <li>Смягчение одно, максимальное: 2+ гола при поражении уменьшают штраф на 0,5. Иначе 2+ действий (голы + ассисты + сейвы) уменьшают штраф на 0,4.</li>
        <li>Жёлтая карточка −0,3.</li>
      </ul>
    </div>
  </div>
</template>
