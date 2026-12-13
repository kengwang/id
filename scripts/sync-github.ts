import { normalizeEvents, normalizeRepositories } from '../shared/github'
import type { GitHubSnapshot } from '../shared/types'

const path = 'content/github.json'
const snapshot = await Bun.file(path).json() as GitHubSnapshot
const headers: Record<string, string> = { Accept: 'application/vnd.github+json', 'User-Agent': 'kengwang-identity' }
if (process.env.GITHUB_TOKEN) headers.Authorization = 'Bearer ' + process.env.GITHUB_TOKEN
async function get(route: string) {
  const r = await fetch('https://api.github.com' + route, { headers, signal: AbortSignal.timeout(10000) })
  if (!r.ok) throw new Error('GitHub HTTP ' + r.status)
  return r.json()
}
const results = await Promise.allSettled([
  (async () => {
    const repositories = []
    for (let page = 1; page <= 20; page++) {
      const batch = normalizeRepositories(await get('/users/kengwang/repos?per_page=100&sort=updated&page=' + page))
      repositories.push(...batch)
      if (batch.length < 100) break
    }
    snapshot.repositories = repositories
    snapshot.repositoriesUpdatedAt = new Date().toISOString()
  })(),
  (async () => {
    snapshot.activities = normalizeEvents(await get('/users/kengwang/events/public?per_page=30'))
    snapshot.activitiesUpdatedAt = new Date().toISOString()
  })(),
])
for (const result of results) if (result.status === 'rejected') console.warn('保留已有快照：', result.reason.message)
await Bun.write(path, JSON.stringify(snapshot, null, 2) + '\n')
console.log('GitHub snapshot: ' + snapshot.repositories.length + ' repositories, ' + snapshot.activities.length + ' events')
