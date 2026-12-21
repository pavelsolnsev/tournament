<template>
  <div class="space-y-4">
    <MoleculesSectionPanel title="Открытые игры РФОИ" icon="ball">
      <div class="space-y-4">
        <div class="space-y-2">
          <p>На поле «Профилакторий» может сыграть любой желающий. На «Красном Знамени» проходят рейтинговые игры и турниры. Площадку и время ближайшей встречи организатор указывает в анонсе.</p>
        </div>
        <div class="space-y-3 rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-800/70 sm:p-4">
          <h3 class="font-bold text-slate-950 dark:text-white">Сообщество и чат ВКонтакте</h3>
          <p>Подпишись на сообщество и вступи в чат — там анонсы игр и турниров, запись и общение участников.</p>
          <div class="grid gap-3 sm:grid-cols-2">
            <a href="https://vk.com/rmsfootball" target="_blank" rel="noopener noreferrer" class="inline-flex min-h-11 items-center justify-center rounded-xl bg-emerald-700 px-3 text-sm font-semibold text-white hover:bg-emerald-600">Подписаться — РФОИ</a>
            <a href="https://vk.me/join/D/st103iIqXvHn2Y2tU1H1mHa2tomwwydbw=" target="_blank" rel="noopener noreferrer" class="inline-flex min-h-11 items-center justify-center rounded-xl border border-emerald-600 px-3 text-sm font-semibold text-emerald-700 hover:bg-emerald-50 dark:text-emerald-300 dark:hover:bg-emerald-950">Вступить в чат</a>
          </div>
          <p>Есть вопрос перед первой игрой? <a :href="VK_ORGANIZER_URL" target="_blank" rel="noopener noreferrer" class="font-semibold text-emerald-700 underline dark:text-emerald-300">Напиши организатору в ВКонтакте</a>.</p>
        </div>
        <div class="space-y-2">
          <h3 class="font-bold text-slate-950 dark:text-white">Как записаться на игру</h3>
          <p>Когда бот опубликует список записи, нажми «Играть» или напиши «+» в чат. Чтобы выйти из списка, нажми «Выйти» или отправь «-».</p>
          <p>Если попадёшь в очередь, бот отправит сообщение при переводе в основной состав.</p>
        </div>
      </div>
    </MoleculesSectionPanel>
    <MoleculesSectionPanel title="Где проходит игра" icon="pitch">
      <div class="space-y-4">
        <div class="space-y-2">
          <div class="rounded-xl bg-slate-100 p-3 dark:bg-slate-800/80">
            <p><strong>Поле «Профилакторий»</strong> — для всех желающих. Ул. Махова, 18, Раменское. Зимой площадка закрыта.</p>
            <a href="https://yandex.ru/maps/-/CHfBZ-mH" target="_blank" rel="noopener noreferrer" class="mt-2 inline-flex text-sm font-semibold text-emerald-700 underline-offset-2 hover:underline dark:text-emerald-300">Открыть в Яндекс Картах</a>
          </div>
          <div class="rounded-xl bg-slate-100 p-3 dark:bg-slate-800/80">
            <p><strong>«Красное Знамя»</strong> — рейтинговые игры и турниры. Ул. Воровского, 4А, Раменское. Зимой играем в зале, летом на поле.</p>
            <a href="https://yandex.ru/maps/-/CLuPMJ3L" target="_blank" rel="noopener noreferrer" class="mt-2 inline-flex text-sm font-semibold text-emerald-700 underline-offset-2 hover:underline dark:text-emerald-300">Открыть в Яндекс Картах</a>
          </div>
        </div>
        <div class="space-y-2">
          <h3 class="font-bold text-slate-950 dark:text-white">Расписание</h3>
          <p>Организатор указывает дату и время в анонсе. В шаблонах записи используются следующие дни и время по Москве.</p>
          <ul class="list-disc space-y-1 pl-5">
            <li><strong>Профилакторий</strong> — понедельник в 20:00, 1,5 часа.</li>
            <li><strong>Красное Знамя</strong> — пятница в 20:00, 2 часа.</li>
          </ul>
        </div>
        <div class="space-y-2">
          <h3 class="font-bold text-slate-950 dark:text-white">Формат</h3>
          <ul class="list-disc space-y-1 pl-5">
            <li>Открытые рейтинговые игры проходят в формате 5×5. Для турнира организатор указывает формат 5×5 или 8×8 в анонсе.</li>
            <li>На открытых играх обычно от двух до четырёх команд, которые встречаются друг с другом в несколько кругов. Матч заканчивается через 6 минут или после третьего гола одной команды.</li>
          </ul>
        </div>
      </div>
    </MoleculesSectionPanel>
    <MoleculesSectionPanel title="Стоимость и оплата" icon="calendar">
      <div class="space-y-4">
        <div class="space-y-2">
          <p>Обычно участие в открытой игре стоит <strong>500 ₽</strong>. Сумма указана в списке записи. В стоимость входят аренда поля, вода, манишки, мячи, съёмка и трансляция, аптечка и музыка.</p>
          <p>Перевод на Сбербанк по номеру <button type="button" class="font-semibold text-emerald-700 underline-offset-2 hover:underline dark:text-emerald-300" @click="copyPhone">{{ phoneCopied ? 'Скопировано' : '+7 (916) 698-61-85' }}</button>. В комментарии к переводу укажи ник из списка.</p>
          <a href="https://messenger.online.sberbank.ru/sl/JWnaTcQf0aviSEAxy" target="_blank" rel="noopener noreferrer" class="inline-flex min-h-11 items-center rounded-xl bg-emerald-700 px-4 text-sm font-semibold text-white hover:bg-emerald-600">Оплатить участие — Сбер</a>
          <p>Можно оплатить наличными на месте перед игрой.</p>
        </div>
      </div>
    </MoleculesSectionPanel>
    <MoleculesSectionPanel title="Рейтинг" icon="chart">
      <div class="space-y-4">
        <div class="space-y-2">
          <p>Изменения рейтинга считаются за каждый матч и попадают в таблицу игроков после сохранения итогов. Формула, бонусы и штрафы описаны на вкладке <NuxtLink :to="{ path: '/info', query: { tab: 'rating' } }" class="font-semibold text-emerald-700 underline-offset-2 hover:underline dark:text-emerald-300">«Рейтинг»</NuxtLink>.</p>
        </div>
        <div class="space-y-2">
          <h3 class="font-bold text-slate-950 dark:text-white">Где смотреть</h3>
          <ul class="list-disc space-y-1 pl-5">
            <li><NuxtLink to="/players" class="font-semibold text-emerald-700 underline-offset-2 hover:underline dark:text-emerald-300">Таблица игроков</NuxtLink>, <NuxtLink to="/teams" class="font-semibold text-emerald-700 underline-offset-2 hover:underline dark:text-emerald-300">таблица команд</NuxtLink> и <NuxtLink to="/tournaments" class="font-semibold text-emerald-700 underline-offset-2 hover:underline dark:text-emerald-300">архив турниров</NuxtLink>.</li>
            <li><a href="https://vk.com/rmsfootball" target="_blank" rel="noopener noreferrer" class="font-semibold text-emerald-700 underline-offset-2 hover:underline dark:text-emerald-300">Сообщество РФОИ</a> и <a href="https://t.me/RmsFootball" target="_blank" rel="noopener noreferrer" class="font-semibold text-emerald-700 underline-offset-2 hover:underline dark:text-emerald-300">канал в Telegram</a>.</li>
          </ul>
        </div>
      </div>
    </MoleculesSectionPanel>
  </div>
</template>

<script setup lang="ts">
import { VK_ORGANIZER_URL } from '~/utils/footballCommunity'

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
