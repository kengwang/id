import { mkdir } from 'node:fs/promises'
const assets = [
  ['avatar.png', 'https://github.com/kengwang.png?size=600'],
  ['hyplayer.png', 'https://raw.githubusercontent.com/HyPlayer/HyPlayer/master/Assets/HomePage.png'],
  ['biliduang.png', 'https://s1.ax1x.com/2020/05/31/t1AdW6.png'],
] as const
await mkdir('content/assets', { recursive: true })
await mkdir('public/images', { recursive: true })
for (const [name, url] of assets) {
  const r = await fetch(url, { signal: AbortSignal.timeout(30000) })
  if (!r.ok || !r.headers.get('content-type')?.startsWith('image/')) throw new Error('Could not retrieve image ' + url)
  await Bun.write((name === 'avatar.png' ? 'public/images/' : 'content/assets/') + name, await r.arrayBuffer())
  console.log('Saved real asset ' + name)
}
