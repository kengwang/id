import { mkdir } from 'node:fs/promises'
import { mergeOpenPGP, parsePublicMaterial, sha256 } from './lib/keys'

const sources = [
  'https://github.com/kengwang.gpg',
  'https://raw.githubusercontent.com/kengwang/kengwang/master/Kengwang_0x9ED4CB8A0CF42B18_public.asc',
]
const rawExports = await Promise.all(sources.map(async source => {
  const response = await fetch(source, { signal: AbortSignal.timeout(20000) })
  if (!response.ok) throw new Error('Public-key source HTTP ' + response.status)
  return response.text()
}))
const merged = await mergeOpenPGP(rawExports)
const parsed = await parsePublicMaterial('openpgp', merged)
if (parsed.fingerprint !== '74D00E5916D468295114CCDD9ED4CB8A0CF42B18') throw new Error('Source primary fingerprint changed. Review and add a new registration before importing.')
await mkdir('content/key-material/sources', { recursive: true })
for (let i = 0; i < rawExports.length; i++) {
  await Bun.write('content/key-material/sources/' + sha256(rawExports[i]!) + '.asc', rawExports[i]!)
}
await Bun.write('content/key-material/kengwang.asc', merged)
console.log('Imported OpenPGP ' + parsed.fingerprint + ' with ' + parsed.subkeys.length + ' subkeys. Review changes before publication.')

// Stage public SSH exports for review; importing never silently changes registrations.
await mkdir('content/key-material/imported', { recursive: true })
for (const [purpose, endpoint] of [
  ['authentication', 'https://api.github.com/users/kengwang/keys'],
  ['signing', 'https://api.github.com/users/kengwang/ssh_signing_keys'],
] as const) {
  const response = await fetch(endpoint, { headers: { Accept: 'application/vnd.github+json' }, signal: AbortSignal.timeout(20000) })
  if (!response.ok) throw new Error('SSH public-key source HTTP ' + response.status)
  const entries: unknown = await response.json()
  if (!Array.isArray(entries)) throw new Error('Invalid SSH public-key response')
  for (const entry of entries) {
    if (typeof entry.key !== 'string') throw new Error('Missing SSH public-key material')
    const key = await parsePublicMaterial('ssh', entry.key)
    const id = sha256(key.normalized)
    await Bun.write('content/key-material/imported/' + purpose + '-' + id + '.pub', key.normalized)
    await Bun.write('content/key-material/imported/' + purpose + '-' + id + '.json', JSON.stringify({ purpose, source: endpoint, fingerprint: key.fingerprint }, null, 2) + '\n')
  }
  console.log('Staged ' + entries.length + ' SSH ' + purpose + ' public keys for registration review.')
}
