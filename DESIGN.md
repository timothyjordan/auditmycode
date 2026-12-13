---
name: AuditMyCode.dev
description: 1986 broadcast videocassette and hazard-clearance visual system for the AuditMyCode codebase audit runbook.
colors:
  broadcast-void: "#0c0d10"
  deck-surface: "#12141b"
  frame-graphite: "#363940"
  frame-bevel: "#545864"
  hazard-yellow: "#f6d619"
  clearance-red: "#e62325"
  clearance-red-hover: "#ff3235"
  louver-mint: "#5ac8be"
  louver-rose: "#d85c94"
  louver-gold: "#e8b84b"
  ink-primary: "#f4f6fa"
  ink-secondary: "#d4d8e1"
  ink-muted: "#94a3b8"
  knockout-white: "#ffffff"
typography:
  poster-display:
    fontFamily: "\"Chakra Petch\", \"Arial Black\", Impact, ui-sans-serif, system-ui, sans-serif"
    fontSize: "3rem"
    fontWeight: 800
    lineHeight: 0.94
    letterSpacing: "0.04em"
  banner-display:
    fontFamily: "\"Chakra Petch\", \"Arial Black\", Impact, ui-sans-serif, system-ui, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 800
    lineHeight: 1.05
    letterSpacing: "0.02em"
  section-heading:
    fontFamily: "\"Chakra Petch\", \"Space Grotesk\", ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "0.02em"
  body:
    fontFamily: "\"IBM Plex Sans\", \"Hanken Grotesk\", ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.65
    letterSpacing: "0em"
  mono:
    fontFamily: "\"JetBrains Mono\", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace"
    fontSize: "0.875rem"
    fontWeight: 500
    lineHeight: 1.5
    letterSpacing: "0.02em"
rounded:
  none: "0px"
  xs: "2px"
  sm: "4px"
  md: "8px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "40px"
  2xl: "64px"
components:
  button-copy-primary:
    backgroundColor: "{colors.clearance-red}"
    textColor: "{colors.knockout-white}"
    rounded: "{rounded.xs}"
    padding: "4px 10px"
  button-copy-primary-hover:
    backgroundColor: "{colors.clearance-red-hover}"
  button-copy-secondary:
    backgroundColor: "#272a34"
    textColor: "{colors.ink-primary}"
    rounded: "{rounded.xs}"
    padding: "4px 10px"
  hazard-wordmark:
    backgroundColor: "{colors.knockout-white}"
    textColor: "{colors.clearance-red}"
    rounded: "{rounded.xs}"
    padding: "2px 8px"
  card-surface:
    backgroundColor: "{colors.deck-surface}"
    textColor: "{colors.ink-primary}"
    rounded: "{rounded.md}"
    padding: "20px"
---

<!-- SEED: established with the user from the approved A+C visual prototype before site implementation; refresh via `/impeccable document` once `site/` is built to generate `.impeccable/design.json` from rendered tokens. -->

# Design System: AuditMyCode.dev

## Overview

**Creative North Star: "1986 Broadcast Clearance Tape"**

AuditMyCode.dev draws from 1985 to 1987 *Max Headroom* broadcast packaging and videocassette cover design without ever depicting a character, face, sunglasses, or avatar. Instead of a talking head, the graphic architecture itself carries the personality: a three-plane perspective louver corridor (rose-pink left wall, mint-teal right wall, warm gold floor beams), a slightly tilted dark-graphite picture-frame bezel holding the real Quick Start workflow, and a yellow-and-black diagonal parking-clearance hazard bar stamped with bold clearance-red typography.

The visual world respects the visitor's mode. On the landing page (`Persuade` mode), the hero commits fully to the 1986 videocassette poster composition and deliberate analog VHS artifacts (subtle scanlines, slow tracking-bar glide, occasional horizontal beam-slice tear, two-frame copy stutter). On `/how-it-works` (`Read` mode) and below-the-fold reference sections, the world stays in the frame (top hazard trim, navbar lockup, section rules, palette, and mono labels) while the reading column stays completely calm, sharp, and free of animated overlays.

This palette deliberately differentiates AuditMyCode.dev from sibling sites `testbotpro.dev` (deep aubergine, hot magenta, neon cyan) and `ghostrail.dev` (nocturnal navy, warm timber, lantern brass) by anchoring on matte broadcast charcoal, parking-clearance yellow, signal red, and dusty 1986 analog-video phosphors.

**Key Characteristics:**
- Zero avatar or mascot face; architectural broadcast geometry and hardware trim carry the entire theme.
- Signature yellow-and-black diagonal hazard stripes (`-52deg`) paired with crisp white knockout boxes and bold red camel-case type (`AuditMyCode`, `AuditMyCode.dev`).
- Deliberate, bounded VHS glitches with a visible navbar `TRACKING` control and automatic `prefers-reduced-motion` compliance.
- Crisp split between expressive `Persuade` hero and calm `Read` documentation columns.

## Colors

Dusty 1986 analog-video phosphors and high-visibility clearance warnings set against matte broadcast charcoal.

### Primary
- **Hazard Yellow** (`#f6d619`): Diagonal clearance stripe bars, top edge trim, `ALMOST-YOLO` active toggle state, and key headline emphasis.
- **Clearance Red** (`#e62325`, hover `#ff3235`): Primary brand lettering inside white knockout boxes (`AuditMyCode`, `AuditMyCode.dev`), geometric `/>` favicon mark, primary `COPY` CTA, and `STOPS BEFORE MERGE` / `CRITICAL` badges.

### Secondary
- **Louver Mint** (`#5ac8be`): Top-left stacked poster display (`AUDIT / YOUR / CODE`), right-wall perspective louvers, `READ-ONLY` mode indicator, and confirmed/safe status cues.
- **Louver Rose** (`#d85c94`): Left-wall perspective louvers and subtle secondary accent in static VHS trim and refuted-finding contrast cues.
- **Louver Gold** (`#e8b84b`): Radiating floor perspective beams and the uniform six-stage billing-block strip (`00 PRE-SCAN` through `05 HUMAN GATE`).

### Neutral
- **Broadcast Void** (`#0c0d10`): Primary page ground across all routes.
- **Deck Surface** (`#12141b`): Elevated card, callout, and code-container background below the fold.
- **Frame Graphite** (`#363940`) & **Frame Bevel** (`#545864`): The 10px architectural picture-frame border enclosing the tilted hero window.
- **Primary Ink** (`#f4f6fa`), **Secondary Ink** (`#d4d8e1`), **Muted Ink** (`#94a3b8`): High-contrast reading hierarchy on dark charcoal surfaces.
- **Knockout White** (`#ffffff`): Crisp backing box behind red typography inside hazard stripe frames.

### Named Rules
**The Clearance Salience Rule.** Reserve the yellow-and-black diagonal hazard stripe container for brand lockups (`AuditMyCode`, `AuditMyCode.dev`), the 10px top page trim, and high-salience safety/warning badges (`STOPS BEFORE MERGE`, `CRITICAL`, `ALMOST-YOLO`). Never wrap ordinary UI cards or body buttons in hazard stripes.

**The Calm Column Rule.** Scanlines, tracking sweeps, chroma text-shadow, and canvas motion belong strictly inside the landing hero and explicit visual dividers. Never render animated overlays or chromatic aberration over reading paragraphs, documentation tables, or runnable CLI commands.

## Typography

**Display Font:** Self-hosted `Chakra Petch` (Bold/ExtraBold, fallback `"Arial Black", Impact, sans-serif`) for angular, architectural 1980s broadcast display geometry.
**Body Font:** Self-hosted `IBM Plex Sans` (Regular/Medium/SemiBold, fallback `ui-sans-serif, system-ui, sans-serif`) for technical clarity and sustained reading comfort on `/how-it-works`.
**Mono Font:** Self-hosted `JetBrains Mono` (Regular/Medium/Bold, fallback `ui-monospace, monospace`) for CLI snippets, stage indices, version badges, and agent file references.

### Hierarchy
- **Poster Display (`AUDIT / YOUR / CODE`):** `Chakra Petch` 800, `clamp(2.5rem, 6vw, 3.75rem)`, line-height `0.92`, tracking `0.04em`, uppercase, Louver Mint (`#5ac8be`) with subtle analog chroma offset in hero only.
- **Hazard Banner Wordmark (`AuditMyCode.dev`):** `Chakra Petch` 800, `clamp(1.75rem, 4.5vw, 2.5rem)`, line-height `1.05`, tracking `0.02em`, camel case (`AuditMyCode.dev`), Clearance Red (`#e62325`) on Knockout White (`#ffffff`).
- **Frame Headline (`DEEP CODEBASE AUDIT`):** `Chakra Petch` 700, `clamp(1.25rem, 2.5vw, 1.625rem)`, line-height `1.15`, uppercase.
- **Section Headings (H2 / H3):** `Chakra Petch` 700, `1.5rem` / `1.125rem`, sentence case on `/how-it-works` per `tjwrite` docs conventions.
- **Body Copy:** `IBM Plex Sans` 400, `1rem` (16px), line-height `1.65`, measure capped at `68ch` on documentation pages.
- **Mono Labels & CLI:** `JetBrains Mono` 500, `0.8125rem` to `0.875rem`, tabular numerals for stage numbers (`00` to `06`) and version tags (`v0.1.0 · ALPHA`).

## Layout

- **Container width:** `max-width: 1120px` centered with `16px` mobile / `32px` desktop horizontal padding for landing sections; `max-width: 780px` reading column (with optional sticky desktop ToC rail inside `1120px` outer grid) on `/how-it-works`.
- **Hero grid:** 12-column desktop layout (`md:grid-cols-12`) pairing the stacked `AUDIT / YOUR / CODE` poster display on the left (4 columns, top-aligned) with the tilted graphite frame window on the right (8 columns), anchored underneath by the full-bleed canted yellow-and-black hazard banner (`-1.5deg`) and the centered uniform gold six-stage strip.
- **Breakpoints:** Mobile-first `< 640px` (stacked hero, compact navbar wrap), `640px` (`sm`), `768px` (`md`, two-column hero and contrast cards), `1024px` (`lg`, desktop doc ToC rail).
- **Spacing rhythm:** 8px base unit (`8 / 16 / 24 / 40 / 64px`) with clear vertical breathing room between the hero poster band and below-the-fold technical sections.

## Elevation & Depth

Tactile broadcast hardware depth rather than soft SaaS blur shadows.

- **Tilted Graphite Frame:** Structural dark bezel (`10px solid #363940`, inner hairline `inset 0 0 0 2px #545864`, deep drop shadow `0 22px 48px rgba(0, 0, 0, 0.88)`) rotated `-1.8deg` on desktop (`0deg` on narrow mobile screens to avoid horizontal clipping).
- **Hazard Knockout Plaque:** Crisp hard-offset print shadow (`4px 4px 0 #111216`) tying back to 1986 screen-printed videocassette graphics.
- **Below-the-Fold Cards:** Flat tonal separation (`#12141b` surface on `#0c0d10` ground with crisp `1px solid rgba(255, 255, 255, 0.14)` borders).

## Shapes

- **Crisp architectural corners:** `2px` to `4px` radii on buttons, plaques, badges, and tilted bezel; `8px` maximum on content cards. Avoid pill-heavy consumer rounding except on tiny status dots.
- **Diagonal stripe geometry:** Hazard stripes consistently angled at `-52deg` (`#f6d619` and `#111216`) across top trim, navbar lockup, hero banner, badges, and favicons.
- **Static bottom VHS trim:** A `6px` horizontal multi-color analog bar (gold, mint, charcoal, rose) sits flush and **completely static** along the bottom edge of the hero section (no horizontal wiggle).

## Components

- **Top Navigation Bar:** Sticky dark translucent header (`rgba(12, 13, 16, 0.82)` with subtle blur) directly under the 10px top hazard trim. Left: `AuditMyCode` hazard-stripe + white-knockout + red-text lockup linking to `/`. Right: `How It Works` link (`/how-it-works`), GitHub link with inline GitHub mark (`timothyjordan/auditmycode`), `v0.1.0 · ALPHA` mono badge, and compact `TRACKING` toggle button (`aria-pressed`).
- **Tilted Hero Quick Start Frame:** Contains `DEEP CODEBASE AUDIT` headline, one-paragraph runbook summary, segmented `READ-ONLY` / `ALMOST-YOLO` tab switcher (`role="tablist"`), and two copyable command rows:
  1. `1 · Install skill`: fixed command (`npx skills add timothyjordan/auditmycode --skill auditmycode`) with secondary `COPY` button.
  2. `2 · Give to your coding agent`: toggles between `/auditmycode` (mint border/text, `strictly read-only · stops at report`) and `/auditmycode almost-yolo` (hazard-yellow border/text, `fixes to green PRs · stops before merge`) with primary red `COPY` button (`CO-CO-COPIED!` two-frame stutter when motion is enabled).
- **Slashed Hazard Banner:** Full-bleed `-1.5deg` yellow-and-black hazard bar framing the white knockout `AuditMyCode.dev` plaque.
- **Uniform 6-Stage Strip:** Centered single-row/wrapping mono flow (`00 PRE-SCAN -> 01 LEDGER -> 02 HUNTERS -> 03 REFUTE-OR-PROMOTE -> 04 REPORT -> 05 HUMAN GATE`) set uniformly in Louver Gold (`#e8b84b`) with identical weight across every stage.
- **Signature Favicon (`favicon.svg`):** Rounded square hazard-stripe background, centered white knockout plaque, bold Clearance Red `/>` geometric mark (legible at 16px, 32px, and 64px with zero miniature letters).
- **Site Footer:** Compact multi-column footer containing `Apache-2.0` license link, GitHub repo link, and a dedicated **For Agents** section linking `/llms.txt` and `/sitemap.md` (plus `/sitemap.xml` discovery in `<head>`).

## Do's and Don'ts

### Do:
- **Do** use camel case `AuditMyCode` in the navbar lockup and `AuditMyCode.dev` in the hero hazard banner.
- **Do** keep the 6-stage hero strip uniform in Louver Gold (`#e8b84b`) with identical weight on every stage.
- **Do** keep the bottom `6px` VHS head-switch color strip strictly static (no horizontal wiggle).
- **Do** keep `1 · Install skill` unchanged when toggling between `READ-ONLY` and `ALMOST-YOLO`, swapping only `2 · Give to your coding agent`.
- **Do** disable all canvas animation, tracking sweeps, static flashes, and copy stutter when `prefers-reduced-motion: reduce` is active or when the user toggles `TRACKING` off.
- **Do** keep `/how-it-works` in `Read` mode with calm typography, 68ch max measure, and plain Markdown mirrors.

### Don't:
- **Don't** include any Max Headroom face, portrait, sunglasses, silhouette, or avatar anywhere on the site.
- **Don't** abbreviate the brand mark to `AMC` in the navbar or favicon.
- **Don't** use `NEVER AUTO-MERGES`; use `STOPS BEFORE MERGE` consistently.
- **Don't** put `6 Stages`, `Almost-Yolo`, or `For Agents` links in the top navigation bar.
- **Don't** add `"NOW ON NPX SKILLS"` or redundant corner OSD badges (`PLAY ► SP`, `ZERO AVATAR`) to the hero.
- **Don't** use em-dashes (`—`) or spaced hyphen substitutes (` - `) in site copy or documentation.
