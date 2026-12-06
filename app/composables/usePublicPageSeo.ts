import { SITE_ORIGIN } from '~/utils/siteOrigin'

import type { MaybeRefOrGetter } from 'vue'

export function usePublicPageSeo(title: MaybeRefOrGetter<string>, description: MaybeRefOrGetter<string>, path: MaybeRefOrGetter<string>) {
  const url = computed(() => `${SITE_ORIGIN}${toValue(path)}`)
  useSeoMeta({ title, description, ogTitle: title, ogDescription: description, ogUrl: url })
  useHead({ link: [{ rel: 'canonical', href: url }] })
}
