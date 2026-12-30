---
name: "Kengwang developer portfolio"
description: "Kengwang’s software, public activity and keys on warm paper with charcoal type and red accents."
colors:
  red: "#e43e28"
  bg: "#f5f4f0"
  surface: "#fffefa"
  surface-2: "#eae9e4"
  ink: "#161615"
  muted: "#646460"
  accent: "#bd301f"
  accent-contrast: "#fffefa"
  accent-wash: "#fae6df"
  line: "#d6d5cf"
  dark-red: "#ff5945"
  dark-bg: "#101010"
  dark-surface: "#1b1b1a"
  dark-surface-2: "#272725"
  dark-ink: "#f2f1ed"
  dark-muted: "#b3b1ab"
  dark-accent: "#ff6953"
  dark-accent-contrast: "#191210"
  dark-accent-wash: "#3c211e"
  dark-line: "#373735"
typography:
  display:
    fontFamily: '"Geist Variable", "PingFang SC", "Microsoft YaHei", sans-serif'
    fontSize: "clamp(64px, 7.48vw, 96px)"
    fontWeight: 765
    lineHeight: 1.08
    letterSpacing: "-.04em"
  headline:
    fontFamily: '"Geist Variable", "PingFang SC", "Microsoft YaHei", sans-serif'
    fontSize: "clamp(40px, 4.7vw, 62px)"
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: "-.035em"
  section:
    fontFamily: '"Geist Variable", "PingFang SC", "Microsoft YaHei", sans-serif'
    fontSize: "clamp(26px, 3vw, 40px)"
    fontWeight: 660
    lineHeight: 1.22
    letterSpacing: "-.035em"
  title:
    fontFamily: '"Geist Variable", "PingFang SC", "Microsoft YaHei", sans-serif'
    fontSize: "clamp(28px, 3.6vw, 54px)"
    fontWeight: 690
    lineHeight: 1.22
    letterSpacing: "-.04em"
  body:
    fontFamily: '"Geist Variable", "PingFang SC", "Microsoft YaHei", sans-serif'
    fontSize: "15px"
    lineHeight: 1.7
  button:
    fontFamily: '"Geist Variable", "PingFang SC", "Microsoft YaHei", sans-serif'
    fontSize: "14px"
    fontWeight: 650
    lineHeight: 1.4
  fingerprint:
    fontFamily: '"JetBrains Mono Variable", monospace'
    fontSize: "18px"
    lineHeight: 1.9
rounded:
  day: "5px"
  control: "8px"
  inset: "12px"
  card: "16px"
  pill: "999px"
spacing:
  compact: "8px"
  control-gap: "12px"
  item-gap: "16px"
  inset: "24px"
  record: "32px"
  section: "clamp(58px, 7vw, 100px)"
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
    rounded: "{rounded.card}"
    padding: "{spacing.record}"
  key-status:
    backgroundColor: "{colors.accent-wash}"
    textColor: "{colors.accent}"
    rounded: "{rounded.pill}"
    padding: "4px 11px"
  project-tab-selected:
    textColor: "{colors.ink}"
  button-quiet-hover:
    backgroundColor: "{colors.line}"
  day-selected:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.accent-contrast}"
    rounded: "{rounded.day}"
    height: "36px"
  navigation-current:
    textColor: "{colors.accent}"
    padding: "16px 0"
  key-status-inactive:
    backgroundColor: "{colors.surface-2}"
    textColor: "{colors.muted}"
    rounded: "{rounded.pill}"
    padding: "4px 11px"
---

# Design System: Kengwang developer portfolio

## Overview

**Creative North Star: "Kengwang’s voxel portrait"**

The pixel KW mark and the original avatar identify Kengwang. A three-dimensional version of the avatar comes apart and turns in place. Its small red cubes echo the punctuation beside the developer’s name.

Warm paper, charcoal type and open space give real software interfaces room to breathe. The GitHub calendar, public fingerprints and friends’ portraits carry the detail. Keep the surrounding Chinese copy short and factual.

**Key Characteristics:**

- Pixel KW mark, voxel portrait and red punctuation.
- Geist headings, Chinese system type and monospaced technical values.
- Real project imagery and dated GitHub events.
- Flat directories with fine dividers and visible actions.

## Colors

### Primary

- **Vermilion** (`red`) marks the KW full stop, name, selected project underline and activity tints.
- **Brick red** (`accent`) carries action text, icons, focus and selected controls. Pair solid fills with `accent-contrast` and active key labels with `accent-wash`.

### Neutral

- **Warm paper** (`bg`) extends under the sticky header. Use `surface` for search fields, key records and project cards with images. Use `surface-2` for inset examples, image backgrounds and quiet controls.
- **Charcoal** (`ink`) carries headings and body text. Use `muted` for supporting facts and `line` for dividers.

**The Theme Rule.** Use semantic CSS variables so system and manual theme changes reach every control. The dark palette pairs warm off-white text with charcoal surfaces and brighter reds.

## Typography

Geist Variable gives the name and project titles compact Latin letterforms. PingFang SC and Microsoft YaHei carry Chinese text. JetBrains Mono Variable distinguishes code, fingerprints and calendar months.

### Hierarchy

- **Display** fits the name on one line. At intermediate widths use `7.7vw`, then `min(15.5vw, 88px)` on mobile.
- **Headline** introduces directories. **Section** marks homepage groups and **Title** identifies the featured project. Let long repository names wrap.
- **Body** carries descriptions. Use quieter text for dates and counts, with tabular numerals in the calendar.
- **Button** labels name the action. Compact copy controls use smaller type (12px).
- **Fingerprint** stays prominent on mobile (15px). Group long hexadecimal fingerprints in fours and preserve the original value for copying.

**The Selectable Text Rule.** Keep fingerprints, checksums and commands selectable and allow wrapping anywhere.

## Layout

Center the page within 1200px. Side gutters step from 48px to 32px, 20px and 16px at 1100px, 767px and 375px respectively. The sticky header shrinks from 84px to 68px on mobile.

The name and portrait occupy nearly equal columns. Below them, pair a narrow introduction (36%) with a wider area for imagery or linked content (60%). Use the fluid section spacing between divided groups. Project and friend directories use two columns. Key records sit beside a raw-file column (280px, then 250px).

At 767px and below, stack the portrait beneath the contacts, project art above its description and the calendar above events. Keep all navigation links visible. Fit project tabs into three columns, then two at 560px. Stack directory columns, stretch search to fit and place raw-file links after the records. Reduce record padding from 32px through 26px and 22px to 18px at the gutter breakpoints.

## Elevation & Depth

The portrait has shaded faces, dashed guides and a soft oval shadow that widens as the parts separate. A faint drop shadow separates an actual screenshot from its tinted background. Keep the header, key records and directory rows flat. A primary button lifts slightly on hover.

## Shapes

Square pixels define the KW mark and voxel edges. Round portraits identify people. Use small corners for controls, medium corners for image wells and command blocks, and larger corners for full key records and project cards. Filters and short key statuses use pills. Thin rules divide open lists.

## Components

### Navigation and controls

Place the KW home link, 项目, 动态, 公钥, 友链 and theme switch in one row. Underline the current directory in red. Keep the skip link and visible keyboard focus (2px outline, 5px offset). Search outlines its container with a closer offset (2px). Wrap filters, expose their pressed state and announce result counts.

### Portrait

Once the main portrait clears the sticky header, a small canvas portrait docks near the viewport edge. Two pixel jets respond to scrolling. A narrow gauge tracks page progress. Drag to either edge or use the arrow keys, then activate to return to the top. Keep the dock away from controls and suppress motion when requested.

The rear KW plate opens a clock, a scannable site URL and a maintenance port. The reset sequence affects only the model. Keep the same avatar on the repairable 404 page. Pair calendar and city views without adding another top-level route. Each key chip uses its fingerprint for the traces, pins and engraving. Keep the full selectable fingerprint and primary actions outside the flip interaction.

Keep the original pixel image visible until the canvas is ready. Drag horizontally or use the left and right arrows to rotate. Home restores the angle. Only the layer button separates or reassembles the parts. Taps on the portrait trigger reactions. Hold the hair to lift the intact head. Shift, two fingers or the scan button reveal the circuit. F2 or a triple click on the KW mark exposes live inspection. Preserve vertical touch scrolling when the lens is off. Keep the basic Canvas 2D renderer available without WebGL 2. Reduced motion removes the entrance and pointer tilt and applies requested changes immediately.

### Projects and friends

Use real project names as tabs with roving focus, arrow keys, Home and End. Mark selection with an accent icon and red underline, switching to accent text on mobile. Contain screenshots without cropping. Use a project-specific illustration when appropriate. In directories, use divided rows for projects without screenshots, repositories and friends. The homepage shows six staggered friend portraits across, then three per row on mobile.

### GitHub activity

Only dates with public events are buttons. Their tint reflects event count. Hover and selection use solid accent. Keep the date and count in the accessible name. Pair the calendar with linked events and a visible update time. Preserve the last snapshot when refresh fails.

### Public keys

Pair fingerprint-derived line art with the key name and a written status. Keep the fingerprint, purpose, algorithm and dates legible. Use native disclosures for subkeys, identities, provenance and eligible SSH authorization commands. Only active SSH authentication keys offer that command.

Use filled buttons for downloads and quiet buttons for copying or clearing filters. Announce copy success, show a manual fallback on failure and retain ordinary links to static raw files. Keep the artwork decorative.

## Do's and Don'ts

- **Do** preserve Chinese labels, original project names and meaningful image alternatives.
- **Do** keep core navigation, key details and downloads usable without JavaScript.
- **Do** respect reduced motion across the portrait, theme changes and hover effects.
- **Don't** add slogans, duplicate labels, invented statistics or simulated terminals.
- **Don't** imply verification with fingerprint art or replace a full fingerprint with its illustration.
