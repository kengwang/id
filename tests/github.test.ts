import { describe, test, expect } from 'bun:test'
import { isFresh, normalizeEvents, normalizeRepositories, safeGitHubUrl } from '../shared/github'
describe('public GitHub snapshots', () => {
  test('never follows non-GitHub event URLs', () => {
    expect(safeGitHubUrl('javascript:alert(1)', 'https://github.com/kengwang')).toBe('https://github.com/kengwang')
    expect(safeGitHubUrl('https://github.com.evil.example/path', 'https://github.com/kengwang')).toBe('https://github.com/kengwang')
  })
  test('filters private, unknown and malformed events and sorts remaining dates', () => {
    const base = { id: '1', repo: { name: 'kengwang/project' }, public: true, type: 'PushEvent', payload: { ref: 'refs/heads/main' }, created_at: '2026-11-01T00:00:00Z' }
    const result = normalizeEvents([base, { ...base, id: '2', created_at: '2026-11-02T00:00:00Z' }, { ...base, public: false }, { ...base, created_at: 'invalid' }, { ...base, type: 'Unknown' }])
    expect(result.map(event => event.id)).toEqual(['2', '1'])
    expect(result[0]!.url).toBe('https://github.com/kengwang/project/tree/main')
  })
  test('builds working PR links and prevents external URL substitution', () => {
    const [event] = normalizeEvents([{ id: 'pr', type: 'PullRequestEvent', public: true, repo: { name: 'a/b' }, created_at: '2026-11-01T00:00:00Z', payload: { action: 'opened', pull_request: { title: 'Fix', html_url: 'https://evil.example' } } }])
    expect(event!.url).toBe('https://github.com/a/b/pulls')
    expect(event!.title).toBe('发起了 Pull Request')
  })
  test('rejects invalid responses and preserves flags used by the project filters', () => {
    expect(() => normalizeEvents({ message: 'rate limit' })).toThrow()
    expect(() => normalizeRepositories(null)).toThrow()
    expect(normalizeRepositories([{ id: 1, name: 'test', full_name: 'kengwang/test', fork: true, archived: true }])[0]).toMatchObject({ fork: true, archived: true })
  })
  test('caches only successful recent timestamps; future and invalid values are stale', () => {
    const now = Date.parse('2026-11-20T00:00:00Z')
    expect(isFresh('2026-11-19T23:55:00Z', now)).toBe(true)
    expect(isFresh('2026-11-19T23:00:00Z', now)).toBe(false)
    expect(isFresh('2027-01-01T00:00:00Z', now)).toBe(false)
    expect(isFresh('bad', now)).toBe(false)
    expect(isFresh(null, now)).toBe(false)
  })
})
