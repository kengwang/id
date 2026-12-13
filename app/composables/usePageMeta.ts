export function usePageMeta(title: string, description: string) {
  const route = useRoute()
  const config = useRuntimeConfig()
  const origin = config.public.siteUrl.replace(/\/$/, '')
  const base = config.app.baseURL.replace(/\/$/, '')
  const url = origin + base + (route.path.endsWith('/') ? route.path : route.path + '/')
  useSeoMeta({
    title: title + ' | Kengwang',
    description, ogTitle: title + ' | Kengwang', ogDescription: description,
    ogType: 'website', ogUrl: url,
    ogImage: origin + base + '/images/avatar.png', twitterCard: 'summary',
  })
  useHead({ link: [{ rel: 'canonical', href: url }] })
}
