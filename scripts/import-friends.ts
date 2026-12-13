// Explicit one-time/re-import helper. Review changes before publishing.
import type { Friend } from '../shared/types'

const response = await fetch('https://blog.kengwang.com.cn/links', { signal: AbortSignal.timeout(20000) })
if (!response.ok) throw new Error('Friend source HTTP ' + response.status)
const html = await response.text()
const clean = (s: string) => s.replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/&#039;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').trim()
const friends: Friend[] = []
let group = '朋友'
const chunks = html.matchAll(/<h2>(.*?)<\/h2>|<a\b[^>]*class=['"]links-url['"][^>]*>[\s\S]*?<\/a>/g)
for (const match of chunks) {
  if (match[1]) { group = clean(match[1]); continue }
  const block = match[0]
  const url = block.match(/href=['"]([^'"]+)['"]/)?.[1]
  const name = block.match(/class=['"]links-name[^'"]*['"]>([\s\S]*?)<\/div>/)?.[1]
  const description = block.match(/class=['"]links-describe[^'"]*['"]>([\s\S]*?)<\/div>/)?.[1] || ''
  const avatar = block.match(/<img[^>]*src=['"]([^'"]+)['"]/)?.[1] || ''
  if (url && name && /^https?:\/\//.test(url)) friends.push({ name: clean(name), url, description: clean(description), avatar, group })
}
if (!friends.length) throw new Error('No friends found. Source markup may have changed; existing content was preserved.')
await Bun.write('content/friends.json', JSON.stringify(friends, null, 2) + '\n')
console.log('Imported ' + friends.length + ' public friends; original groups preserved.')
