# Design System — "Editorial Commit" (Apple HIG-informed)

Warm paper & ink journal with calm, Apple-like clarity. System color scheme is the default; Light and Dark are first-class equivalents selectable in Settings. Reference quality bar: Apple Human Interface Guidelines (Purpose, Agency, Responsibility, Familiarity, Flexibility, Simplicity, Craft, Delight), Linear/Geist discipline, GitHub Git motifs, and Modern Web Guidance.

## 1. Design Principles

1. **Purpose and simplicity.** Every element earns its place. One clear primary action per view; remove decoration that does not explain the product. No fake dashboards, no graph-paper backdrops on marketing pages, no repeated uppercase eyebrows.
2. **Clarity and hierarchy.** Order content by importance. Section headings are bold Geist Sans; Inter Tight is reserved for the brand wordmark and hero/closing display moments (semibold, tightly tracked, never scattered as colored italics through every heading). Geist Mono is for data only — hashes, URLs, stats, code.
3. **Familiarity and consistency.** Use standard patterns: sticky translucent header, centered marketing sections, side-rail app navigation, consistent cards/buttons/inputs, sentence-case labels. Once a behavior or appearance is established, reuse it everywhere.
4. **Agency and responsibility.** Private by default, public only when the person chooses. Clear feedback, easy recovery from mistakes, no guilt mechanics. Be transparent about what is stored and who can see it.
5. **Flexibility and accessibility.** WCAG AA contrast in light and dark themes, 44px touch targets on coarse pointers, keyboard reachable controls, visible focus, skip links, forced-colors support, reduced-motion respect, and zero horizontal overflow from 320px up.
6. **Craft and delight.** Warm paper surfaces, restrained vermilion accent, generous whitespace, precise typography, and subtle press feedback. Delight comes from clarity and care, not decoration.

## 2. Color Tokens

Define once as CSS custom properties in `src/index.css` (Tailwind v4 `@theme`), switch theme via `[data-theme="dark"]` on `<html>`. Components must use semantic tokens only (never raw hex).

**Color roles (do not mix them):** `accent` = primary actions and focus; `indigo` = links, evidence URLs, skill-level progress; `moss` = success/activity/heatmap; `amber` = freezes/warnings; `danger` = errors/destructive. Never rely on color alone — pair with text, icon, or shape.

### Light — "Paper"

| Token | Value | Use |
|---|---|---|
| `--bg` | `#F6F5F1` | App canvas (warm paper) |
| `--surface` | `#FFFFFF` | Cards, sheets, composer |
| `--surface-2` | `#EFEDE6` | Insets, secondary fills, hover fills |
| `--ink` | `#141413` | Primary text, headings |
| `--muted` | `#5F5E58` | Secondary text, descriptions (≥ 4.9:1 on paper) |
| `--faint` | `#6F6D66` | Placeholders, tertiary hints (≥ 4.5:1 on paper/surface) |
| `--border` | `rgba(20,20,19,0.10)` | Hairlines, dividers |
| `--border-strong` | `rgba(20,20,19,0.22)` | Secondary button borders, emphasized edges |
| `--accent` | `#B93A18` | Vermilion: primary actions, focus rings (5.7:1 with white, 5.2:1 on paper) |
| `--accent-soft` | `#FBE8E1` | Accent tint surfaces, icon wells |
| `--on-accent` | `#FFFFFF` | Text on accent |
| `--indigo` | `#2F4BE0` | Evidence links, skill progress bars |
| `--indigo-soft` | `#E6E9FB` | Indigo tint, selected pills |
| `--moss` | `#1F7A4D` | Success, "committed" state, positive data |
| `--moss-soft` | `#E2F2E9` | Moss tint |
| `--amber` | `#8F5D05` | Freeze/warning text and fills |
| `--amber-soft` | `#F8EEDB` | Amber tint |
| `--danger` | `#C0392B` | Errors, destructive actions |

### Dark — "Ink"

| Token | Value |
|---|---|
| `--bg` | `#0B0C0E` |
| `--surface` | `#121317` |
| `--surface-2` | `#1A1C21` |
| `--ink` | `#EDEDEA` |
| `--muted` | `#9A9C9F` |
| `--faint` | `#8E929B` |
| `--border` | `rgba(237,237,234,0.09)` |
| `--border-strong` | `rgba(237,237,234,0.22)` |
| `--accent` | `#FF6B42` |
| `--accent-soft` | `rgba(255,107,66,0.14)` |
| `--on-accent` | `#141413` |
| `--indigo` | `#7C8CFF` |
| `--indigo-soft` | `rgba(124,140,255,0.14)` |
| `--moss` | `#3ECF8E` |
| `--moss-soft` | `rgba(62,207,142,0.14)` |
| `--amber` | `#E8B04B` |
| `--amber-soft` | `rgba(232,176,75,0.14)` |
| `--danger` | `#F0655A` |

### Contribution heatmap scale (5 steps)

- Light: `#EBE9E2` (0) → `#CDE8D8` → `#8FCCA8` → `#3F9A6B` → `#1F7A4D` (4)
- Dark: `#1A1C21` (0) → `#153A2A` → `#1F6A47` → `#2E9E6C` → `#3ECF8E` (4)
- Today ring: `--accent` 1.5px outline. Freeze day: amber overlay. Never use red for missed days.

## 3. Typography

Self-host via Fontsource: Inter Tight, Geist Sans, Geist Mono.

| Role | Font | Weight | Notes |
|---|---|---|---|
| Brand + display moments | **Inter Tight** | 600 | Wordmark, hero headline, closing CTA headline. Tight tracking; keep emphasis rare. |
| Section headings / UI | **Geist Sans** | 500 / 600 | All section titles, card titles, buttons, body, form labels. Tight tracking on headings. |
| Data | **Geist Mono** | 400 / 500 | Commit hashes, evidence URLs, numeric stats, durations, code. |

Rules:
- **Minimize typefaces.** Geist Sans carries the interface; Inter Tight is a deliberate brand voice, not applied to every heading.
- **Sentence case labels.** No all-caps micro-labels or monospace eyebrow tags in UI; form labels are 14px Geist Sans medium.
- **Sizes in `rem`.** Fluid display/headline sizes use `clamp()` with min/max ≤ 2.5× ratio; inputs use 16px on mobile to avoid zoom. Mono data is never smaller than 12px.
- **Readability:** body 16px+ with 1.5–1.6 line height, paragraphs capped near 65ch, `text-wrap: balance` on headings, `text-wrap: pretty` on body copy, heavy emphasis used sparingly.
- Avoid light font weights.

| Token | Size / Line | Use |
|---|---|---|
| `text-display` | `clamp(2.5rem, 1.35rem + 5vw, 4.5rem)` / 1.04 | Hero and closing Inter Tight display headline |
| `text-headline` | `clamp(1.875rem, 1.45rem + 2vw, 2.75rem)` / 1.12 | Section headings (Geist Sans 600) |
| `title` | 1.125–1.25rem / 1.3 | Card titles, modal titles (Geist Sans 600) |
| `body` | 1rem / 1.5–1.6 | Reading copy, commit insights |
| `small` | 0.875rem / 1.5 | Metadata, form hints/errors |
| `data` | 0.75–0.875rem mono | Hashes, stats, URLs, durations |

## 4. Space, Shape, Elevation

- Spacing scale: 4px base → `1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 24` (Tailwind).
- Radii: inputs/buttons `10px`; cards `16px`; modals `20px`; pills `9999px`; heatmap cells `3–4px`.
- Borders: hairline `1px solid var(--border)`; emphasized `var(--border-strong)`; focus `2px solid var(--accent)` with 2px offset.
- Shadows: cards use hairlines and at most a very subtle `shadow-card`; `shadow-popover` for modals/popovers only. No glow, no heavy elevation.
- Landing structure: centered hero with one primary + one secondary equal-width button pair (stacked full-width on mobile), a single realistic commit specimen, three borderless feature columns with top hairlines, a profile section with a real-feeling preview, a quiet privacy band, one closing primary CTA, and a simple footer.

## 5. Signature Components

- **Buttons** — Primary: accent fill + on-accent text. Secondary: surface fill + border. Ghost: transparent. Sizes: sm 40px / md 44px / lg 48px min-height. Style (not size) distinguishes hierarchy; one to two prominent buttons per view. Press feedback: brightness/background change plus `motion-safe:active:scale-[0.98]`. Focus ring always visible. Labels start with a verb and stay sentence case.
- **Inputs** — surface fill, hairline border, 10px radius, min-height 44px, 16px text, visible focus outline, inline error in danger with `aria-invalid` + `aria-describedby`. Labels are sentence-case sans, never uppercase mono.
- **Commit specimen / row** — mono hash chip, insight title in Geist Sans 600, "What I built" and evidence with a mono URL, skill pills, duration and a moss "Committed" badge (icon + text, not color alone).
- **Tag pill** — sans 12px medium, pill radius, `surface-2` fill; selected state indigo tint + text + `aria-pressed`; removable × has a 44px target on touch or compact inline control.
- **Profile preview / public profile** — avatar initials, name, mono handle, skill bars in indigo with level labels and progressbar semantics, contribution heatmap in moss scale with Less/More legend, commit list with evidence links.
- **Momentum bar / contribution graph** — 7/30-day strip; frozen days amber; active days moss; never red for missed days.
- **Empty states** — Geist Sans semibold title + one line of copy + single action; calm, never sad.
- **Nav** — desktop left rail (240px) with active accent bar; mobile top bar + bottom tab bar with sentence-case labels; header 64px sticky, translucent paper, hairline border. Header links and icon buttons are at least 44px tall.
- **Modal** — native `<dialog>` with `showModal()`, backdrop blur, close button 44px, equal-width actions.
- **Wrapped card** — 1080×1350 (4:5) exportable poster; paper background, Inter Tight display title, mono stat numerals, top skills, mini heatmap, handle.

## 6. Motion

- Purposeful only: feedback transitions (hover, press, focus) 120–200ms, ease `cubic-bezier(0.2, 0.8, 0.2, 1)`. No decorative loops, parallax, or scroll-jacking.
- Never block people on an animation, and keep final states visible.
- Respect reduced motion at the source: opt in with `@media (prefers-reduced-motion: no-preference)` or Tailwind `motion-safe:` rather than globally zeroing every animation/transition. Smooth anchor scrolling and press-scale are opt-in; spinners are `motion-safe:animate-spin`.

## 7. Iconography

`lucide-react`, 1.75px stroke, sizes 16/18/20/24. Icons inherit text color; accent only for primary affordances or semantic highlights. Decorative icons are `aria-hidden`. Pair status colors with an icon or label.

## 8. Accessibility & Responsive

- WCAG AA: token values above are chosen to pass AA for their intended roles in both themes; verify new combinations.
- Hit targets: minimum 44px on coarse pointers (`@media (pointer: coarse)` rule) and 40–48px on desktop; tab bar meets safe-area padding.
- Breakpoints: mobile-first; content max width 1200px; app dashboard two columns at `lg` (1024px+).
- Must render with zero horizontal overflow at 320, 360, 390, 768, 1024, and 1440px. Fix overflow at the source; never mask it with `overflow-x: hidden` on `html`/`body`.
- All interactive elements keyboard reachable, visible focus, `aria-current` via NavLink, skip link at top of every shell, per-route document titles, live regions for timer/toasts, native dialog focus management, forced-colors fallback.

## 9. Do / Don't

**Do:** warm paper surfaces, one accent action per view, bold sans hierarchy, Inter Tight for brand moments, hairlines, generous whitespace, sentence-case copy, real commit content, clear privacy language, calm feedback.

**Don't:** pure black on pure white, neon glows/gradients, glassmorphism, heavy shadows, all-caps micro-labels, repeated italic accent heading fragments, fake dashboard collages, graph-paper marketing backdrops, red missed-day states, more than the three chosen font families, hardcoded colors, `overflow-x: hidden` masking, global animation kill switches.

## 10. Migration from v1

Replace `--color-night/surface/streak/focus/mood` tokens, Syne/DM Sans/JetBrains Mono, green scrollbar, and all hardcoded Tailwind colors (`text-streak`, `bg-night`, etc.) with the semantic tokens above. Old mood picker becomes an optional energy check-in inside the commit composer (amber/indigo tones only).
