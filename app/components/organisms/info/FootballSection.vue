<template>
  <div class="space-y-4">
    <div class="space-y-2">
      <h2 class="text-xl font-bold leading-tight text-slate-950 dark:text-white sm:text-2xl">Любой желающий может сыграть</h2>
      <p>Организуем матчи в Раменском — записывайся и играй.</p>
    </div>

    <div class="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/70">
      <h3 class="font-bold text-slate-950 dark:text-white">ВКонтакте: подписка и чат</h3>
      <p>Подпишись на сообщество и вступи в чат — там анонсы игр и турниров, запись и общение участников.</p>
      <div class="grid gap-3 sm:grid-cols-2">
        <a href="https://vk.com/rmsfootball" target="_blank" rel="noopener noreferrer" class="inline-flex min-h-11 items-center justify-center rounded-xl bg-emerald-700 px-3 text-sm font-semibold text-white hover:bg-emerald-600">Подписаться — РФОИ</a>
        <a href="https://vk.me/join/D/st103iIqXvHn2Y2tU1H1mHa2tomwwydbw=" target="_blank" rel="noopener noreferrer" class="inline-flex min-h-11 items-center justify-center rounded-xl border-2 border-emerald-600 px-3 text-sm font-semibold text-emerald-700 hover:bg-emerald-50 dark:text-emerald-300 dark:hover:bg-emerald-950">Вступить в чат</a>
      </div>
    </div>

    <div class="space-y-2">
      <h3 class="font-bold text-slate-950 dark:text-white">Как записаться на игру</h3>
      <ul class="list-disc space-y-1 pl-5">
        <li>Напиши «+» или нажми «⚽️ Играть».</li>
        <li>Перед игрой в 12:00 создаётся матч со списком игроков.</li>
      </ul>
      <p>Попал в очередь? Бот уведомит, если место освободится. Передумал — напиши «−».</p>
    </div>

    <div class="space-y-2">
      <h3 class="font-bold text-slate-950 dark:text-white">Где проходит игра</h3>
      <div class="rounded-xl bg-slate-100 p-3 dark:bg-slate-800/80">
        <p><strong>Поле «Профилакторий»</strong> — для всех желающих. ул. Махова, д. 18, Раменское. Зимой закрыт.</p>
        <a href="https://yandex.ru/maps/?text=Раменское, ул. Махова, д. 18" target="_blank" rel="noopener noreferrer" class="mt-2 inline-flex text-sm font-semibold text-emerald-700 underline-offset-2 hover:underline dark:text-emerald-300">Открыть в Яндекс.Картах</a>
      </div>
      <div class="rounded-xl bg-slate-100 p-3 dark:bg-slate-800/80">
        <p><strong>«Красное Знамя»</strong> — турнир. ул. Воровского, 4Б, Раменское. Зимой зал, летом поле.</p>
        <a href="https://yandex.ru/maps/?text=Раменское, ул. Воровского, 4Б" target="_blank" rel="noopener noreferrer" class="mt-2 inline-flex text-sm font-semibold text-emerald-700 underline-offset-2 hover:underline dark:text-emerald-300">Открыть в Яндекс.Картах</a>
      </div>
    </div>

    <div class="space-y-2">
      <h3 class="font-bold text-slate-950 dark:text-white">Дата и время</h3>
      <ul class="list-disc space-y-1 pl-5">
        <li><strong>Профилакторий:</strong> каждый понедельник в 20:30, 1,5 часа. Зимой недоступно.</li>
        <li><strong>Красное Знамя:</strong> каждую пятницу в 20:00, 2 часа. Зимой зал, летом поле.</li>
      </ul>
    </div>

    <div class="space-y-2">
      <h3 class="font-bold text-slate-950 dark:text-white">Формат</h3>
      <ul class="list-disc space-y-1 pl-5">
        <li>Профилакторий: 5×5.</li>
        <li>Красное Знамя: летом поле 8×8, зимой зал 5×5.</li>
        <li>От 2 до 4 команд. Матч — 6 минут или 3 забитых мяча. Играем каждый с каждым, несколько кругов.</li>
      </ul>
    </div>

    <div class="space-y-2">
      <h3 class="font-bold text-slate-950 dark:text-white">Стоимость и оплата</h3>
      <p><strong>500 рублей.</strong> В стоимость входят аренда поля, вода, манишки, мячи, съёмка и трансляция, аптечка и музыка.</p>
      <p>Перевод на Сбербанк: <button type="button" class="font-semibold text-emerald-700 underline-offset-2 hover:underline dark:text-emerald-300" @click="copyPhone">{{ phoneCopied ? 'Скопировано' : '+7 (916) 698-61-85' }}</button></p>
      <a href="https://messenger.online.sberbank.ru/sl/JWnaTcQf0aviSEAxy" target="_blank" rel="noopener noreferrer" class="inline-flex min-h-11 items-center rounded-xl bg-emerald-700 px-4 text-sm font-semibold text-white hover:bg-emerald-600">Оплатить участие — Сбер</a>
      <p>Можно оплатить наличными на месте перед игрой.</p>
    </div>

    <div class="space-y-2">
      <h3 class="font-bold text-slate-950 dark:text-white">Рейтинг</h3>
      <p>После каждой игры формируется личный рейтинг. Плюсы за гол, пас, сейв, победу и ничью умножаются на коэффициент mod. Штрафы за поражение и жёлтую карточку идут без mod. Чем выше рейтинг, тем меньше прибавка. Подробности — на вкладке «Рейтинг».</p>
    </div>

    <div class="space-y-2">
      <h3 class="font-bold text-slate-950 dark:text-white">Где смотреть</h3>
      <ul class="list-disc space-y-1 pl-5">
        <li><NuxtLink to="/players" class="font-semibold text-emerald-700 underline-offset-2 hover:underline dark:text-emerald-300">Таблица игроков</NuxtLink> и <NuxtLink to="/tournaments" class="font-semibold text-emerald-700 underline-offset-2 hover:underline dark:text-emerald-300">список турниров</NuxtLink>.</li>
        <li><a href="https://vk.com/rmsfootball" target="_blank" rel="noopener noreferrer" class="font-semibold text-emerald-700 underline-offset-2 hover:underline dark:text-emerald-300">Сообщество РФОИ</a> и <a href="https://t.me/RmsFootball" target="_blank" rel="noopener noreferrer" class="font-semibold text-emerald-700 underline-offset-2 hover:underline dark:text-emerald-300">канал в Telegram</a>.</li>
      </ul>
    </div>
  </div>
</template>

<script setup lang="ts">
const phoneCopied = ref(false)

async function copyPhone() {
  try {
    await navigator.clipboard.writeText('+79166986185')
    phoneCopied.value = true
  } catch {
    phoneCopied.value = false
  }
}
</script>
