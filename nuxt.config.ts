import { SITE_ORIGIN } from './app/utils/siteOrigin'

const socialPreviewUrl = `${SITE_ORIGIN}/seo-preview.png?v=2`
const socialPreviewAlt = 'РФОИ — футбол в Раменском. Турниры, рейтинги и онлайн-табло.'

export default defineNuxtConfig({
  // Локалка: дефолтный peer_id беседы ВК в админке; на проде — базовый runtimeConfig ниже.
  $development: {
    runtimeConfig: {
      public: {
        vkDefaultPeerId: '2000000001',
      },
    },
  },
  runtimeConfig: {
    playerPhotosDir: '',
    teamPhotosDir: '',
    public: {
      /** Peer чата ВК по умолчанию (форма «Список в ВК»). Переопределение: NUXT_PUBLIC_VK_DEFAULT_PEER_ID */
      vkDefaultPeerId: '2000000002',
    },
  },
  // Дата совместимости Nitro — убирает предупреждение и фиксирует поведение деплоя.
  compatibilityDate: '2026-04-18',
  srcDir: 'app',
  // @nuxt/eslint первым — генерирует .nuxt/eslint.config.mjs (автоимпорты Nuxt/Vue для ESLint).
  modules: ['@nuxt/eslint', '@nuxtjs/tailwindcss'],
  css: ['~/assets/css/tailwind.css'],
  // Фиксируем порт 3000 — чтобы он не прыгал на 3001 если что-то занимает порт.
  devServer: {
    port: 3000,
  },
  app: {
    head: {
      // Язык документа для поисковиков и скринридеров (контент интерфейса на русском).
      htmlAttrs: { lang: 'ru' },
      // Короткий заголовок по умолчанию; главная страница задаёт полный через useSeoMeta.
      title: 'РФОИ — Раменское Футбол | Открытые Игры',
      // Базовый класс на body убран — тема управляется через класс на <html>.
      bodyAttrs: {},
      // Подключаем фавиконки и PWA-иконки глобально для всех страниц сайта.
      link: [
        { rel: 'icon', type: 'image/x-icon', sizes: '16x16 32x32 48x48', href: '/favicon.ico?v=2' },
        { rel: 'icon', type: 'image/svg+xml', sizes: 'any', href: '/favicon.svg?v=2' },
        { rel: 'apple-touch-icon', sizes: '180x180', href: '/apple-touch-icon.png' },
        { rel: 'manifest', href: '/site.webmanifest' },

        // Splash-экраны для iOS — каждый файл соответствует точному разрешению экрана устройства.
        // iOS выбирает нужный сам по media-запросу и показывает его ДО загрузки WebView.
        { rel: 'apple-touch-startup-image', href: '/splash/iphone-se.png',         media: '(device-width:320px) and (device-height:568px) and (-webkit-device-pixel-ratio:2)' },
        { rel: 'apple-touch-startup-image', href: '/splash/iphone-8.png',          media: '(device-width:375px) and (device-height:667px) and (-webkit-device-pixel-ratio:2)' },
        { rel: 'apple-touch-startup-image', href: '/splash/iphone-8plus.png',      media: '(device-width:414px) and (device-height:736px) and (-webkit-device-pixel-ratio:3)' },
        { rel: 'apple-touch-startup-image', href: '/splash/iphone-x.png',          media: '(device-width:375px) and (device-height:812px) and (-webkit-device-pixel-ratio:3)' },
        { rel: 'apple-touch-startup-image', href: '/splash/iphone-xr.png',         media: '(device-width:414px) and (device-height:896px) and (-webkit-device-pixel-ratio:2)' },
        { rel: 'apple-touch-startup-image', href: '/splash/iphone-xs-max.png',     media: '(device-width:414px) and (device-height:896px) and (-webkit-device-pixel-ratio:3)' },
        { rel: 'apple-touch-startup-image', href: '/splash/iphone-12-mini.png',    media: '(device-width:375px) and (device-height:812px) and (-webkit-device-pixel-ratio:3) and (device-width:360px)' },
        { rel: 'apple-touch-startup-image', href: '/splash/iphone-12.png',         media: '(device-width:390px) and (device-height:844px) and (-webkit-device-pixel-ratio:3)' },
        { rel: 'apple-touch-startup-image', href: '/splash/iphone-12-pro-max.png', media: '(device-width:428px) and (device-height:926px) and (-webkit-device-pixel-ratio:3)' },
        { rel: 'apple-touch-startup-image', href: '/splash/iphone-14-pro.png',     media: '(device-width:393px) and (device-height:852px) and (-webkit-device-pixel-ratio:3)' },
        { rel: 'apple-touch-startup-image', href: '/splash/iphone-14-pro-max.png', media: '(device-width:430px) and (device-height:932px) and (-webkit-device-pixel-ratio:3)' },
        { rel: 'apple-touch-startup-image', href: '/splash/iphone-15.png',         media: '(device-width:393px) and (device-height:852px) and (-webkit-device-pixel-ratio:3)' },
        { rel: 'apple-touch-startup-image', href: '/splash/iphone-15-plus.png',    media: '(device-width:430px) and (device-height:932px) and (-webkit-device-pixel-ratio:3)' },
      ],
      // Добавляем мета для iOS, чтобы ярлык на домашнем экране использовал иконку и веб-режим.
      meta: [
        // SEO: описание и ключевые слова для поисковиков.
        { name: 'description', content: 'Онлайн-турниры РФОИ в Раменском — live результаты матчей, таблица standings, архив прошлых турниров. Следи за ходом игры в реальном времени. Раменское, Московская область.' },
        { name: 'keywords', content: 'футбол Раменское, турнир по футболу Раменское, РФОИ, любительский футбол Раменское, футбольный турнир Московская область, Раменское Футбол Открытые Игры' },
        { name: 'robots', content: 'index, follow' },
        { name: 'author', content: 'РФОИ — Раменское Футбол Открытые Игры' },
        // OG-теги для социальных сетей и мессенджеров.
        { property: 'og:title', content: 'РФОИ — Раменское Футбол | Открытые Игры' },
        { property: 'og:description', content: 'Онлайн-турниры РФОИ — live результаты матчей, таблица standings и архив турниров любительского футбола в Раменском.' },
        { property: 'og:url', content: `${SITE_ORIGIN}/` },
        { property: 'og:type', content: 'website' },
        { property: 'og:locale', content: 'ru_RU' },
        { property: 'og:site_name', content: 'РФОИ — Раменское Футбол Открытые Игры' },
        // Большая картинка нужна, чтобы превью ссылки в соцсетях выглядело чётко и одинаково.
        { property: 'og:image', content: socialPreviewUrl },
        { property: 'og:image:secure_url', content: socialPreviewUrl },
        { property: 'og:image:type', content: 'image/png' },
        { property: 'og:image:width', content: '1200' },
        { property: 'og:image:height', content: '630' },
        { property: 'og:image:alt', content: socialPreviewAlt },
        { name: 'twitter:card', content: 'summary_large_image' },
        { name: 'twitter:image', content: socialPreviewUrl },
        { name: 'twitter:image:alt', content: socialPreviewAlt },
        // Задаём поддержку обеих цветовых схем — браузер выберет нужный theme-color.
        { name: 'theme-color', content: '#09152b', media: '(prefers-color-scheme: dark)' },
        { name: 'theme-color', content: '#f8fafc', media: '(prefers-color-scheme: light)' },
        { name: 'color-scheme', content: 'dark light' },
        // viewport-fit=cover — safe-area. minimum/maximum-scale + user-scalable=no — зум жестами и двойным тапом (в т.ч. Safari iOS).
        { name: 'viewport', content: 'width=device-width, initial-scale=1, minimum-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover' },
        { name: 'apple-mobile-web-app-capable', content: 'yes' },
        { name: 'mobile-web-app-capable', content: 'yes' },
        { name: 'apple-mobile-web-app-status-bar-style', content: 'black-translucent' },
        { name: 'apple-mobile-web-app-title', content: 'Football Admin' },
        { name: 'format-detection', content: 'telephone=no' },
      ],
      // Принудительно задаём фон сразу, ещё до загрузки Tailwind CSS (убирает "вспышку").
      // CSS переменные задают цвета для обеих тем — браузер применяет правильный сразу.
      style: [
        // position:fixed на body — единственный способ заблокировать rubber-band на iOS и Chrome.
        // Скролл живёт только в #scroll-root внутри app.vue.
        // По умолчанию светлый фон — скрипт выше добавит 'dark' если нужно.
        { innerHTML: `*{box-sizing:border-box;touch-action:manipulation}#scroll-root{touch-action:pan-y}html,body{margin:0;padding:0;width:100%;height:100%;overflow:hidden;-webkit-text-size-adjust:100%;text-size-adjust:100%;}body{position:fixed;touch-action:none}html{background:#f8fafc;color:#0f172a;touch-action:manipulation}html.dark{background:#101e36;color:#f5f8fd;}` },
      ],
      // Скрипт запускается ДО рендера: читает localStorage или системные настройки
      // и сразу ставит класс 'dark' на <html>, чтобы не было мигания при загрузке.
      // По умолчанию (если нет сохранения) — тёмная тема, как было раньше.
      script: [
        // Schema.org: спортивная организация для поисковиков.
        {
          type: 'application/ld+json',
          innerHTML: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'SportsOrganization',
            name: 'РФОИ — Раменское Футбол Открытые Игры',
            alternateName: 'РФОИ',
            description: 'Онлайн-турниры РФОИ — live результаты матчей, таблица standings и архив турниров любительского футбола в Раменском.',
            url: SITE_ORIGIN,
            sport: 'Футбол',
            address: {
              '@type': 'PostalAddress',
              addressLocality: 'Раменское',
              addressRegion: 'Московская область',
              addressCountry: 'RU',
            },
            sameAs: [
              'https://vk.com/rmsfootball',
              'https://t.me/RmsFootball',
              'https://football.pavelsolntsev.ru',
            ],
          }),
        },
        {
          // Полифилы для старого Safari (iOS 12–15.3): код Nuxt вызывает globalThis, Array.prototype.at,
          // Object.hasOwn и findLast. Без них скрипт падает при старте — кнопки и списки не нажимаются.
          // Простые заменители ставим до загрузки остальных скриптов; в новых браузерах они ничего не меняют.
          // Там же проверка gap у flex: если не работает — класс no-flexgap на <html> (запасные отступы в tailwind.css).
          innerHTML: `if(typeof globalThis==='undefined'){window.globalThis=window;}(function(){try{var d=document.createElement('div');d.style.display='flex';d.style.flexDirection='column';d.style.rowGap='1px';d.appendChild(document.createElement('div'));d.appendChild(document.createElement('div'));document.documentElement.appendChild(d);var ok=d.scrollHeight===1;d.parentNode.removeChild(d);if(!ok){document.documentElement.className+=' no-flexgap';}}catch(e){}})();(function(){function def(o,k,v){if(!o[k]){Object.defineProperty(o,k,{value:v,writable:true,configurable:true});}}function at(i){var n=this.length;i=Math.trunc(i)||0;if(i<0){i+=n;}return i<0||i>=n?undefined:this[i];}def(Array.prototype,'at',at);def(String.prototype,'at',at);def(Object,'hasOwn',function(o,k){return Object.prototype.hasOwnProperty.call(o,k);});def(Array.prototype,'findLast',function(f,t){for(var i=this.length-1;i>=0;i--){if(f.call(t,this[i],i,this)){return this[i];}}return undefined;});def(Array.prototype,'findLastIndex',function(f,t){for(var i=this.length-1;i>=0;i--){if(f.call(t,this[i],i,this)){return i;}}return -1;});def(Object,'fromEntries',function(it){var o={};Array.from(it).forEach(function(e){o[e[0]]=e[1];});return o;});def(String.prototype,'replaceAll',function(a,b){return typeof a==='string'?this.split(a).join(b):this.replace(a,b);});})();`,
          type: 'text/javascript',
        },
        {
          innerHTML: `(function(){try{var s=localStorage.getItem('theme');var prefersDark=window.matchMedia('(prefers-color-scheme: dark)').matches;if(s==='dark'||(s===null&&prefersDark)||s===null){document.documentElement.classList.add('dark');}else{document.documentElement.classList.remove('dark');}}catch(e){document.documentElement.classList.add('dark');}})();`,
          type: 'text/javascript',
        },
        {
          // Ранний авто-ремонт чанков: если после деплоя прилетел старый import URL, делаем один reload до старта Vue.
          // Так пользователь не зависает на прелоудере при mismatch манифеста и файлов в /_nuxt.
          innerHTML: `(function(){try{var key='football-chunk-reload-once-v1';function isChunkMsg(msg){var m=String(msg||'').toLowerCase();return m.indexOf('failed to fetch dynamically imported module')!==-1||m.indexOf('chunkloaderror')!==-1||m.indexOf('error loading dynamically imported module')!==-1||m.indexOf('importing a module script failed')!==-1||m.indexOf('failed to fetch module script')!==-1;}function tryReload(msg){if(!isChunkMsg(msg))return;try{if(sessionStorage.getItem(key)==='1')return;sessionStorage.setItem(key,'1');}catch(_e){return;}window.location.reload();}window.addEventListener('error',function(e){var t=e&&e.target;if(t&&t!==window&&t.tagName&&(t.tagName==='SCRIPT'||t.tagName==='LINK')){tryReload('chunkloaderror');return;}tryReload(e&&e.message);},true);window.addEventListener('unhandledrejection',function(e){var r=e&&e.reason;var msg=r&&r.message?r.message:r;tryReload(msg);});}catch(_e){}})();`,
          type: 'text/javascript',
        },
      ],
    },
  },
  devtools: {
    // Отключаем Nuxt DevTools, чтобы убрать предупреждения про non-props attrs из оверлеев.
    enabled: false,
  },
  vite: {
    optimizeDeps: {
      // Подхватываем vue-query при старте Vite — меньше лишних перезагрузок страницы в dev.
      include: ['@tanstack/vue-query'],
    },
    build: {
      // Старые iPad (Safari 12–13) не понимают ?. и ?? — без понижения синтаксиса скрипты
      // не запускаются и на зрительском экране не нажимаются селекты. es2019 переписывает их в старый вид.
      target: 'es2019',
      // CSS тоже под старый Safari (вплоть до 10 на iPad 4): без inset и с цветами вида rgba(1,2,3,.5).
      cssTarget: 'safari10',
    },
  },
  typescript: {
    strict: true,
    typeCheck: false,
  },
  routeRules: {
    // Главная страница — SSR, чтобы сервер мог читать cookie admin_session при каждом запросе.
    '/': { ssr: true },
  },
  nitro: {
    preset: 'node-server',
    prerender: {
      // В проекте сейчас только главная страница index.vue.
      // Не пререндерим отсутствующие маршруты, чтобы build не падал с 404.
      routes: [],
    },
  },
})

