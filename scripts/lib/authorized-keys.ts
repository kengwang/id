import type { PublicKeyRecord } from '../../shared/types'

// Fetch the same static public-key URL exposed by the directory and manifest.
export function buildAuthorizedKeysCommand(key: Pick<PublicKeyRecord, 'type' | 'status' | 'purposes' | 'path'>, siteUrl: string, baseURL = '/'): string | undefined {
  if (key.type !== 'ssh' || key.status !== 'active' || !key.purposes.includes('认证')) return undefined
  if (!/^keys\/ssh\/[a-z0-9][a-z0-9-]{0,100}\.pub$/.test(key.path)) throw new Error('Expected a static SSH public-key path')
  const origin = new URL(siteUrl)
  if (!['http:', 'https:'].includes(origin.protocol)) throw new Error('Expected an HTTP(S) site URL')
  const prefix = baseURL.replace(/^\/+|\/+$/g, '')
  const url = new URL('/' + (prefix ? prefix + '/' : '') + key.path, origin.origin).href.replaceAll("'", '%27')
  // A leading newline protects an existing entry without a final newline.
  // The subshell keeps umask and shell options local. One line also avoids
  // Windows clipboard CRLF conversions when pasting into a POSIX terminal.
  return [
    '(set -eu',
    `ssh_key=$(curl -fsSL --connect-timeout 10 --max-time 30 '${url}')`,
    'test -n "$ssh_key"',
    'umask 077',
    'mkdir -p "$HOME/.ssh"',
    'chmod 700 "$HOME/.ssh"',
    'touch "$HOME/.ssh/authorized_keys"',
    'chmod 600 "$HOME/.ssh/authorized_keys"',
    `grep -qxF "$ssh_key" "$HOME/.ssh/authorized_keys" || printf '\\n%s\\n' "$ssh_key" >> "$HOME/.ssh/authorized_keys"`,
  ].join('; ') + ')'
}
