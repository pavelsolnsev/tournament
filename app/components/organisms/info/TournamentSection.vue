<template>
  <div class="space-y-4">
    <div class="space-y-2">
      <h2 class="text-xl font-bold leading-tight text-slate-950 dark:text-white sm:text-2xl">Турниры РФОИ</h2>
      <p>Регулярные турниры с участием команд. Турниры проходят с судьями.</p>
    </div>
    <div class="space-y-2 rounded-xl bg-slate-100 p-4 dark:bg-slate-800/80">
      <h3 class="font-bold text-slate-950 dark:text-white">Онлайн и итоги</h3>
      <p>Ход турнира, итоги и архив — на этом сайте.</p>
      <NuxtLink to="/" class="inline-flex min-h-11 items-center rounded-xl bg-emerald-700 px-4 text-sm font-semibold text-white hover:bg-emerald-600">Открыть главную</NuxtLink>
    </div>
    <div class="space-y-2">
      <h3 class="font-bold text-slate-950 dark:text-white">Формат турнира</h3>
      <ul class="list-disc space-y-1 pl-5">
        <li>Турнир из 4 команд, игры в 3 круга, длительность 2 часа, с судьями.</li>
      </ul>
    </div>
    <div class="space-y-2">
      <h3 class="font-bold text-slate-950 dark:text-white">Условия участия</h3>
      <ol class="list-decimal space-y-2 pl-5">
        <li>Капитан пишет в <a href="https://vk.com/rmsfootball" target="_blank" rel="noopener noreferrer" class="font-semibold text-emerald-700 underline-offset-2 hover:underline dark:text-emerald-300">сообщество</a> или <a href="https://vk.me/join/D/st103iIqXvHn2Y2tU1H1mHa2tomwwydbw=" target="_blank" rel="noopener noreferrer" class="font-semibold text-emerald-700 underline-offset-2 hover:underline dark:text-emerald-300">чат</a> после анонса и указывает название команды.</li>
        <li>Чтобы забронировать слот, нужно внести взнос — <strong>5200 ₽ с команды</strong>.</li>
      </ol>
      <p>Если все места заняты, а команда не оплатила слот, её место может занять другая команда, которая уже внесла оплату.</p>
    </div>
    <div class="space-y-2">
      <h3 class="font-bold text-slate-950 dark:text-white">Запись игроков</h3>
      <ul class="list-disc space-y-1 pl-5">
        <li>В четверг перед турниром через бота открывается запись.</li>
        <li>Участникам команд нужно записаться кнопкой «Играть».</li>
        <li>Если игрока ещё нет в сообществе, сначала нужно подписаться и при необходимости вступить в чат.</li>
      </ul>
    </div>
    <div class="space-y-2">
      <h3 class="font-bold text-slate-950 dark:text-white">Привилегии чемпиона</h3>
      <p>Чемпион может вне очереди забронировать место на следующий турнир. Капитан должен подтвердить участие до анонса. Без подтверждения команда записывается после 12:00, как и остальные.</p>
    </div>
    <div class="space-y-2">
      <h3 class="font-bold text-slate-950 dark:text-white">Карточки</h3>
      <ul class="list-disc space-y-1 pl-5">
        <li><strong>Жёлтая:</strong> после 3 жёлтых игрок пропускает следующий турнир, затем карточки сгорают.</li>
        <li><strong>Красная:</strong> игрок садится до конца текущего матча, затем может выйти на поле.</li>
      </ul>
    </div>
  </div>
</template>
