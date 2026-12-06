import { SITE_ORIGIN } from '~/utils/siteOrigin'
import { HOME_DESCRIPTION, HOME_TITLE } from '~/utils/footballCommunity'

/** Мета главной: SEO + canonical; общая картинка превью задана в nuxt.config. */
export function useIndexPageSeo() {
  const canonicalHref = `${SITE_ORIGIN}/`

  useSeoMeta({
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    ogSiteName: 'РФОИ',
    ogTitle: HOME_TITLE,
    ogDescription: HOME_DESCRIPTION,
    ogType: 'website',
    ogUrl: canonicalHref,
    ogLocale: 'ru_RU',
    twitterCard: 'summary_large_image',
    twitterTitle: HOME_TITLE,
    twitterDescription: HOME_DESCRIPTION,
    robots: 'index, follow',
  })

  useHead({
    link: [{ rel: 'canonical', href: canonicalHref }],
  })

  return { canonicalHref }
}
