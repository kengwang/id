# Project instructions

Use Bun. The application is Nuxt 4 + Vue 3, statically rendered to `.output/public`.

- Start: `bun install --frozen-lockfile`, `bun run dev`.
- Verify: `bun test`, `bun run check`, `bun run generate`.
- Preview the generated site: `bun run preview`.
- Edit profile, project, friend and key registrations in `content/`. Generated public files are rebuilt by `bun run content:build`.
- Keep raw public-key URLs stable. Add a new ID when rotating a key; retain retired records. Validate public material before publishing. Only import local `.pub` files when the user explicitly requests them; never read private keys or commit private keys/tokens. Build scripts must never scan local key stores.
- Offer curl-based authorized_keys commands only for active SSH authentication keys. Fetch the key's static raw URL using the configured origin and base path; stop on failed or empty downloads before touching SSH files. Keep commands in the generated key metadata, with a selectable HTML disclosure and a copy action. Test shell behavior only in a disposable HOME.
- WireGuard raw keys require explicit public provenance; byte parsing cannot distinguish private material.
- Preserve public GitHub snapshots when APIs fail. Tokens are build-time only.
- Keep ordinary links, SSR content, reduced-motion behavior, native disclosures, keyboard controls, dark theme and subpath deployment working.
- Follow `PRODUCT.md`, `DESIGN.md` and `.impeccable/surfaces/`. Remove decorative slogans and redundant labels; retain facts needed to use the site.
- Keep `/site.json`, `/keys/index.json` and `/data/` useful to machine clients alongside the HTML.
