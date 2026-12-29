import './build-keys'
import { mkdir } from 'node:fs/promises'
import { site } from '../content/site'
import { projects, contributions } from '../content/projects'
import friends from '../content/friends.json'
import github from '../content/github.json'
import calendar from '../content/contributions.json'
import { milestones } from '../content/milestones'
import { profileCard } from '../shared/card'

const origin = new URL(process.env.NUXT_PUBLIC_SITE_URL || 'https://id.kengwang.com.cn').origin
const base = '/' + (process.env.NUXT_APP_BASE_URL || '/').replace(/^\/+|\/+$/g, '')
const prefix = base === '/' ? '' : base
const path = (value: string) => prefix + '/' + value.replace(/^\/+/, '')
const pages = ['', 'projects/', 'keys/', 'friends/']
await mkdir('public/data', { recursive: true })
await Bun.write('public/me.txt', profileCard(prefix))
await Bun.write('public/me.json', JSON.stringify({...site,url: origin + path('')}) + '\n')
await Bun.write('public/projects.json', JSON.stringify({projects,contributions}) + '\n')
await Bun.write('public/data/contributions.json', JSON.stringify(calendar) + '\n')
await Bun.write('public/data/milestones.json', JSON.stringify(milestones) + '\n')
await Bun.write('public/data/github.json', JSON.stringify(github) + '\n')
await Bun.write('public/data/friends.json', JSON.stringify(friends) + '\n')
await Bun.write('public/site.json', JSON.stringify({
  schemaVersion: 1,
  person: site,
  pages: pages.map(page => ({ path: path(page), url: origin + path(page) })),
  projects, contributions,
  data: { keys: path('keys/index.json'), github: path('data/github.json'), friends: path('data/friends.json'),
    profile: path('me.json'), card: path('me.txt'), projects: path('projects.json'), calendar: path('data/contributions.json'),
    milestones: path('data/milestones.json') },
}, null, 2) + '\n')
await Bun.write('public/sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + pages.map(page => '<url><loc>' + origin + path(page) + '</loc></url>').join('') + '</urlset>\n')
await Bun.write('public/robots.txt', 'User-agent: *\nAllow: /\nSitemap: ' + origin + path('sitemap.xml') + '\n')
await Bun.write('public/_headers', [
  '/*', '  Referrer-Policy: strict-origin-when-cross-origin', '  X-Content-Type-Options: nosniff',
  path('_nuxt/*'), '  Cache-Control: public, max-age=31536000, immutable',
  path('keys/*'), '  Cache-Control: no-cache', '  Access-Control-Allow-Origin: *',
  ...['', 'projects/', 'friends/', '*.html', 'data/*', 'site.json', 'me.txt','me.json','projects.json','sitemap.xml', 'llms.txt'].flatMap(route => [path(route) + (route.endsWith('/') ? '*' : ''), '  Cache-Control: no-cache']),
].join('\n') + '\n')
await Bun.write('public/llms.txt', '# Kengwang\n\nC# / .NET developer. This is a static personal website.\n\n- Profile: '+origin+path('me.json')+'\n- Projects: '+origin+path('projects.json')+'\n- Contributions (year to daily counts, starting January 1): '+origin+path('data/contributions.json')+'\n- Site manifest: ' + origin + path('site.json') + '\n- Public-key directory: ' + origin + path('keys/index.json') + '\n- GitHub public activity snapshot: ' + origin + path('data/github.json') + '\n- Friends: ' + origin + path('data/friends.json') + '\n\nContent sources are in content/. Never place secret keys, tokens, or private material in public/. Public key files are generated and validated by bun run content:build. Use bun run check, bun test, and bun run generate to verify changes. A parsed key does not establish personal identity.\n')
console.log('Built site manifest, public data and sitemap for ' + origin + prefix)
