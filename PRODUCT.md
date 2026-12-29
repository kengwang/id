# Product

<!-- impeccable:product-schema 1 -->

## Platform
web

## Stack
Confirmed: Vue + Nuxt, Bun, static generation for GitHub Pages and Cloudflare Pages.

## Users
Developers, open-source collaborators, and friends discovering Kengwang, his work, public identities and public keys.

## Product Purpose
A Chinese personal homepage with projects, live public GitHub activity, friends and a public-key directory with direct static raw-key URLs.

## Capabilities and Constraints
- Initial content comes from Kengwang's public GitHub profile and blog; no invented projects, friendships, statistics or certifications.
- GitHub activity renders a build snapshot, then refreshes in the visitor's browser with caching and rate-limit handling.
- Public keys come from public sources plus explicit manual configuration, including user-authorized local `.pub` imports. Never read private keys, automatically scan local key stores or publish private material.
- Active SSH authentication keys offer a copyable curl command that fetches the key's static URL and appends to `~/.ssh/authorized_keys` after a successful download; the command is also available in the rendered page and public metadata.
- Public-key types and purposes are extensible, with rotation and history. Raw-key URLs work without JavaScript.
- No runtime backend, database, comment system or friend-submission service.
- Chinese first; preserve original project names.
- Use only the English name Kengwang for the owner in visible content, accessible names, structured data and public profiles.

## Brand Commitments
Kengwang is a software developer. Give the original pixel avatar a tactile 3D counterpart that visitors can rotate and disassemble. Show real project interfaces, GitHub events, fingerprint art and friends. No music-themed site metaphors. Keep light, dark and reduced-motion support.

User refinement: remove slogans, filler instructions and secondary labels. Navigation, grouping and operations should make the layout understandable. Decisions must improve UX, DX and AX together without regressions: share typed content across semantic HTML, public manifests and tests.

## Evidence on Hand
GitHub: https://github.com/kengwang ; profile README: kengwang/kengwang on master. Public friends: https://blog.kengwang.com.cn/links . GPG sources: github.com/kengwang.gpg and the profile repository's Kengwang_0x9ED4CB8A0CF42B18_public.asc. Same primary fingerprint, differing subkey exports.

## Product Principles
Use real work as evidence. Keep the directory easy to maintain. Separate human browsing from machine-readable key files. Make core content available without JavaScript. Never equate a parsed public key with verified personal identity.
