---
name: Kengwang identity archive
description: Cool gray folios, deep teal and real developer artifacts.
colors:
  bg: "#f2f5f6"
  surface: "#fafcfc"
  surface-2: "#e6edf0"
  ink: "#172a34"
  muted: "#536771"
  accent: "#1c6f78"
  accent-contrast: "#fafcfc"
  accent-wash: "#dfedef"
  line: "#ccd8dc"
  dark-bg: "#141e24"
  dark-surface: "#1a282f"
  dark-surface-2: "#22343d"
  dark-ink: "#e7eff1"
  dark-muted: "#a7bac3"
  dark-accent: "#6ac7d0"
  dark-accent-contrast: "#142a30"
  dark-accent-wash: "#20383f"
  dark-line: "#354c57"
typography:
  display:
    fontFamily: '"Manrope Variable", "PingFang SC", "Microsoft YaHei", sans-serif'
    fontSize: "clamp(60px, 7.6vw, 96px)"
    fontWeight: 750
    lineHeight: 1.1
    letterSpacing: "-.04em"
  headline:
    fontFamily: '"Manrope Variable", "PingFang SC", "Microsoft YaHei", sans-serif'
    fontSize: "clamp(40px, 4.7vw, 62px)"
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: "-.035em"
  section:
    fontFamily: '"Manrope Variable", "PingFang SC", "Microsoft YaHei", sans-serif'
    fontSize: "36px"
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: "-.035em"
  body:
    fontFamily: '"Manrope Variable", "PingFang SC", "Microsoft YaHei", sans-serif'
    fontSize: "15px"
    lineHeight: 1.7
  button:
    fontFamily: '"Manrope Variable", "PingFang SC", "Microsoft YaHei", sans-serif'
    fontSize: "14px"
    fontWeight: 650
    lineHeight: 1.4
  fingerprint:
    fontFamily: '"JetBrains Mono Variable", monospace'
    fontSize: "18px"
    lineHeight: 1.9
rounded:
  control: "8px"
  inset: "12px"
  folio: "16px"
  pill: "999px"
spacing:
  compact: "8px"
  control-gap: "12px"
  item-gap: "16px"
  inset: "24px"
  record: "32px"
  section: "120px"
components:
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.accent-contrast}"
    typography: "{typography.button}"
    rounded: "{rounded.control}"
    padding: "12px 21px"
  button-quiet:
    backgroundColor: "{colors.surface-2}"
    textColor: "{colors.ink}"
    typography: "{typography.button}"
    rounded: "{rounded.control}"
    padding: "12px 21px"
  icon-button:
    rounded: "{rounded.control}"
    width: "38px"
    height: "38px"
  filter-selected:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.accent-contrast}"
    rounded: "{rounded.pill}"
    padding: "8px 17px"
  search-field:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "8px 13px"
    width: "270px"
  key-record:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.folio}"
    padding: "32px"
  key-status:
    backgroundColor: "{colors.accent-wash}"
    textColor: "{colors.accent}"
    rounded: "{rounded.pill}"
    padding: "4px 11px"
  project-tab-selected:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "11px 17px"
---

# Design System: Kengwang identity archive

## Overview

**Creative North Star: "Digital identity archive"**

Cool gray folios hold a real developer's identity, software and public keys. Deep teal marks actions and selected states; generous space and large, tightly spaced names make the archive feel deliberate without adding documentary ornament. The authentic Minecraft avatar and actual project screenshots supply its character.

Compact controls and direct Chinese labels keep browsing practical. Motion opens the identity folio and responds to selection, pointer movement and copying. The same visual roles work in light and dark themes, with reduced motion preserving the content and controls.

**Key Characteristics:**

- Cool neutral surfaces with one teal accent family.
- Manrope headings and Chinese system fallbacks; monospaced fingerprints.
- Rounded folios beside restrained, divided directory rows.
- Real identity and software imagery.
- Direct labels, accessible controls and optional motion.

## Colors

The palette combines cool paper-like surfaces, blue-gray text and a deep teal accent. Frontmatter contains the normative light and dark values; CSS semantic variables switch between those two sets.

### Primary

- **Deep Teal** (`accent`): primary buttons, selected filters, key status, important icons, focus outlines and the wordmark's period.
- **Teal Wash** (`accent-wash`): the public-key invitation and active-key badge background.
- **Action Contrast** (`accent-contrast`): text on filled accent controls.
- **Light Teal** (`dark-accent`): the corresponding accent on dark surfaces, paired with `dark-accent-contrast`.

### Neutral

- **Cool Gray Ground** (`bg`): page canvas and sticky header.
- **Folio White** (`surface`): identity folio, key records, project cards and search fields.
- **Inset Gray** (`surface-2`): project showcase, quiet controls, image grounds and command examples.
- **Blue-Black Ink** (`ink`): main content and headings.
- **Slate Text** (`muted`): supporting descriptions, metadata and inactive navigation.
- **Folio Divider** (`line`): toolbar borders, row separators and secondary-control borders.
- **Dark counterparts** (`dark-bg`, `dark-surface`, `dark-surface-2`, `dark-ink`, `dark-muted`, `dark-accent-wash`, `dark-line`): preserve those roles in the dark palette. System preference applies until a manual light/dark choice overrides it.

**The Semantic Theme Rule.** Use the existing semantic CSS variables for surfaces, text, borders and actions so the complete composition changes theme together.

## Typography

**Display and Body Font:** Manrope Variable with PingFang SC, Microsoft YaHei and sans-serif fallbacks.

**Mono Font:** JetBrains Mono Variable with a monospace fallback.

Manrope gives Latin identity and project names a precise, open shape. Chinese retains familiar system rendering. Fingerprints and command text use the mono face so long technical strings remain distinguishable.

### Hierarchy

- **Display:** the large identity name, with a teal period. At intermediate widths it becomes 76px; on mobile it uses `clamp(55px, 13vw, 78px)`, and at 375px or narrower, 52px.
- **Headline:** directory page titles. On mobile they become 35px with a 1.45 line height.
- **Section:** major home sections. Mobile uses 27px; project card headings range from 27px to 24px and key record headings from 22px to 18px.
- **Body:** the base reading style; descriptions commonly use 13–14px and a 1.9 line height. Supporting labels range from 11–13px according to context.
- **Button:** compact, medium-heavy action text. Key copy controls reduce to 12px while retaining explicit verbs.
- **Fingerprint:** grouped four-character blocks with wrapping anywhere. Mobile reduces to 15px; it remains prominent relative to nearby metadata.

**The Readable Material Rule.** Keep technical material selectable, monospaced and able to wrap; do not clip fingerprints or shrink them to fit a single line.

## Layout

The shared shell is capped at 1200px with 48px desktop side margins. At 1100px or narrower, side margins become 32px; at 767px or narrower they become 20px; at 375px or narrower they become 16px. The sticky header is 76px tall on desktop and 68px on mobile. Navigation remains visible as ordinary links.

Desktop compositions use asymmetry where it clarifies the artifact: identity copy and portrait use a 1.25:1 split; project image and story use 1.65:1; key records sit beside a 280px raw-file column. Project and friend directories use two columns. At the mobile breakpoint these become single columns, the raw-file help follows the records, search fields fill the width and action rows wrap. Project tabs keep their visible labels and keyboard selection.

Spacing is generous between home sections and compact within records. Desktop home sections commonly start 120px apart; mobile section spacing is approximately 70–78px. Key records have 32px padding, reduced to 26px at intermediate widths and 22px on mobile, then 18px on the narrowest screens. Directory content uses divided rows rather than placing every item inside a card.

## Elevation & Depth

Depth combines tonal layering with selective soft shadows. The identity folio and home key specimen float; ordinary key records, directory rows, toolbars and controls stay flat. Thin dividers separate information without simulating a paper texture or inventing document markings.

### Shadow Vocabulary

- **Folio shadow:** `var(--shadow)`, defined as `0 22px 50px -22px #294e6240` in light mode and `0 22px 50px -22px #050f17a0` in dark mode. Used beneath the portrait folio, its middle sheet and the key specimen.
- **Action hover:** `0 8px 16px -9px var(--accent)` on primary buttons.
- **Screenshot lift:** `drop-shadow(0 15px 18px #13323c26)` beneath the home project image.

The portrait's rear sheets rotate to −10° and −5°. Its opening animation runs once on entry; mouse movement adds a restrained spring tilt, reset on pointer exit. Project selection scales the incoming screenshot from .97 to 1 while restoring opacity over .42s. Standard controls transition in roughly .2–.25s, with `cubic-bezier(.16,1,.3,1)` used for the more expressive movement. Reduced motion removes animation, smooth scrolling and decorative hover transforms; pointer tilt is disabled.

## Shapes

Content folios use gently rounded corners (`folio`), compact controls use the smaller `control` radius and friend avatars/inset blocks use `inset`. Pills are reserved for filters and concise key statuses. Screenshots keep their own authentic UI within the surrounding folio. Thin, cool dividers and open rows give directories structure without enclosing every fact.

## Components

### Buttons

Filled teal buttons carry direct route or download actions; quiet buttons carry copying, reset and load-more actions. Both share the control radius, 48px minimum height, inline icon spacing and modest hover lift. Quiet hover uses the divider color; primary hover adds the action shadow. Active state scales to .98. Copy buttons use a 38px minimum height and 9px 13px padding. Busy copying disables the button; successful copying changes the icon and visible label to “已复制”, announces success and resets after 3.5 seconds. Failure exposes a status message with an ordinary raw-file route available nearby.

All focusable controls receive a teal 2px outline with a 5px offset. Search uses a 2px offset on its containing field. Icon controls have accessible names and a tonal hover background; the theme control also has a thin border.

### Navigation

The compact wordmark, three route links and theme switch sit in one sticky header. Inactive links use muted text; the active route uses ink with a teal underline. Mobile removes the separate GitHub shortcut while preserving the three directory links. The theme switch cycles system, light and dark preferences. The first keyboard action reveals the skip link above the page.

### Filters, Search and Status

Directory filter buttons wrap and use a filled teal pill for selection. Their pressed state is exposed through `aria-pressed`. Search is an inset light surface with a visible icon and a programmatic label; its borderless input inherits the current theme. Result counts announce changes politely. Key status pills use the teal wash for active records and neutral tones for historical records, always retaining a text label.

### Cards and Directory Rows

Key records and project screenshot cards use folio corners and the main surface color. Key records are flat and prioritize the fingerprint, followed by algorithm/dates, disclosures and direct actions. Projects without imagery, repository links and friend entries use open, divided rows. Do not manufacture a screenshot or card decoration to fill missing evidence.

### Native Disclosures

Key subkeys, associated identities and provenance use native `details`/`summary` with divided rows and a rotating chevron. Summary text stays concise; fingerprints and hashes wrap inside the revealed content. Disclosure remains usable without a custom widget runtime.

### Project Tabs and Identity Folio

Project tabs sit on the inset gray showcase with a folio-colored selected tab. `tablist`, `tab` and `tabpanel` semantics, roving focus, arrow keys and Home/End support match the visible selection. Desktop places the real screenshot beside its story; mobile stacks them.

The identity folio holds the authentic Minecraft avatar with its handle and GitHub control. Rear sheets and restrained movement provide the signature. The avatar has responsive WebP sources and descriptive alternative text; project screenshots retain their factual descriptions. These assets establish identity without extra slogans or secondary labels.

## Do's and Don'ts

### Do:

- **Do** use semantic theme variables across surfaces and controls.
- **Do** preserve the authentic avatar, actual project screenshots and useful factual descriptions.
- **Do** keep direct Chinese labels, ordinary route links, visible keyboard focus and native disclosures.
- **Do** wrap fingerprints and long technical values, keeping copy and raw-file actions close to the material.
- **Do** keep the responsive single-column layout and honor reduced-motion preferences.

### Don't:

- **Don't** add slogans, filler instructions, decorative eyebrows or redundant secondary labels.
- **Don't** invent certification marks, archive numbers, terminal previews or project evidence.
- **Don't** turn every directory row into a floating card or spread the folio shadow across ordinary records.
- **Don't** make key retrieval or core navigation depend on animation or client-side controls.
