import { describe, test, expect, beforeAll } from 'bun:test'
import { generateKeyPairSync, X509Certificate } from 'node:crypto'
import { rootCertificates } from 'node:tls'
import { readdir } from 'node:fs/promises'
import * as openpgp from 'openpgp'
import sshpk from 'sshpk'
import { effectiveStatus, mergeOpenPGP, parsePublicMaterial, rejectSecretMaterial } from '../scripts/lib/keys'

const now = new Date('2026-11-20T00:00:00Z')
let generated: Awaited<ReturnType<typeof openpgp.generateKey>> & { publicKey: string; privateKey: string }
beforeAll(async () => {
  generated = await openpgp.generateKey({
    type: 'ecc', curve: 'curve25519Legacy', userIDs: [{ name: 'Public-key test fixture' }],
    date: new Date('2020-01-01T00:00:00Z'), keyExpirationTime: 86400, format: 'armored',
  }) as typeof generated
})
describe('public-only key pipeline', () => {
  test('retains the real primary fingerprint and valid source subkeys', async () => {
    const files = await readdir('content/key-material/sources')
    const exports = await Promise.all(files.map(name => Bun.file('content/key-material/sources/' + name).text()))
    const merged = await mergeOpenPGP(exports)
    const parsed = await parsePublicMaterial('openpgp', merged, now)
    expect(parsed.fingerprint).toBe('74D00E5916D468295114CCDD9ED4CB8A0CF42B18')
    expect(parsed.status).toBeUndefined()
    for (const raw of exports) {
      const keys = await openpgp.readKeys({ armoredKeys: raw })
      for (const subkey of keys[0]!.subkeys) {
        await subkey.verify(now)
        expect(parsed.subkeys.map(s => s.fingerprint)).toContain(subkey.getFingerprint().toUpperCase())
      }
    }
    const reverse = await parsePublicMaterial('openpgp', await mergeOpenPGP([...exports].reverse()), now)
    expect(reverse.subkeys.map(s => s.fingerprint).sort()).toEqual(parsed.subkeys.map(s => s.fingerprint).sort())
  })
  test('rejects secret material, including mixed public/private files', async () => {
    expect(() => rejectSecretMaterial(generated.privateKey)).toThrow('Private/secret')
    expect(() => rejectSecretMaterial('age1example\nAGE-SECRET-KEY-EXAMPLE')).toThrow()
    await expect(parsePublicMaterial('openpgp', generated.publicKey + generated.privateKey, now)).rejects.toThrow()
    await expect(mergeOpenPGP([generated.privateKey])).rejects.toThrow()
  })
  test('keeps expired keys readable as history and excludes them from active status', async () => {
    const parsed = await parsePublicMaterial('openpgp', generated.publicKey, now)
    expect(parsed.status).toBe('expired')
    expect(effectiveStatus('active', parsed.status)).toBe('expired')
    expect(effectiveStatus('revoked', parsed.status)).toBe('revoked')
    expect(effectiveStatus('retired')).toBe('retired')
  })
  test('rejects merging unrelated primary keys', async () => {
    const real = await Bun.file('content/key-material/kengwang.asc').text()
    await expect(mergeOpenPGP([real, generated.publicKey])).rejects.toThrow('Different primary')
  })
  test('normalizes SSH public keys and rejects algorithm substitution/private PEM', async () => {
    const pair = generateKeyPairSync('ed25519')
    const pem = pair.publicKey.export({ type: 'spki', format: 'pem' }).toString()
    const ssh = sshpk.parseKey(pem, 'pem').toString('ssh')
    const parsed = await parsePublicMaterial('ssh', ssh, now)
    expect(parsed.fingerprint).toStartWith('SHA256:')
    expect(parsed.normalized).toStartWith('ssh-ed25519 ')
    await expect(parsePublicMaterial('ssh', ssh.replace('ssh-ed25519', 'ssh-rsa'), now)).rejects.toThrow()
    await expect(parsePublicMaterial('ssh', pair.privateKey.export({ type: 'pkcs8', format: 'pem' }).toString(), now)).rejects.toThrow()
    await expect(parsePublicMaterial('ssh', ssh + '\n' + ssh, now)).rejects.toThrow()
  })
  test('parses public certificates and rejects appended key material', async () => {
    const pem = rootCertificates[0]!
    const cert = new X509Certificate(pem)
    const parsed = await parsePublicMaterial('x509', pem, now)
    expect(parsed.fingerprint).toBe(cert.fingerprint256)
    await expect(parsePublicMaterial('x509', pem + pem, now)).rejects.toThrow()
    await expect(parsePublicMaterial('x509', pem + generated.privateKey, now)).rejects.toThrow()
  })
  test('requires explicit WireGuard public provenance and exact 32-byte encoding', async () => {
    const pair = generateKeyPairSync('x25519')
    const pub = pair.publicKey.export({ type: 'spki', format: 'der' }).subarray(-32).toString('base64')
    await expect(parsePublicMaterial('wireguard', pub, now)).rejects.toThrow('publicOnly')
    expect((await parsePublicMaterial('wireguard', pub, now, true)).normalized).toBe(pub + '\n')
    await expect(parsePublicMaterial('wireguard', 'AAAA', now, true)).rejects.toThrow()
  })
  test('validates minisign algorithm/length and age checksum', async () => {
    const blob = Buffer.alloc(42); blob.write('Ed'); blob[2] = 0x32; blob[10] = 1
    const parsed = await parsePublicMaterial('minisign', 'untrusted comment: public key\n' + blob.toString('base64'), now)
    expect(parsed.fingerprint).toBe('0000000000000032')
    await expect(parsePublicMaterial('minisign', 'untrusted comment: public key\nAAAA', now)).rejects.toThrow()
    await expect(parsePublicMaterial('age', 'age1' + 'q'.repeat(58), now)).rejects.toThrow('checksummed')
  })
})
