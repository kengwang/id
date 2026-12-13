export default defineNitroPlugin(nitro => {
  nitro.hooks.hook('render:html', html => {
    html.bodyPrepend.unshift('<!-- THESIS: A developer identity archive opens into real work, keys and friends. OWN-WORLD: Cool gray folios, deep teal, Manrope, portrait folio, compact rounded controls. STORY: Meet Kengwang, explore software, retrieve public keys. FIRST VIEWPORT: Large name left, portrait folio right, three archive entrances below. FORM: User-pinned digital identity archive; seed user-pinned-digital-identity. SIGNATURE: Folio opening, pointer tilt, project transitions, copy feedback. FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, and DESIGN.md -->')
  })
})
