---
name: Doceiro
description: Mercado de colecionáveis artesanais fofos — cottagecore/kawaii aesthetic
colors:
  background: oklch(0.978 0.018 85)
  foreground: oklch(0.28 0.042 32)
  card: oklch(0.993 0.008 88)
  card-foreground: oklch(0.28 0.042 32)
  popover: oklch(0.993 0.008 88)
  popover-foreground: oklch(0.28 0.042 32)
  primary: oklch(0.56 0.12 348)
  primary-foreground: oklch(0.98 0.005 90)
  secondary: oklch(0.72 0.09 155)
  secondary-foreground: oklch(0.24 0.06 148)
  muted: oklch(0.955 0.016 80)
  muted-foreground: oklch(0.52 0.038 32)
  accent: oklch(0.84 0.065 65)
  accent-foreground: oklch(0.30 0.05 48)
  destructive: oklch(0.60 0.18 15)
  destructive-foreground: oklch(0.98 0.005 90)
  border: oklch(0.86 0.024 60 / 0.65)
  input: oklch(0.962 0.012 80)
  ring: oklch(0.56 0.12 348 / 0.45)
typography:
  display:
    fontFamily: "'Lora', Georgia, serif"
    fontSize: "clamp(2.5rem, 5vw, 4rem)"
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: "-0.02em"
    fontStyle: "italic"
  headline:
    fontFamily: "'Lora', Georgia, serif"
    fontSize: "clamp(1.75rem, 3vw, 2.5rem)"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "-0.01em"
    fontStyle: "italic"
  title:
    fontFamily: "'Lora', Georgia, serif"
    fontSize: "1.25rem"
    fontWeight: 600
    lineHeight: 1.3
    fontStyle: "italic"
  body:
    fontFamily: "'Quicksand', system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "'Quicksand', system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 500
    lineHeight: 1.5
    letterSpacing: "0.01em"
rounded:
  sm: "0.5rem"
  md: "0.875rem"
  lg: "1.25rem"
  full: "9999px"
spacing:
  1: "0.25rem"
  2: "0.5rem"
  3: "0.75rem"
  4: "1rem"
  5: "1.25rem"
  6: "1.5rem"
  8: "2rem"
  10: "2.5rem"
  12: "3rem"
  16: "4rem"
components:
  btn-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    rounded: "{rounded.md}"
    padding: "0.75rem 1.5rem"
  btn-primary-hover:
    backgroundColor: "oklch(from {colors.primary} l c h / 1)"
    textColor: "{colors.primary-foreground}"
    rounded: "{rounded.md}"
    padding: "0.75rem 1.5rem"
  btn-outline:
    backgroundColor: "transparent"
    textColor: "{colors.foreground}"
    rounded: "{rounded.md}"
    padding: "0.75rem 1.5rem"
    borderColor: "{colors.border}"
    borderWidth: "1.5px"
  btn-outline-hover:
    backgroundColor: "oklch(from {colors.primary} l c h / 0.06)"
    textColor: "{colors.primary}"
    rounded: "{rounded.md}"
    padding: "0.75rem 1.5rem"
    borderColor: "{colors.primary}"
    borderWidth: "1.5px"
  btn-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.muted-foreground}"
    rounded: "{rounded.md}"
    padding: "0.75rem 1.5rem"
  btn-ghost-hover:
    backgroundColor: "{colors.muted}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.md}"
    padding: "0.75rem 1.5rem"
  btn-secondary:
    backgroundColor: "{colors.secondary}"
    textColor: "{colors.secondary-foreground}"
    rounded: "{rounded.md}"
    padding: "0.75rem 1.5rem"
  card-base:
    backgroundColor: "{colors.card}"
    textColor: "{colors.card-foreground}"
    rounded: "{rounded.md}"
    padding: "1.5rem"
    borderColor: "{colors.border}"
    borderWidth: "1px"
  card-hover:
    backgroundColor: "{colors.card}"
    textColor: "{colors.card-foreground}"
    rounded: "{rounded.md}"
    padding: "1.5rem"
    borderColor: "{colors.border}"
    borderWidth: "1px"
  input-field:
    backgroundColor: "{colors.input}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.md}"
    padding: "0.5rem 0.75rem"
    borderColor: "{colors.border}"
    borderWidth: "1px"
  input-field-focus:
    backgroundColor: "{colors.input}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.md}"
    padding: "0.5rem 0.75rem"
    borderColor: "{colors.primary}"
    borderWidth: "1px"
  badge-new:
    backgroundColor: "oklch(from {colors.primary} l c h / 0.12)"
    textColor: "{colors.primary}"
    rounded: "{rounded.full}"
    padding: "0.25rem 0.5rem"
    borderColor: "oklch(from {colors.primary} l c h / 0.25)"
    borderWidth: "1px"
  badge-popular:
    backgroundColor: "oklch(from {colors.secondary} l c h / 0.15)"
    textColor: "{colors.secondary-foreground}"
    rounded: "{rounded.full}"
    padding: "0.25rem 0.5rem"
    borderColor: "oklch(from {colors.secondary} l c h / 0.3)"
    borderWidth: "1px"
  badge-limited:
    backgroundColor: "oklch(from {colors.accent} l c h / 0.18)"
    textColor: "{colors.accent-foreground}"
    rounded: "{rounded.full}"
    padding: "0.25rem 0.5rem"
    borderColor: "oklch(from {colors.accent} l c h / 0.3)"
    borderWidth: "1px"
  toast-base:
    backgroundColor: "{colors.card}"
    textColor: "{colors.card-foreground}"
    rounded: "{rounded.md}"
    padding: "1rem"
    borderColor: "{colors.border}"
    borderWidth: "1px"
  toast-success:
    backgroundColor: "oklch(0.7 0.15 145 / 0.1)"
    textColor: "{colors.card-foreground}"
    rounded: "{rounded.md}"
    padding: "1rem"
    borderColor: "oklch(0.7 0.15 145 / 0.5)"
    borderWidth: "1px"
---

# Design System: Doceiro

## Overview

**Creative North Star: "The Hand-Stitched Sanctuary"**

Doceiro's visual language is a love letter to the quiet joy of handmade things. It draws from cottagecore's reverence for the domestic and artisanal, and kawaii's tender celebration of softness — but stripped of cloying excess. The result feels like a well-loved sketchbook: paper textures, imperfect edges, colors that recall dried flowers and morning light. Every surface breathes. Nothing shouts.

The system is built on restraint. A single primary accent (dusty rose) carries all interactive weight. Secondary (sage green) and accent (butter yellow) exist only to vary badge states and illustrative moments. Neutrals are warm, yellow-leaning creams — never sterile gray. The radius is generous (14px base) because sharp corners feel industrial; roundness feels human. Shadows are layered, paper-thin, never dramatic — they suggest a sheet lifted by breath, not a card floating in void.

Motion is present but polite: 200–300ms easings with a gentle overshoot on entrance (cubic-bezier(0.22, 1, 0.36, 1)), standard ease-out on exit. Reduced motion is respected globally.

**Key Characteristics:**
- Warm, yellow-leaning neutral palette (butter cream, blush, parchment)
- Single primary accent (dusty rose #E07A8C-ish) — used sparingly, deliberately
- Generous 14px base radius ("coquette radius") on all containers
- Layered paper-shadow vocabulary (ambient + directional + inset highlight)
- Lora italic for display/headlines (romantic, editorial); Quicksand for UI (friendly, legible)
- Subtle paper-grain body background (SVG noise, 3% opacity)
- Animations breathe: fade-slide-up entrance, shimmer skeletons, gentle pulse on badge counts
- Focus rings are primary-colored, 3px offset — visible, never aggressive

## Colors

The palette is intentionally narrow. One primary voice, two supporting harmonies, a full neutral scale. Every color exists in light and dark modes with preserved relationships.

### Primary
- **Dusty Rose** (`oklch(0.56 0.12 348)`): The sole action color. Buttons, links, focus rings, active tab indicators, selection highlights. Used on ≤10% of any screen — its rarity is the point. In dark mode it brightens to `oklch(0.72 0.14 350)` for contrast.

### Secondary
- **Sage Whisper** (`oklch(0.72 0.09 155)`): Badge "popular" variant, secondary button fills, occasional illustrative accents. Never competes with primary. Dark mode: `oklch(0.60 0.10 155)`.

### Tertiary (Accent)
- **Butter Cream** (`oklch(0.84 0.065 65)`): Badge "limited" variant, decorative highlights, empty-state illustrations. Warm, luminous, never used for primary actions. Dark mode: `oklch(0.70 0.085 65)`.

### Neutral
- **Parchment** (`oklch(0.978 0.018 85)`): Page background (light). The warmest near-white in the system.
- **Ink** (`oklch(0.28 0.042 32)`): Primary text (light). Brown-black, never pure black.
- **Card** (`oklch(0.993 0.008 88)`): Surface elevation 1 — cards, sheets, popovers. Slightly lighter than page.
- **Border** (`oklch(0.86 0.024 60 / 0.65)`): Hairline dividers, input strokes, card borders. Semi-transparent for layering.
- **Muted** (`oklch(0.955 0.016 80)`): Input backgrounds, tab list background, skeleton base, disabled states.
- **Muted Foreground** (`oklch(0.52 0.038 32)`): Placeholder text, disabled labels, secondary copy.
- **Ring** (`oklch(0.56 0.12 348 / 0.45)`): Focus rings, hover glows — primary with transparency.

**Named Rules:**
**The One Voice Rule.** Primary accent (Dusty Rose) appears on ≤10% of any viewport. It marks the *next action*, not decoration. If a screen has a primary button, it has no primary links, no primary badges, no primary borders elsewhere.

**The Warmth Mandate.** No neutral token may have a blue or green hue shift. All grays lean yellow (85–90° hue). This includes borders, muted surfaces, and dark-mode elevations. Cool grays are rejected.

## Typography

**Display Font:** Lora (serif, italic for headlines) — Google Fonts, variable weight 400–700
**Body Font:** Quicksand (sans, 400–700) — Google Fonts
**Label/Mono Font:** Quicksand (shared with body, weight 500 for labels)

**Character:** Lora italic brings editorial romance — the flourish of a handwritten note. Quicksand brings approachable geometry — rounded terminals, open counters, friendly without being childish. Together they read like a boutique label: refined but warm.

### Hierarchy
- **Display** (600, clamp(2.5rem, 5vw, 4rem), 1.1, italic): Hero headlines only. One per viewport. Always Lora italic.
- **Headline** (600, clamp(1.75rem, 3vw, 2.5rem), 1.2, italic): Section titles, page headers. Lora italic.
- **Title** (600, 1.25rem, 1.3, italic): Card titles, product names, sheet titles. Lora italic.
- **Body** (400, 1rem, 1.6): All paragraph copy, descriptions, form help text. Quicksand. Max line length 65ch.
- **Label** (500, 0.875rem, 1.5, +0.01em tracking): Input labels, button text, badge text, navigation links. Quicksand.

**Named Rules:**
**The Italic Discipline.** Lora is *only* used italic, *only* for Display/Headline/Title roles. Never upright. Never for body. Quicksand is *never* italic. The pairing works because the roles are mutually exclusive.

## Layout

Mobile-first, fluid, generous. Container max-width 1280px (7xl), padding 1rem mobile / 1.5rem tablet / 2rem desktop. Grid: 1 col <640px, 2 col 640–1024px, 3 col 1024–1280px, 4 col >1280px — always 1.5rem gap (24px). Section vertical rhythm: 3rem (48px) mobile, 4rem (64px) desktop. Header is sticky (72px tall), backdrop-blur, border-bottom at 50% opacity. Sheet/cart panel slides from right, max-width 380px, full height.

**Spacing Scale:** 4px base unit. Steps: 4, 8, 12, 16, 20, 24, 32, 40, 48, 64. Used consistently for padding, gaps, margins. No arbitrary values.

**Named Rules:**
**The Breathing Room Rule.** No content touches a container edge without at least 16px (spacing-4) padding. Cards use 24px (spacing-6). Sheets use 24px. Grids use 24px gap. Density is a choice, not an accident.

## Elevation & Depth

The system uses **tonal layering with paper-thin shadows** — not Material elevation. Three shadow tokens compose every elevated surface:

### Shadow Vocabulary
- **Card Rest** (`var(--shadow-card)`): Three layers — ambient (1px 3px), directional (4px 16px), inset highlight (1px 0). `box-shadow: 0 1px 3px oklch(0.4 0.03 60 / 0.07), 0 4px 16px oklch(0.4 0.03 60 / 0.055), inset 0 1px 0 oklch(1 0 0 / 0.6)`. Default for cards, sheets, popovers.
- **Card Hover** (`var(--shadow-hover)`): Deepens directional layer, keeps inset. `box-shadow: 0 2px 6px oklch(0.4 0.03 60 / 0.1), 0 8px 24px oklch(0.4 0.03 60 / 0.08), inset 0 1px 0 oklch(1 0 0 / 0.6)`. On hover/focus of interactive cards.
- **Sheet/Overlay** (`-4px 0 32px oklch(0 0 0 / 0.12)`): Side-panel shadow, stronger horizontal spread.
- **Toast** (`shadow-lg` + border): `0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)` — standard Tailwind lg, bordered.
- **Focus Glow** (`0 0 0 3px var(--ring)`): Input focus, keyboard navigation. Primary-colored, 3px spread.

Dark mode shadows drop the inset highlight, increase ambient/directional opacity (0.25/0.18).

**Named Rules:**
**The Flat-By-Default Rule.** Surfaces are flat at rest. Shadows appear only as a response to state (hover, elevation, focus) or to distinguish overlapping layers (sheet over page). No persistent drop shadows on static content.

**The Inset Highlight Rule.** Every light-mode elevated surface carries `inset 0 1px 0 oklch(1 0 0 / 0.6)` — a paper-thin top catch light. It is the signature of the system. Dark mode omits it.

## Shapes

**Corner Radius:** Single base token `--radius: 0.875rem` (14px). All containers, buttons, inputs, cards, sheets, badges (full), tabs (calc(var(--radius) - 4px) = 10px) derive from this. No arbitrary radii.

**Borders:** 1px solid `var(--border)` on cards, inputs, sheets. 1.5px on outline buttons. Hairline (0.5px) never used — too fragile at low DPI.

**Form Language:** Rounded rectangles exclusively. No pills (except badges, which are `rounded-full`), no sharp corners, no asymmetric clipping. The 14px radius is the visual anchor — it reads as "soft rectangle" at all scales.

**Named Rules:**
**The Single Radius Rule.** One base radius (14px) governs the entire system. Variants are derived by subtraction (tabs: -4px) or maximization (badges: full). No independent radius tokens.

## Components

### Buttons
**Character:** Tactile, confident, paper-like. Primary lifts on hover (translateY(-1px)), deepens shadow, brightens 8%. Outline shifts border to primary, tints background 6%. Ghost tints background on hover. All 200ms transition.

- **Shape:** 14px radius (var(--radius)), font-medium, 0.875rem base.
- **Sizes:** sm (36px), md (40px), lg (48px), xl (56px), icon (40×40).
- **Primary:** Dusty Rose fill, white text, ambient primary shadow. Hover: brightness 1.08, shadow 0.4, lift -1px.
- **Outline:** Transparent, 1.5px border, foreground text. Hover: primary border, primary text, 6% primary tint.
- **Ghost:** Transparent, muted text. Hover: muted background, foreground text.
- **Secondary:** Sage fill, sage-foreground text. Hover: brightness 1.06.
- **Loading:** Inline spinner, "Carregando...", disabled state.

### Cards / Product Cards
**Character:** Collectible display cases. Aspect-square image area, hover lifts 2px, shadow deepens, image scales 105%, primary glow ring appears.

- **Corner:** 14px (container), 14px top-only on image wrapper.
- **Background:** Card token, border at 65% opacity.
- **Shadow:** Card Rest → Card Hover on interaction.
- **Padding:** 24px content area, 0 image area.
- **Product Card Specifics:** Badge top-left (absolute), sold-out overlay (backdrop-blur), primary glow ring on hover (0 0 20px primary/30%), entrance stagger (50ms × index).

### Inputs / Fields
**Character:** Quiet, paper-textured. Focus = primary border + 3px primary ring (no outline).

- **Shape:** 14px radius, 40px height, 12px horizontal padding.
- **Background:** Input token (near-white warm), border at 65% opacity.
- **Placeholder:** Muted foreground.
- **Focus:** Border → primary, ring 3px primary/45%, no outline.
- **Error:** Border → destructive, ring destructive/45% (not implemented yet).

### Badges
**Character:** Fabric tags. Rounded-full, 12px text, semibold, 8px horizontal / 4px vertical padding. Three semantic variants + sold-out.

- **New:** Primary 12% bg, primary text, primary 25% border.
- **Popular:** Secondary 15% bg, secondary-foreground text, secondary 30% border.
- **Limited:** Accent 18% bg, accent-foreground text, accent 30% border.
- **Sold:** Destructive 15% bg, destructive-foreground text (not in CSS yet — needs addition).

### Navigation (Header)
**Character:** Sticky silk ribbon. 72px tall, backdrop-blur-md, background at 80% opacity, border-bottom at 50% opacity. Logo: Lora italic xl + sparkles icon (primary). Links: label size, muted → foreground on hover. Cart button: ghost icon, primary badge with pulse animation.

### Tabs (Category Filter)
**Character:** Segmented pill bar. Muted background, 14px container radius, 10px trigger radius. Active: card background + subtle shadow + foreground text. Inactive: transparent, muted text → foreground on hover.

### Sheet / Slide Panel (Cart)
**Character:** Right-sliding drawer. Full height, max-width 380px. Card background, left border, -4px 0 32px shadow. 300ms cubic-bezier(0.22, 1, 0.36, 1) slide. Overlay: black/40 + backdrop-blur(2px). Header sticky, footer sticky, content scrolls.

### Toast
**Character:** Gentle notification. Top-right stack, slide-in + fade, 420px max width. Card background, border, shadow-lg. Variants: default (card), destructive (destructive bg), success (green 10% bg + green 50% border). Title: Lora italic semibold. Auto-dismiss with progress bar (not yet implemented).

### Rating
**Character:** Star row. 3 sizes (12/16/20px). Interactive or display. Keyboard accessible (arrows, Enter/Space). Half-star support. Filled = currentColor, unfilled = stroke only.

## Do's and Don'ts

### Do:
- **Do** use Dusty Rose (primary) for exactly one primary action per viewport — the "next step" button.
- **Do** apply the 14px base radius to every container, button, input, sheet, card, tab trigger (derived).
- **Do** layer shadows: ambient + directional + inset highlight on light mode cards.
- **Do** use Lora italic for all Display/Headline/Title roles; Quicksand for everything else.
- **Do** keep neutrals warm (85–90° hue) in both light and dark modes.
- **Do** stagger product card entrances (50ms × index) for collection grids.
- **Do** animate hover states: lift (translateY), shadow deepen, brightness shift — all 200–300ms.
- **Do** respect `prefers-reduced-motion`: disable bounces/pulses, keep fades/slides.
- **Do** use semantic badge variants (new/popular/limited) — never arbitrary colors.
- **Do** provide focus-visible rings (3px primary/45%) on all interactive elements.

### Don't:
- **Don't** use primary accent for decorative elements, borders, dividers, or secondary actions.
- **Don't** introduce cool grays (blue/green hue) in any token — neutrals must stay warm.
- **Don't** use Lora upright or for body copy; don't use Quicksand italic.
- **Don't** create custom radius values — derive from `--radius` or use `rounded-full` for badges only.
- **Don't** use persistent drop shadows on static content — shadows are state-responsive.
- **Don't** exceed 4 columns in product grid; don't reduce gap below 24px.
- **Don't** use pure black (#000) or pure white (#fff) — use Ink and Parchment tokens.
- **Don't** skip the inset highlight on light-mode elevated surfaces — it's the system signature.
- **Don't** use badge colors outside the three semantic variants (+ sold).
- **Don't** hardcode pixel values in components — use spacing scale tokens (4, 8, 12, 16, 20, 24, 32, 40, 48, 64).