<template>
  <div class="space-y-4">
    <MoleculesSectionPanel title="Турниры РФОИ" icon="trophy">
      <div class="space-y-4">
        <div class="space-y-2">
          <p>Регулярные турниры с участием команд. Турниры проходят с судьями.</p>
        </div>
        <div class="space-y-2 rounded-xl bg-slate-100 p-4 dark:bg-slate-800/80">
          <h3 class="font-bold text-slate-950 dark:text-white">Онлайн и итоги</h3>
          <p>Ход текущего турнира можно смотреть на главной. Результаты завершённых турниров доступны в архиве.</p>
          <div class="flex flex-wrap gap-2">
            <MoleculesTournamentRootLink viewer class="inline-flex min-h-11 items-center rounded-xl bg-emerald-700 px-4 text-sm font-semibold text-white hover:bg-emerald-600" />
            <NuxtLink to="/tournaments" class="inline-flex min-h-11 items-center rounded-xl border border-emerald-600 px-4 text-sm font-semibold text-emerald-700 hover:bg-emerald-50 dark:text-emerald-300 dark:hover:bg-emerald-950">Архив турниров</NuxtLink>
          </div>
        </div>
      </div>
    </MoleculesSectionPanel>
    <MoleculesSectionPanel title="Формат турнира" icon="pitch">
      <div class="space-y-4">
        <div class="space-y-2">
          <p>В стандартном турнире на четыре команды играют три круга, всего 18 матчей примерно за два часа. Если команд три, план на сайте рассчитан на 12 матчей. Формат 5×5 или 8×8 и площадка указываются в анонсе.</p>
          <p>За победу команда получает 3 очка, за ничью — 1, за поражение — 0. При равенстве очков учитываются результаты личных встреч, общая разница мячей и число забитых.</p>
        </div>
        <div class="space-y-2">
          <h3 class="font-bold text-slate-950 dark:text-white">Рекорды за один турнир</h3>
          <p>На главной сравниваем результаты всех завершённых турниров по голам, ассистам, сейвам и сумме «гол + пас». При одинаковом результате выше игрок с лучшим рейтингом на момент завершения своего турнира.</p>
          <p>Если рейтинг совпадает, сравниваем место команды, затем её очки, разницу мячей и число забитых голов. Дальше учитываем баллы за действия по формуле MVP, затем отдельно голы, ассисты и сейвы. При полном равенстве игроки делят рекорд.</p>
          <p>Командный рекорд определяем по числу побед за один турнир. При равенстве побеждает команда с лучшей разницей мячей.</p>
        </div>
      </div>
    </MoleculesSectionPanel>
    <MoleculesSectionPanel title="Условия участия" icon="handshake">
      <div class="space-y-4">
        <div class="space-y-2">
          <ol class="list-decimal space-y-2 pl-5">
            <li>Капитан пишет в <a href="https://vk.com/rmsfootball" target="_blank" rel="noopener noreferrer" class="font-semibold text-emerald-700 underline-offset-2 hover:underline dark:text-emerald-300">сообщество</a> или <a href="https://vk.me/join/D/st103iIqXvHn2Y2tU1H1mHa2tomwwydbw=" target="_blank" rel="noopener noreferrer" class="font-semibold text-emerald-700 underline-offset-2 hover:underline dark:text-emerald-300">чат</a> после анонса и указывает название команды.</li>
            <li>Для брони места команда оплачивает участие. Обычный взнос — <strong>5&nbsp;200 ₽ с команды</strong>. Капитан уточняет сумму и порядок оплаты у организатора.</li>
          </ol>
          <p>Если все места заняты, а команда не оплатила слот, её место может занять другая команда, которая уже внесла оплату.</p>
        </div>
        <div class="space-y-2">
          <h3 class="font-bold text-slate-950 dark:text-white">Запись игроков</h3>
          <ul class="list-disc space-y-1 pl-5">
            <li>Запись открывается, когда бот публикует список в чате ВКонтакте.</li>
            <li>Нажми «Играть за» с названием своей команды. В списке без команд используется кнопка «Играть».</li>
            <li>При старте первого матча бот закрывает запись. В списке остаётся кнопка «Оплата участия».</li>
          </ul>
        </div>
        <div class="space-y-2">
          <h3 class="font-bold text-slate-950 dark:text-white">Привилегии чемпиона</h3>
          <p>Чемпион может вне очереди забронировать место на следующий турнир, если капитан подтвердит участие до анонса. Иначе команда записывается после открытия общей записи.</p>
        </div>
      </div>
    </MoleculesSectionPanel>
    <MoleculesSectionPanel title="Дисциплинарные правила" icon="shield">
      <div class="space-y-4">
        <div class="space-y-2">
          <p>Судья отмечает карточки на сайте. Пропуски матчей и турниров контролируют организаторы.</p>
          <ul class="list-disc space-y-1 pl-5">
            <li><strong>Жёлтая карточка</strong> — после третьего предупреждения игрок пропускает следующий турнир, затем карточки сгорают.</li>
            <li><strong>Красная карточка</strong> — игрок покидает поле до конца текущего матча.</li>
          </ul>
        </div>
      </div>
    </MoleculesSectionPanel>
  </div>
</template>
