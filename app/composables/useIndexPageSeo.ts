import { SITE_ORIGIN } from '~/utils/siteOrigin'

/** Мета главной: SEO + canonical; общая картинка превью задана в nuxt.config. */
export function useIndexPageSeo() {
  const canonicalHref = `${SITE_ORIGIN}/`

  useSeoMeta({
    title: 'РФОИ',
    description:
      'Веб-приложение для футбольных турниров: распределение игроков по командам, матчи и турнирная таблица. Режим администратора и просмотр для зрителей.',
    ogSiteName: 'РФОИ',
    ogTitle: 'РФОИ — турниры, команды и таблица',
    ogDescription:
      'Составы команд, матчи и турнирная таблица в одном месте — для организатора и зрителей.',
    ogType: 'website',
    ogUrl: canonicalHref,
    ogLocale: 'ru_RU',
    twitterCard: 'summary_large_image',
    twitterTitle: 'РФОИ — турниры, команды и таблица',
    twitterDescription:
      'Составы команд, матчи и турнирная таблица — для организатора и зрителей.',
    robots: 'index, follow',
  })

  useHead({
    link: [{ rel: 'canonical', href: canonicalHref }],
  })

  return { canonicalHref }
}
