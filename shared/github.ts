import type { Activity, Repository } from './types'

function object(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' ? value as Record<string, unknown> : {}
}
function text(value: unknown): string { return typeof value === 'string' ? value : '' }
export function safeGitHubUrl(value: unknown, fallback: string): string {
  try {
    const url = new URL(text(value))
    return url.protocol === 'https:' && url.hostname === 'github.com' ? url.href : fallback
  } catch { return fallback }
}
export function normalizeRepositories(value: unknown): Repository[] {
  if (!Array.isArray(value)) throw new Error('GitHub 仓库响应格式不正确')
  return value.flatMap((entry) => {
    const r = object(entry)
    if (typeof r.id !== 'number' || !text(r.full_name) || !text(r.name)) return []
    const fallback = 'https://github.com/' + text(r.full_name)
    return [{
      id: r.id, name: text(r.name), full_name: text(r.full_name),
      html_url: safeGitHubUrl(r.html_url, fallback),
      description: text(r.description) || null, language: text(r.language) || null,
      stargazers_count: typeof r.stargazers_count === 'number' ? r.stargazers_count : 0,
      fork: r.fork === true, archived: r.archived === true, updated_at: text(r.updated_at),
    }]
  })
}
export function normalizeEvents(value: unknown): Activity[] {
  if (!Array.isArray(value)) throw new Error('GitHub 动态响应格式不正确')
  return value.flatMap((entry): Activity[] => {
    const e = object(entry)
    if (e.public === false) return []
    const repo = text(object(e.repo).name)
    if (!repo || !text(e.id) || !text(e.created_at) || !Number.isFinite(Date.parse(text(e.created_at)))) return []
    const p = object(e.payload), type = text(e.type), action = text(p.action)
    const repoUrl = 'https://github.com/' + repo
    let title = '', detail = '', url = repoUrl
    if (type === 'PushEvent') {
      title = '推送了代码'; detail = text(p.ref).replace('refs/heads/', '')
      if (Array.isArray(p.commits) && p.commits.length) {
        const commit = object(p.commits.at(-1))
        detail = text(commit.message).split('\n')[0] || detail
        if (/^[a-f0-9]{7,64}$/i.test(text(commit.sha))) url = repoUrl + '/commit/' + text(commit.sha)
      } else if (/^[a-f0-9]{7,64}$/i.test(text(p.head))) url = repoUrl + '/commit/' + text(p.head)
      else if (detail) url = repoUrl + '/tree/' + detail.split('/').map(encodeURIComponent).join('/')
    } else if (type === 'PullRequestEvent') {
      const pr = object(p.pull_request)
      title = pr.merged === true ? '合并了 Pull Request' : action === 'opened' ? '发起了 Pull Request' : '更新了 Pull Request'
      detail = text(pr.title); url = safeGitHubUrl(pr.html_url, repoUrl + '/pulls')
    } else if (type === 'IssuesEvent' || type === 'IssueCommentEvent') {
      const issue = object(p.issue)
      title = type === 'IssueCommentEvent' ? '参与了讨论' : action === 'opened' ? '创建了 Issue' : '更新了 Issue'
      detail = text(issue.title); url = safeGitHubUrl(object(p.comment).html_url || issue.html_url, repoUrl + '/issues')
    } else if (type === 'ReleaseEvent') {
      const release = object(p.release); title = '发布了新版本'
      detail = text(release.name) || text(release.tag_name); url = safeGitHubUrl(release.html_url, repoUrl + '/releases')
    } else if (type === 'CreateEvent') { title = '创建了' + (p.ref_type === 'repository' ? '仓库' : p.ref_type === 'tag' ? '标签' : '分支'); detail = text(p.ref) }
    else if (type === 'WatchEvent') title = '收藏了项目'
    else if (type === 'ForkEvent') { title = 'Fork 了项目'; url = safeGitHubUrl(object(p.forkee).html_url, repoUrl) }
    else if (type === 'PullRequestReviewEvent') { title = '审阅了 Pull Request'; detail = text(object(p.pull_request).title); url = safeGitHubUrl(object(p.review).html_url, repoUrl) }
    else return []
    return [{ id: text(e.id), type, title, repo, detail, url, createdAt: text(e.created_at) }]
  }).sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
}

export function isFresh(updatedAt: string | null, now = Date.now(), ttl = 15 * 60 * 1000): boolean {
  if (!updatedAt) return false
  const age = now - Date.parse(updatedAt)
  return Number.isFinite(age) && age >= 0 && age < ttl
}
