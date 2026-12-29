import tailwindcss from '@tailwindcss/vite'

const baseURL = process.env.NUXT_APP_BASE_URL || '/'

export default defineNuxtConfig({
  compatibilityDate: '2026-11-20',
  devtools: { enabled: false },
  ssr: true,
  buildDir: '.nuxt',
  experimental: { viewTransition: true },
  modules: ['motion-v/nuxt'],
  css: ['~/assets/css/main.css'],
  app: {
    baseURL,
    viewTransition: true,
    head: {
      htmlAttrs: { lang: 'zh-CN' },
      title: 'Kengwang | 个人主页',
      meta: [{ name: 'theme-color', content: '#f5f4f0' }],
      link: [
        { rel: 'icon', type: 'image/png', href: `${baseURL}images/favicon.png` },
        { rel: 'alternate', type: 'application/json', href: `${baseURL}site.json`, title: 'Site manifest' },
      ],
      script: [{ innerHTML: "try{var t=localStorage.getItem('kw-theme');if(t==='dark'||t==='light')document.documentElement.dataset.theme=t}catch(e){}", tagPosition: 'head', key: 'theme-init' }],
    },
  },
  runtimeConfig: { public: { siteUrl: process.env.NUXT_PUBLIC_SITE_URL || 'https://id.kengwang.com.cn' } },
  vite: { plugins: [tailwindcss()], optimizeDeps: { include: ['@phosphor-icons/vue'] } },
  nitro: {
    prerender: { crawlLinks: false, routes: ['/', '/projects/', '/keys/', '/friends/'], failOnError: true },
    compressPublicAssets: true,
  },
  typescript: { strict: true },
})
