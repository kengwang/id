import { createHash } from 'node:crypto'
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { gzipSync } from 'node:zlib'

const root = '.output/public'
const out = '.output/release'
const commit = process.env.GITHUB_SHA
if (!commit || !/^[a-f0-9]{40}$/.test(commit)) throw Error('Missing commit')
const profile = JSON.parse(await readFile(join(root, 'me.json'), 'utf8'))
if (profile.url !== 'https://id.kengwang.com.cn/') throw Error('Production origin or base path mismatch')

// Concatenated gzip members. Group large, stable files at the end so a
// data-only release can be downloaded with a single short byte range.
const entries = []
for (const path of await readdir(root, { recursive: true })) {
  const name = path.replaceAll('\\', '/')
  if (name.split('/').some(p => p.startsWith('.')) || name === '_headers' || /\.(gz|br)$/.test(name)) continue
  const file = Bun.file(join(root, path))
  if (!await file.exists()) continue
  if (!/^[A-Za-z0-9_./-]+\.(html|css|js|json|xml|txt|svg|png|webp|ico|woff2|pub|asc|pem|crt)$/.test(name)) {
    throw Error('Unexpected public file: ' + name)
  }
  const data = await readFile(join(root, path))
  entries.push({name, size: data.length, sha256: createHash('sha256').update(data).digest('hex'),
    compressed: gzipSync(data, {level: 9})})
}
entries.sort((a,b) => a.compressed.length - b.compressed.length || a.name.localeCompare(b.name))
const pack = Buffer.concat(entries.map(e => e.compressed))
let offset = 0
const files = entries.map(({compressed, ...item}) => {
  const entry = {...item, offset, length: compressed.length}
  offset += entry.length
  return entry
})
await mkdir(out, {recursive:true})
await writeFile(join(out,'site.pack'),pack)
await writeFile(join(out,'manifest.json'),JSON.stringify({
  version: 1, commit, sha256: createHash('sha256').update(pack).digest('hex'), files,
})+'\n')
console.log(files.length, 'files,', pack.length, 'bytes')
