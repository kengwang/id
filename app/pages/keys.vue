<script setup lang="ts">
import publicKeys from '../../content/keys.generated.json'
import type { PublicKeyRecord, KeyType, KeyStatus } from '../../shared/types'
usePageMeta('公钥', 'Kengwang 的公开密钥目录。查看 SSH、OpenPGP 等公钥的指纹、来源与有效期，通过固定静态地址获取原文，或复制 SSH 授权命令。')
const asset = useAsset()
const config = useRuntimeConfig()
const records = publicKeys as PublicKeyRecord[]
const query = ref(''), type = ref('all'), status = ref('all')
const typeNames: Record<KeyType, string> = { openpgp: 'OpenPGP', ssh: 'SSH', age: 'age', minisign: 'minisign', x509: 'X.509', wireguard: 'WireGuard' }
const statusNames: Record<KeyStatus, string> = { active: '使用中', retired: '已退役', revoked: '已撤销', expired: '已过期', 'not-yet-valid': '尚未生效' }
const types = [...new Set(records.map(key => key.type))]
const filtered = computed(() => {
  const term = query.value.trim().toLowerCase()
  const fingerprint = /^[a-f0-9\s:]+$/.test(term) ? term.replace(/[\s:]/g, '') : ''
  return records.filter(key =>
    (type.value === 'all' || key.type === type.value) &&
    (status.value === 'all' || (status.value === 'active' ? key.status === 'active' : key.status !== 'active')) &&
    ([key.label, key.fingerprint, ...key.userIds, ...key.purposes, ...key.subkeys.map(subkey => subkey.fingerprint)].join(' ').toLowerCase().includes(term) ||
      (fingerprint.length >= 8 && [key.fingerprint, ...key.subkeys.map(subkey => subkey.fingerprint)].some(value => value.toLowerCase().includes(fingerprint)))))
})
const activePGP = records.some(key => key.type === 'openpgp' && key.status === 'active')
const activeSSH = records.some(key => key.type === 'ssh' && key.status === 'active' && key.purposes.includes('认证'))
const activeSigning = records.some(key => key.type === 'ssh' && key.status === 'active' && key.purposes.includes('签名'))
const date = (value?: string) => value ? new Intl.DateTimeFormat('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit', timeZone: 'Asia/Shanghai' }).format(new Date(value)) : '未设置'
const formatFingerprint = (value: string) => /^[0-9A-F]{40,64}$/.test(value) ? value.match(/.{1,4}/g)?.join(' ') : value
function reset() { query.value = ''; type.value = 'all'; status.value = 'all' }
function command(path: string) { return 'curl -fsSL ' + config.public.siteUrl.replace(/\/$/, '') + asset(path) }
</script>

<template>
  <div class="directory-page shell">
    <header class="page-heading"><NuxtLink to="/" class="back-link"><AppIcon name="left" :size="16" />首页</NuxtLink><h1>公钥 <PetReaction :skin="filtered.length?'chip':'confused'"/></h1></header>
    <div class="directory-toolbar">
      <div class="filter-tabs" role="group" aria-label="按公钥类型筛选"><button :class="{ selected: type === 'all' }" :aria-pressed="type === 'all'" @click="type = 'all'">全部公钥 <span>{{ records.length }}</span></button><button v-for="item in types" :key="item" :class="{ selected: type === item }" :aria-pressed="type === item" @click="type = item">{{ typeNames[item] }}</button></div>
      <label class="search-field"><AppIcon name="search" :size="19" /><span class="sr-only">搜索公钥名称、指纹或邮箱</span><input v-model="query" type="search" placeholder="搜索名称、指纹或邮箱"></label>
    </div>
    <div class="keys-layout">
      <div>
        <div class="results-bar"><span aria-live="polite">{{ filtered.length }} 份公钥</span><label>状态 <select v-model="status" aria-label="按公钥状态筛选"><option value="all">全部状态</option><option value="active">使用中</option><option value="history">历史与未生效</option></select></label></div>
        <div v-if="!filtered.length" class="empty-state"><AppIcon name="key" :size="34" /><h2>没有匹配的公钥</h2><button class="button button-quiet" @click="reset">清除筛选</button></div>
        <article v-for="key in filtered" :id="key.id" :key="key.id" class="key-record">
          <header class="key-record-heading"><div class="key-record-title"><KeyChip :fingerprint="key.fingerprint" :label="key.label" /><h2>{{ key.label }}</h2></div><span :class="['key-status', { inactive: key.status !== 'active' }]">{{ statusNames[key.status] }}</span></header>
          <div class="key-purposes"><span v-for="purpose in key.purposes" :key="purpose">{{ purpose }}</span></div>
          <div class="fingerprint-block"><span>{{ key.fingerprintLabel }}</span><code>{{ formatFingerprint(key.fingerprint) }}</code><CopyButton :text="key.fingerprint" label="复制指纹" /></div>
          <dl class="key-facts"><div><dt>算法</dt><dd>{{ key.algorithm.replace('rsaEncryptSign', 'RSA').replace('eddsaLegacy', 'EdDSA') }}</dd></div><div v-if="key.createdAt"><dt>创建日期</dt><dd>{{ date(key.createdAt) }}</dd></div><div><dt>有效期至</dt><dd>{{ key.expiresAt ? date(key.expiresAt) : '无到期日' }}</dd></div></dl>
          <details v-if="key.subkeys.length" class="key-detail"><summary><span>子钥 <span class="detail-count">{{ key.subkeys.length }}</span></span><AppIcon name="down" :size="17" /></summary><div class="subkey-list"><div v-for="subkey in key.subkeys" :key="subkey.fingerprint"><strong>{{ subkey.algorithm.replace('rsaEncryptSign', 'RSA').replace('eddsaLegacy / ed25519Legacy', 'Ed25519') }}</strong><code>{{ formatFingerprint(subkey.fingerprint) }}</code></div></div></details>
          <details v-if="key.userIds.length" class="key-detail"><summary><span>关联身份 <span class="detail-count">{{ key.userIds.length }}</span></span><AppIcon name="down" :size="17" /></summary><ul class="key-identities"><li v-for="identity in key.userIds" :key="identity">{{ identity }}</li></ul></details>
          <details class="key-detail"><summary><span>来源与文件校验</span><AppIcon name="down" :size="17" /></summary><div class="key-sources"><span v-if="key.provenance">{{ key.provenance }}</span><a v-for="(source, index) in key.sources" :key="source" :href="source" target="_blank" rel="noopener noreferrer">公开来源 {{ index + 1 }}<AppIcon name="external" :size="16" /></a><span>原文文件 SHA-256</span><code>{{ key.sha256 }}</code></div></details>
          <details v-if="key.authorizedKeysCommand" class="key-detail key-authorization"><summary><code>~/.ssh/authorized_keys</code><AppIcon name="down" :size="17" /></summary><pre><code>{{ key.authorizedKeysCommand }}</code></pre></details>
          <div class="key-record-actions"><a :href="asset(key.path)" :download="key.id + '.' + key.path.split('.').at(-1)" class="button button-primary"><AppIcon name="download" :size="17" />下载公钥</a><CopyButton :source="asset(key.path)" key-effect label="复制公钥" /><CopyButton v-if="key.authorizedKeysCommand" key-effect :text="key.authorizedKeysCommand" label="复制授权命令" error-message="复制失败，请展开 authorized_keys 手动复制命令。" /><a :href="asset(key.path)" class="text-link raw-link" target="_blank" rel="noopener noreferrer">打开原文 <AppIcon name="external" :size="16" /></a></div>
        </article>
      </div>
      <aside class="key-directory-help">
        <h2>原文</h2>
        <div class="raw-downloads"><a v-if="activePGP" :href="asset('keys/gpg.asc')"><span>OpenPGP 公钥集合</span><code>gpg.asc</code><AppIcon name="external" :size="16" /></a><a v-if="activeSSH" :href="asset('keys/ssh.pub')"><span>SSH 认证公钥</span><code>ssh.pub</code><AppIcon name="external" :size="16" /></a><a v-if="activeSigning" :href="asset('keys/ssh-signing.pub')"><span>SSH 签名公钥</span><code>ssh-signing.pub</code><AppIcon name="external" :size="16" /></a><a :href="asset('keys/index.json')"><span>公钥目录数据</span><code>index.json</code><AppIcon name="external" :size="16" /></a></div>
        <div v-if="activePGP" class="command-example"><label>获取 OpenPGP 公钥</label><code>{{ command('keys/gpg.asc') }}</code><CopyButton :text="command('keys/gpg.asc')" label="复制命令" /></div>
      </aside>
    </div>
  </div>
</template>
