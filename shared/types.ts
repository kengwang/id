export type KeyType = 'openpgp' | 'ssh' | 'age' | 'minisign' | 'x509' | 'wireguard'
export type KeyStatus = 'active' | 'retired' | 'revoked' | 'expired' | 'not-yet-valid'
export interface KeyRegistration {
  id: string
  type: KeyType
  label: string
  purposes: string[]
  status: 'active' | 'retired' | 'revoked'
  input: string
  sources: string[]
  provenance?: string
  publicOnly?: true
}
export interface PublicKeyRecord extends Omit<KeyRegistration, 'input' | 'status'> {
  status: KeyStatus
  fingerprint: string
  fingerprintLabel: string
  algorithm: string
  createdAt?: string
  expiresAt?: string
  userIds: string[]
  subkeys: { fingerprint: string; algorithm: string }[]
  path: string
  sha256: string
  authorizedKeysCommand?: string
}
export interface Repository {
  id: number
  name: string
  full_name: string
  html_url: string
  description: string | null
  language: string | null
  stargazers_count: number
  fork: boolean
  archived: boolean
  updated_at: string
}
export interface Activity {
  id: string
  type: string
  title: string
  repo: string
  detail: string
  url: string
  createdAt: string
}
export interface GitHubSnapshot {
  repositories: Repository[]
  activities: Activity[]
  repositoriesUpdatedAt: string | null
  activitiesUpdatedAt: string | null
}
export interface Friend {
  name: string
  url: string
  description: string
  avatar: string
  group: string
}
export interface Project {
  name: string
  repo: string
  description: string
  category: string
  language: string
  role: string
  image?: string
  imageWidths?: number[]
  imageAlt?: string
}
