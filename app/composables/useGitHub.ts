import snapshot from '../../content/github.json'
import { normalizeEvents, normalizeRepositories, isFresh } from '#shared/github'
import type { Activity, GitHubSnapshot, Repository } from '../../shared/types'

const cacheName = 'kw-github-v1'
let inFlight: Promise<void> | null = null
type Cached = GitHubSnapshot & { blockedUntil?: number }
export function useGitHub() {
  const data = useState<GitHubSnapshot>('github-data', () => structuredClone(snapshot) as GitHubSnapshot)
  const loading = useState('github-loading', () => false)
  const error = useState('github-error', () => '')
  const blockedUntil = useState('github-blocked-until', () => 0)
  const refreshed = useState('github-restored', () => false)
  function save() {
    try { localStorage.setItem(cacheName, JSON.stringify({ ...data.value, blockedUntil: blockedUntil.value })) } catch { /* Cache is an optimization. */ }
  }
  function restore() {
    if (refreshed.value) return
    refreshed.value = true
    try {
      const cached = JSON.parse(localStorage.getItem(cacheName) || 'null') as Cached | null
      if (!cached) return
      if (Array.isArray(cached.activities) && cached.activitiesUpdatedAt && (!data.value.activitiesUpdatedAt || cached.activitiesUpdatedAt > data.value.activitiesUpdatedAt)) {
        data.value.activities = cached.activities.filter((e: Activity) => e && typeof e.id === 'string' && typeof e.type === 'string' && typeof e.title === 'string' && typeof e.detail === 'string' && typeof e.repo === 'string' && Number.isFinite(Date.parse(e.createdAt)) && /^https:\/\/github\.com\//.test(e.url))
        data.value.activitiesUpdatedAt = cached.activitiesUpdatedAt
      }
      if (Array.isArray(cached.repositories) && cached.repositoriesUpdatedAt && (!data.value.repositoriesUpdatedAt || cached.repositoriesUpdatedAt > data.value.repositoriesUpdatedAt)) {
        data.value.repositories = normalizeRepositories(cached.repositories)
        data.value.repositoriesUpdatedAt = cached.repositoriesUpdatedAt
      }
      if (typeof cached.blockedUntil === 'number') blockedUntil.value = cached.blockedUntil
    } catch { /* Discard invalid cache and use the build snapshot. */ }
  }
  async function refresh(force = false) {
    if (import.meta.server) return
    restore()
    if (inFlight) return inFlight
    if (blockedUntil.value > Date.now()) {
      error.value = 'GitHub 暂时限制了请求，稍后会自动重试。'
      return
    }
    const needsEvents = force || !isFresh(data.value.activitiesUpdatedAt)
    const needsRepos = force || !isFresh(data.value.repositoriesUpdatedAt)
    if (!needsEvents && !needsRepos) return
    inFlight = (async () => {
      loading.value = true; error.value = ''
      async function get(path: string): Promise<unknown> {
        const r = await fetch('https://api.github.com/users/kengwang/' + path, {
          headers: { Accept: 'application/vnd.github+json' }, signal: AbortSignal.timeout(6000),
        })
        if (!r.ok) {
          if (r.status === 403 || r.status === 429) {
            const reset = Number(r.headers.get('x-ratelimit-reset')) * 1000
            const retryAfter = Number(r.headers.get('retry-after')) * 1000
            blockedUntil.value = Math.max(Date.now() + (retryAfter || 60_000), reset || 0)
            throw new Error('GitHub 暂时限制了请求，已有内容仍可查看。')
          }
          throw new Error('暂时无法连接 GitHub，已有内容仍可查看。')
        }
        return r.json()
      }
      const tasks: Promise<void>[] = []
      if (needsEvents) tasks.push((async () => {
        const activities = normalizeEvents(await get('events/public?per_page=30'))
        data.value.activities = activities; data.value.activitiesUpdatedAt = new Date().toISOString()
      })())
      if (needsRepos) tasks.push((async () => {
        // Browser refreshes preserve older pages; the build sync paginates the full set.
        const latest = normalizeRepositories(await get('repos?per_page=100&sort=updated'))
        const ids = new Set(latest.map((repo: Repository) => repo.id))
        data.value.repositories = [...latest, ...data.value.repositories.filter(repo => !ids.has(repo.id))]
        data.value.repositoriesUpdatedAt = new Date().toISOString()
      })())
      const results = await Promise.allSettled(tasks)
      for (const result of results) if (result.status === 'rejected') error.value = result.reason instanceof Error ? result.reason.message : '暂时无法连接 GitHub，已有内容仍可查看。'
      save(); loading.value = false
    })().finally(() => { inFlight = null })
    return inFlight
  }
  onMounted(() => { void refresh() })
  return { data, loading, error, refresh }
}
