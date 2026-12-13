import { mkdir, readFile, unlink } from 'node:fs/promises'
import { resolve, relative, isAbsolute } from 'node:path'
import { keyRegistrations } from '../content/keys'
import type { PublicKeyRecord } from '../shared/types'
import { extensions, parsePublicMaterial, sha256, effectiveStatus } from './lib/keys'
import { buildAuthorizedKeysCommand } from './lib/authorized-keys'

const root = resolve('public/keys')
await mkdir(root, { recursive: true })
const outputs = new Map<string, string>()
const records: PublicKeyRecord[] = []
const ids = new Set<string>()
for (const registration of keyRegistrations) {
  if (!/^[a-z0-9][a-z0-9-]{0,100}$/.test(registration.id) || ids.has(registration.id)) throw new Error('Invalid or duplicate key ID: ' + registration.id)
  ids.add(registration.id)
  const input = resolve(registration.input)
  const sourceRoot = resolve('content/key-material')
  const rel = relative(sourceRoot, input)
  if (rel.startsWith('..') || isAbsolute(rel)) throw new Error('Key inputs must be inside content/key-material')
  const parsed = await parsePublicMaterial(registration.type, await readFile(input, 'utf8'), new Date(), registration.publicOnly)
  const path = registration.type + '/' + registration.id + '.' + extensions[registration.type]
  outputs.set(path, parsed.normalized)
  const { input: _input, publicOnly: _publicOnly, ...metadata } = registration
  const { normalized: _normalized, status, ...derived } = parsed
  const record: PublicKeyRecord = { ...metadata, ...derived, status: effectiveStatus(registration.status, status), path: 'keys/' + path, sha256: sha256(parsed.normalized) }
  record.authorizedKeysCommand = buildAuthorizedKeysCommand(record, process.env.NUXT_PUBLIC_SITE_URL || 'https://id.kengwang.com.cn', process.env.NUXT_APP_BASE_URL || '/')
  records.push(record)
}
const active = records.filter(key => key.status === 'active')
const pgp = active.filter(key => key.type === 'openpgp')
if (pgp.length) outputs.set('gpg.asc', pgp.map(key => outputs.get(key.path.slice(5))!).join('\n'))
for (const [alias, purpose] of [['ssh.pub', '认证'], ['ssh-signing.pub', '签名']] as const) {
  const keys = active.filter(key => key.type === 'ssh' && key.purposes.includes(purpose))
  if (keys.length) outputs.set(alias, [...new Set(keys.map(key => outputs.get(key.path.slice(5))!))].join(''))
}
outputs.set('index.json', JSON.stringify({ keys: records, aliases: [...outputs.keys()].filter(path => !path.includes('/')).map(path => 'keys/' + path) }, null, 2) + '\n')
// Remove only filenames listed in the preceding generated manifest.
try {
  const previous = JSON.parse(await readFile(resolve(root, '.generated.json'), 'utf8')) as string[]
  for (const path of previous) {
    const target = resolve(root, path), rel = relative(root, target)
    if (!rel.startsWith('..') && !isAbsolute(rel) && !outputs.has(path)) await unlink(target).catch(() => {})
  }
} catch (error) { if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error }
for (const [path, content] of outputs) {
  const target = resolve(root, path)
  await mkdir(resolve(target, '..'), { recursive: true })
  await Bun.write(target, content)
}
await Bun.write(resolve(root, '.generated.json'), JSON.stringify([...outputs.keys()]))
await Bun.write('content/keys.generated.json', JSON.stringify(records, null, 2) + '\n')
console.log('Validated ' + records.length + ' public keys; wrote ' + outputs.size + ' public files.')
