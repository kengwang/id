import { describe, expect, test } from 'bun:test'
import { mkdtemp, mkdir, readFile, rm, stat, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { keyRegistrations } from '../content/keys'
import { buildAuthorizedKeysCommand } from '../scripts/lib/authorized-keys'
import { parsePublicMaterial } from '../scripts/lib/keys'

const authentication = { type: 'ssh', status: 'active', purposes: ['认证'] } as const
const shell = Bun.which('sh') || Bun.which('bash')
const canonical = (await parsePublicMaterial('ssh', await Bun.file('content/key-material/kengwang.pub').text())).normalized.trim()
const key = { ...authentication, purposes: [...authentication.purposes], path: 'keys/ssh/kengwang.pub' }
const siteUrl = 'https://id.kengwang.com.cn'

describe('SSH authorized_keys commands', () => {
  test('offers authorization only for active SSH authentication keys', () => {
    const command = buildAuthorizedKeysCommand(key, siteUrl)!
    expect(command).toContain("curl -fsSL --connect-timeout 10 --max-time 30 'https://id.kengwang.com.cn/keys/ssh/kengwang.pub'")
    expect(command).not.toContain(canonical)
    expect(command).not.toContain('\n')
    expect(buildAuthorizedKeysCommand(key, siteUrl, '/identity/')).toContain('https://id.kengwang.com.cn/identity/keys/ssh/kengwang.pub')
    for (const status of ['revoked', 'retired', 'expired', 'not-yet-valid'] as const) {
      expect(buildAuthorizedKeysCommand({ ...key, status }, siteUrl)).toBeUndefined()
    }
    expect(buildAuthorizedKeysCommand({ ...key, type: 'openpgp' }, siteUrl)).toBeUndefined()
    expect(buildAuthorizedKeysCommand({ ...key, purposes: ['签名'] }, siteUrl)).toBeUndefined()
    expect(() => buildAuthorizedKeysCommand({ ...key, path: "keys/ssh/key'$(exit 1).pub" }, siteUrl)).toThrow('static SSH')
    expect(() => buildAuthorizedKeysCommand(key, 'file:///keys')).toThrow('HTTP(S)')
  })

  test('keeps local identities separate and exposes only their chosen names', async () => {
    const registrations = keyRegistrations.filter(record => record.type === 'ssh')
    expect(registrations.map(record => record.label)).toEqual(['Kengwang SSH', 'Kengwang Agent'])
    expect(JSON.stringify(registrations).toLowerCase()).not.toContain('opencode')
    const parsed = await Promise.all(registrations.map(async record => parsePublicMaterial('ssh', await Bun.file(record.input).text())))
    expect(new Set(parsed.map(record => record.fingerprint)).size).toBe(2)
    for (const record of parsed) expect(record.algorithm).toBe('ssh-ed25519')
  })

  test.skipIf(!shell)('fetches raw keys, preserves existing entries, and leaves SSH files alone on failed downloads', async () => {
    // Only this disposable HOME is passed to the shell; never touch the account's SSH files.
    const directory = await mkdtemp(join(tmpdir(), "kengwang auth 'test-"))
    const sshDirectory = join(directory, '.ssh')
    const authorized = join(sshDirectory, 'authorized_keys')
    const agent = keyRegistrations.find(record => record.id === 'kengwang-agent')!
    const agentMaterial = (await parsePublicMaterial('ssh', await Bun.file(agent.input).text())).normalized.trim()
    const requests: string[] = []
    const server = Bun.serve({
      hostname: '127.0.0.1', port: 0,
      fetch(request) {
        const path = new URL(request.url).pathname
        requests.push(path)
        if (path === '/identity/' + key.path) return new Response(canonical + '\n')
        if (path === '/identity/keys/ssh/kengwang-agent.pub') return new Response(agentMaterial + '\n')
        if (path.startsWith('/empty/')) return new Response('')
        return new Response('Unavailable', { status: 503 })
      },
    })
    const origin = server.url.origin
    const run = async (command: string, success = true) => {
      const result = Bun.spawn([shell!, '-c', command], { env: { ...process.env, HOME: directory.replaceAll('\\', '/') }, stdout: 'pipe', stderr: 'pipe' })
      const [exitCode, stderr] = await Promise.all([result.exited, new Response(result.stderr).text(), new Response(result.stdout).text()])
      if (success) { expect(stderr).toBe(''); expect(exitCode).toBe(0) }
      else expect(exitCode).not.toBe(0)
    }
    try {
      const command = buildAuthorizedKeysCommand(key, origin, '/identity/')!
      const unavailable = buildAuthorizedKeysCommand(key, origin, '/unavailable/')!
      const empty = buildAuthorizedKeysCommand(key, origin, '/empty/')!
      await run(unavailable, false)
      await run(empty, false)
      expect(await stat(sshDirectory).catch(() => null)).toBeNull()
      await run(command)
      expect((await readFile(authorized, 'utf8')).trim()).toBe(canonical)
      const initial = await readFile(authorized, 'utf8')
      await run(command)
      expect(await readFile(authorized, 'utf8')).toBe(initial)
      await mkdir(sshDirectory, { recursive: true })
      const existing = '# Existing account configuration\nrestrict ssh-ed25519 AAAA existing-entry'
      await writeFile(authorized, existing)
      await run(command)
      expect(await readFile(authorized, 'utf8')).toBe(existing + '\n' + canonical + '\n')
      await run(buildAuthorizedKeysCommand({ ...key, path: 'keys/ssh/kengwang-agent.pub' }, origin, '/identity/')!)
      await run(command)
      expect((await readFile(authorized, 'utf8')).split('\n').filter(line => line === canonical)).toHaveLength(1)
      expect((await readFile(authorized, 'utf8')).split('\n')).toContain(agentMaterial)
      const beforeFailure = await readFile(authorized, 'utf8')
      await run(unavailable, false)
      await run(empty, false)
      expect(await readFile(authorized, 'utf8')).toBe(beforeFailure)
      expect(requests).toContain('/identity/keys/ssh/kengwang.pub')
      expect(requests).toContain('/identity/keys/ssh/kengwang-agent.pub')
      if (process.platform !== 'win32') {
        expect((await stat(sshDirectory)).mode & 0o777).toBe(0o700)
        expect((await stat(authorized)).mode & 0o777).toBe(0o600)
      }
    } finally { server.stop(true); await rm(directory, { recursive: true, force: true }) }
  }, 60_000)
})
