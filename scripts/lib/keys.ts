import { createHash, ECDH, X509Certificate } from 'node:crypto'
import * as openpgp from 'openpgp'
import sshpk from 'sshpk'
import type { KeyStatus, KeyType } from '../../shared/types'

export const extensions: Record<KeyType, string> = { openpgp: 'asc', ssh: 'pub', age: 'txt', minisign: 'pub', x509: 'pem', wireguard: 'pub' }
export const sha256 = (raw: string | Buffer) => createHash('sha256').update(raw).digest('hex')
export function effectiveStatus(configured: 'active' | 'retired' | 'revoked', detected?: KeyStatus): KeyStatus {
  if (configured === 'revoked' || detected === 'revoked') return 'revoked'
  return detected || configured
}
export function rejectSecretMaterial(raw: string) {
  if (!raw.trim() || raw.length > 1_000_000) throw new Error('Empty or oversized key input')
  if (/PRIVATE[\s_-]*KEY|SECRET[\s_-]*KEY|PGP SECRET|openssh-key-v1|AGE-SECRET|BEGIN OPENSSH/i.test(raw)) {
    throw new Error('Private/secret key material is forbidden')
  }
}
type Parsed = {
  normalized: string
  fingerprint: string
  fingerprintLabel: string
  algorithm: string
  createdAt?: string
  expiresAt?: string
  status?: KeyStatus
  userIds: string[]
  subkeys: { fingerprint: string; algorithm: string }[]
}
function exactBase64(value: string, bytes?: number): Buffer {
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(value)) throw new Error('Invalid public-key base64')
  const decoded = Buffer.from(value, 'base64')
  if (decoded.toString('base64') !== value || (bytes !== undefined && decoded.length !== bytes)) throw new Error('Invalid public-key encoding or length')
  return decoded
}
function bech32Age(value: string): boolean {
  if (!/^age1[023456789acdefghjklmnpqrstuvwxyz]{58}$/.test(value)) return false
  const alphabet = 'qpzry9x8gf2tvdw0s3jn54khce6mua7l'
  const data = [...value.slice(4)].map(c => alphabet.indexOf(c))
  const expanded = [...'age'].map(c => c.charCodeAt(0) >> 5).concat(0, [...'age'].map(c => c.charCodeAt(0) & 31), data)
  const generators = [0x3b6a57b2, 0x26508e6d, 0x1ea119fa, 0x3d4233dd, 0x2a1462b3]
  let chk = 1
  for (const n of expanded) {
    const top = chk >>> 25
    chk = ((chk & 0x1ffffff) << 5) ^ n
    for (let i = 0; i < 5; i++) if ((top >>> i) & 1) chk ^= generators[i]!
  }
  return chk === 1 && (data[51]! & 15) === 0
}
export async function parsePublicMaterial(type: KeyType, raw: string, now = new Date(), publicOnly = false): Promise<Parsed> {
  rejectSecretMaterial(raw)
  const empty = { userIds: [] as string[], subkeys: [] as { fingerprint: string; algorithm: string }[] }
  if (type === 'openpgp') {
    if (!/^-----BEGIN PGP PUBLIC KEY BLOCK-----[\s\S]*-----END PGP PUBLIC KEY BLOCK-----\s*$/.test(raw.trim())) throw new Error('Expected one armored OpenPGP public key')
    const keys = await openpgp.readKeys({ armoredKeys: raw })
    if (keys.length !== 1 || keys[0]!.isPrivate()) throw new Error('Register exactly one public primary key per record')
    const key = keys[0]!
    const expiry = await key.getExpirationTime()
    const expiresAt = expiry instanceof Date ? expiry.toISOString() : undefined
    const revoked = await key.isRevoked(undefined, undefined, now)
    const inactive = revoked || (expiresAt && Date.parse(expiresAt) <= now.getTime()) || key.getCreationTime() > now
    if (!inactive) await key.verifyPrimaryKey(now)
    const info = key.getAlgorithmInfo()
    return {
      ...empty, normalized: key.armor().trim() + '\n', fingerprint: key.getFingerprint().toUpperCase(),
      fingerprintLabel: 'OpenPGP 指纹', algorithm: info.algorithm + (info.bits ? ' ' + info.bits : info.curve ? ' / ' + info.curve : ''),
      createdAt: key.getCreationTime().toISOString(), expiresAt,
      status: revoked ? 'revoked' : expiresAt && Date.parse(expiresAt) <= now.getTime() ? 'expired' : key.getCreationTime() > now ? 'not-yet-valid' : undefined,
      userIds: key.getUserIDs(),
      subkeys: key.subkeys.map(subkey => {
        const algorithm = subkey.getAlgorithmInfo()
        return { fingerprint: subkey.getFingerprint().toUpperCase(), algorithm: algorithm.algorithm + (algorithm.bits ? ' ' + algorithm.bits : algorithm.curve ? ' / ' + algorithm.curve : '') }
      }),
    }
  }
  if (type === 'ssh') {
    const parts = raw.trim().split(/\s+/)
    const algorithm = parts[0]!, encoded = parts[1]!
    if (!/^(ssh-ed25519|ssh-rsa|ecdsa-sha2-nistp(?:256|384|521)|sk-ssh-ed25519@openssh.com|sk-ecdsa-sha2-nistp256@openssh.com)$/.test(algorithm) || raw.trim().includes('\n')) throw new Error('Expected a single supported SSH public key')
    const blob = exactBase64(encoded)
    if (algorithm.startsWith('sk-')) {
      let offset = 0
      function read() {
        if (offset + 4 > blob.length) throw new Error('Truncated SSH key')
        const length = blob.readUInt32BE(offset); offset += 4
        if (offset + length > blob.length) throw new Error('Truncated SSH key')
        const data = blob.subarray(offset, offset + length); offset += length; return data
      }
      if (read().toString() !== algorithm) throw new Error('SSH algorithm mismatch')
      if (algorithm.startsWith('sk-ssh-ed25519')) { if (read().length !== 32) throw new Error('Invalid Ed25519 key') }
      else {
        if (read().toString() !== 'nistp256') throw new Error('Invalid ECDSA curve')
        const point = read()
        if (point.length !== 65 || point[0] !== 4) throw new Error('Invalid ECDSA point')
        ECDH.convertKey(point, 'prime256v1')
      }
      if (!read().length || offset !== blob.length) throw new Error('Invalid SSH security-key application')
    } else {
      const key = sshpk.parseKey(algorithm + ' ' + encoded, 'ssh')
      const canonical = key.toString('ssh').trim().split(/\s+/)[1]
      if (canonical !== encoded) throw new Error('Non-canonical SSH public key')
    }
    return { ...empty, normalized: algorithm + ' ' + encoded + '\n', fingerprint: 'SHA256:' + createHash('sha256').update(blob).digest('base64').replace(/=+$/, ''), fingerprintLabel: 'SSH 指纹', algorithm }
  }
  if (type === 'age') {
    const recipient = raw.trim()
    if (!bech32Age(recipient)) throw new Error('Expected a checksummed age X25519 recipient')
    return { ...empty, normalized: recipient + '\n', fingerprint: recipient, fingerprintLabel: 'age 接收地址', algorithm: 'X25519' }
  }
  if (type === 'minisign') {
    const lines = raw.trim().split(/\r?\n/)
    if (lines.length !== 2 || !lines[0]!.startsWith('untrusted comment:')) throw new Error('Expected a minisign public-key file')
    const data = exactBase64(lines[1]!, 42)
    if (data.subarray(0, 2).toString() !== 'Ed') throw new Error('Unsupported minisign public-key algorithm')
    return { ...empty, normalized: 'untrusted comment: minisign public key\n' + lines[1] + '\n', fingerprint: data.readBigUInt64LE(2).toString(16).toUpperCase().padStart(16, '0'), fingerprintLabel: 'minisign Key ID', algorithm: 'Ed25519' }
  }
  if (type === 'x509') {
    if (!/^-----BEGIN CERTIFICATE-----\s+[A-Za-z0-9+/=\r\n]+-----END CERTIFICATE-----\s*$/.test(raw.trim())) throw new Error('Expected exactly one PEM public certificate')
    const cert = new X509Certificate(raw)
    const createdAt = new Date(cert.validFrom).toISOString(), expiresAt = new Date(cert.validTo).toISOString()
    return { ...empty, normalized: cert.toString().trim() + '\n', fingerprint: cert.fingerprint256, fingerprintLabel: '证书 SHA-256 指纹', algorithm: cert.publicKey.asymmetricKeyType || 'X.509', createdAt, expiresAt, status: Date.parse(expiresAt) <= now.getTime() ? 'expired' : Date.parse(createdAt) > now.getTime() ? 'not-yet-valid' : undefined, userIds: [cert.subject] }
  }
  if (type === 'wireguard') {
    // A raw WireGuard secret and public key have identical syntax. The explicit
    // registration is required; a parser cannot infer provenance from 32 bytes.
    if (!publicOnly) throw new Error('WireGuard requires an explicit publicOnly: true registration')
    const data = exactBase64(raw.trim(), 32)
    if (data.every(byte => byte === 0)) throw new Error('Invalid all-zero WireGuard key')
    return { ...empty, normalized: data.toString('base64') + '\n', fingerprint: createHash('sha256').update(data).digest('hex'), fingerprintLabel: '公钥内容 SHA-256', algorithm: 'Curve25519' }
  }
  throw new Error('Unsupported public-key type')
}

export async function mergeOpenPGP(exports: string[]): Promise<string> {
  const keys: openpgp.PublicKey[] = []
  for (const raw of exports) {
    rejectSecretMaterial(raw)
    const parsed = await openpgp.readKeys({ armoredKeys: raw })
    for (const key of parsed) {
      if (key.isPrivate()) throw new Error('Private key is forbidden')
      keys.push(key)
    }
  }
  if (!keys.length) throw new Error('No public OpenPGP keys')
  let merged = keys[0]!
  for (const key of keys.slice(1)) {
    if (key.getFingerprint() !== merged.getFingerprint()) throw new Error('Different primary keys must have separate registrations')
    merged = await merged.update(key)
  }
  return merged.armor().trim() + '\n'
}
