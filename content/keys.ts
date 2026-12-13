import type { KeyRegistration } from '../shared/types'

// Inputs stay outside public/. Only validated, normalized public material is emitted.
export const keyRegistrations: KeyRegistration[] = [
  {
    id: 'kengwang',
    type: 'ssh',
    label: 'Kengwang SSH',
    purposes: ['认证'],
    status: 'active',
    input: 'content/key-material/kengwang.pub',
    sources: [],
    provenance: '本地 SSH 公钥，由本人提供',
  },
  {
    id: 'kengwang-agent',
    type: 'ssh',
    label: 'Kengwang Agent',
    purposes: ['认证'],
    status: 'active',
    input: 'content/key-material/kengwang-agent.pub',
    sources: [],
    provenance: '本地 SSH 公钥，由本人提供',
  },
  {
    id: '74d00e5916d468295114ccdd9ed4cb8a0cf42b18',
    type: 'openpgp',
    label: 'Kengwang OpenPGP',
    purposes: ['签名', '加密', '身份关联'],
    status: 'active',
    input: 'content/key-material/kengwang.asc',
    sources: [
      'https://github.com/kengwang.gpg',
      'https://github.com/kengwang/kengwang/blob/master/Kengwang_0x9ED4CB8A0CF42B18_public.asc',
    ],
  },
]
