import { resolve, relative, isAbsolute } from 'node:path'
import { stat } from 'node:fs/promises'
import { sha256 } from './lib/keys'
import type { PublicKeyRecord } from '../shared/types'
import { profileCard } from '../shared/card'

const root = resolve('.output/public')
const base = '/' + (process.env.NUXT_APP_BASE_URL || '/').replace(/^\/+|\/+$/g, '')
const prefix = base === '/' ? '' : base
const index = await Bun.file(resolve(root,'site.json')).json()
for (const file of ['me.json','projects.json','me.txt','data/contributions.json','data/milestones.json']) {
  if (!Object.values(index.data).includes(prefix+'/'+file)) throw new Error('Missing site manifest entry: '+file)
  const asset = Bun.file(resolve(root,file))
  if (file.endsWith('.json')) await asset.json()
  else if (await asset.text() !== profileCard(prefix)) throw new Error('Invalid profile card')
}
let links = 0
for (const route of ['', 'projects/', 'keys/', 'friends/']) {
  const file = Bun.file(resolve(root, route, 'index.html'))
  const html = await file.text()
  if (!route && !['class="voxel-scene', 'id="activity"', 'id="work-heading"', 'id="key-heading"', 'id="friends-heading"'].every(mark => html.includes(mark))) throw new Error('Missing homepage section')
  if (!/<h1\b/.test(html)) throw new Error('Missing rendered content: ' + route)
  for (const match of html.matchAll(/(?:href|src)="([^"#]+)"/g)) {
    const path = match[1]!.split(/[?#]/)[0]!
    if (!path.startsWith('/') || path.startsWith('//')) continue
    if (prefix && !path.startsWith(prefix + '/')) throw new Error('Unprefixed URL: ' + path)
    const target = resolve(root, '.' + decodeURIComponent(path.slice(prefix.length)))
    const rel = relative(root, target)
    if (rel.startsWith('..') || isAbsolute(rel)) throw new Error('Escaping URL: ' + path)
    const info = await stat(target).catch(() => null)
    if (!info || (info.isDirectory() && !await Bun.file(resolve(target, 'index.html')).exists())) throw new Error('Broken local URL: ' + path)
    links++
  }
}
const manifest = await Bun.file(resolve(root, 'keys/index.json')).json() as { keys: PublicKeyRecord[] }
for (const key of manifest.keys) {
  const body = await Bun.file(resolve(root, key.path)).text()
  if (body.includes('PRIVATE KEY') || body.includes('SECRET KEY') || sha256(body) !== key.sha256) throw new Error('Invalid published key: ' + key.id)
}
if (!await Bun.file(resolve(root, '404.html')).exists()) throw new Error('404.html is required for static hosting')
console.log('Verified ' + links + ' local URLs, ' + manifest.keys.length + ' key hashes, prerendered pages and 404 for ' + (prefix || '/'))
