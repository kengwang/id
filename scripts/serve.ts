import { resolve, relative, isAbsolute, extname } from 'node:path'
import { cardResponse, cardVary, wantsCard } from '../shared/card'
const root = resolve('.output/public')
const base = '/' + (process.env.NUXT_APP_BASE_URL || '/').replace(/^\/+|\/+$/g, '')
const prefix = base === '/' ? '' : base
const contentTypes: Record<string, string> = {
  '.html': 'text/html; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.asc': 'text/plain; charset=utf-8', '.pub': 'text/plain; charset=utf-8',
  '.pem': 'text/plain; charset=utf-8', '.txt': 'text/plain; charset=utf-8',
  '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2', '.xml': 'application/xml; charset=utf-8',
}
const server = Bun.serve({
  hostname: '127.0.0.1', port: Number(process.env.PORT || 3000),
  async fetch(request) {
    const url = new URL(request.url)
    let path: string
    try { path = decodeURIComponent(url.pathname) } catch { return new Response('Bad request', { status: 400 }) }
    if (prefix && path !== prefix && !path.startsWith(prefix + '/')) return new Response('Not found', { status: 404 })
    path = path.slice(prefix.length) || '/'
    if (path==='/' && ['GET','HEAD'].includes(request.method) && wantsCard(request.headers)) return cardResponse(request,prefix)
    let target = resolve(root, '.' + path)
    const rel = relative(root, target)
    if (rel.startsWith('..') || isAbsolute(rel)) return new Response('Not found', { status: 404 })
    let file = Bun.file(target)
    if (!extname(path)) {
      target = resolve(target, 'index.html'); file = Bun.file(target)
      if (await file.exists() && !path.endsWith('/')) return Response.redirect(url.origin + prefix + path + '/', 308)
    }
    if (!await file.exists()) return new Response(Bun.file(resolve(root, '404.html')), { status: 404, headers: { 'content-type': 'text/html; charset=utf-8' } })
    const headers = new Headers({
      'content-type': contentTypes[extname(target)] || 'application/octet-stream',
      'x-content-type-options': 'nosniff',
      'cache-control': path.startsWith('/_nuxt/') ? 'public, max-age=31536000, immutable' : 'no-cache',
      vary: path==='/' ? 'Accept-Encoding, '+cardVary : 'Accept-Encoding',
    })
    const accepted = new Map((request.headers.get('accept-encoding') || '').split(',').map(item => {
      const [name, ...options] = item.trim().split(';')
      const quality = options.find(option => option.trim().startsWith('q='))?.trim().slice(2)
      return [name, quality === undefined ? 1 : Number(quality)] as const
    }))
    const candidates = ['br', 'gzip'].filter(encoding => (accepted.get(encoding) ?? accepted.get('*') ?? 0) > 0)
      .sort((a, b) => (accepted.get(b) ?? accepted.get('*') ?? 0) - (accepted.get(a) ?? accepted.get('*') ?? 0))
    for (const encoding of candidates) {
      const compressed = Bun.file(target + (encoding === 'br' ? '.br' : '.gz'))
      if (await compressed.exists()) { file = compressed; headers.set('content-encoding', encoding); break }
    }
    const etag = 'W/"' + file.size + '-' + file.lastModified + '-' + (headers.get('content-encoding') || 'identity') + '"'
    headers.set('etag', etag)
    if (request.headers.get('if-none-match')?.split(',').map(value => value.trim()).includes(etag)) return new Response(null, { status: 304, headers })
    if (path.startsWith('/keys/')) headers.set('access-control-allow-origin', '*')
    return new Response(file, { headers })
  },
})
console.log('Static preview: http://127.0.0.1:' + server.port + prefix + '/')
