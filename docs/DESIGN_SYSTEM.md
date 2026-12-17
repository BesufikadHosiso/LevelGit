# Design System — "Editorial Commit"

Paper & ink journal aesthetic with developer-grade technical precision. Warm, calm, credible. Light theme is the default; dark theme is a first-class alternate. Reference quality bar: Linear (discipline), Vercel/Geist (type), Cursor (warm paper), GitHub (Git motifs).

## 1. Design Principles

1. **Paper first, neon never.** Warm off-white canvas, warm near-black ink, one hot accent used sparingly.
2. **Type does the heavy lifting.** Serif display for moments, sans for reading, mono for anything that is data (hashes, dates, stats, labels).
3. **Hairlines over shadows.** Borders `1px` define structure; shadows are subtle and rare.
4. **Git is visible, not gimmicky.** Hashes, commit rows, diff marks, graph paper — used precisely.
5. **Calm celebration.** No confetti storms; a stamp-like success state and a slight accent flash.
6. **Accessible by default.** AA contrast, visible focus rings, `prefers-reduced-motion` respected.

## 2. Color Tokens

Define once as CSS custom properties in `src/index.css` (Tailwind v4 `@theme`), switch theme via `[data-theme="dark"]` on `<html>`. Components must use semantic tokens only (never raw hex).

### Light — "Paper"

| Token | Value | Use |
|---|---|---|
| `--bg` | `#F6F5F1` | App canvas (warm paper) |
| `--surface` | `#FFFFFF` | Cards, sheets, composer |
| `--surface-2` | `#EFEDE6` | Insets, table headers, hover fills |
| `--ink` | `#141413` | Primary text, headings |
| `--muted` | `#6B6A64` | Secondary text, metadata |
| `--faint` | `#A3A19A` | Placeholders, disabled |
| `--border` | `rgba(20,20,19,0.10)` | Hairlines, dividers |
| `--border-strong` | `rgba(20,20,19,0.22)` | Input focus-adjacent, emphasized edges |
| `--accent` | `#E8532B` | Vermilion: primary CTA, active nav, commit stamps, key numbers |
| `--accent-soft` | `#FBE8E1` | Accent tint surfaces, selected rows |
| `--on-accent` | `#FFFFFF` | Text on accent |
| `--indigo` | `#2F4BE0` | Links, skill level bars, secondary highlight |
| `--indigo-soft` | `#E6E9FB` | Indigo tint |
| `--moss` | `#1F7A4D` | Success, "committed" state, positive diff |
| `--moss-soft` | `#E2F2E9` | Moss tint (heatmap low levels) |
| `--amber` | `#C98A1B` | Warnings, freeze state, energy check |
| `--amber-soft` | `#F8EEDB` | Amber tint |
| `--danger` | `#C0392B` | Destructive actions, errors |

### Dark — "Ink"

| Token | Value |
|---|---|
| `--bg` | `#0B0C0E` |
| `--surface` | `#121317` |
| `--surface-2` | `#1A1C21` |
| `--ink` | `#EDEDEA` |
| `--muted` | `#9A9C9F` |
| `--faint` | `#5E626B` |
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
- Today ring: `--accent` 1.5px outline. Freeze day: amber dot overlay.

## 3. Typography

Load via Google Fonts (or Fontsource npm packages for self-hosting — preferred for performance).

| Role | Font | Weight | Notes |
|---|---|---|---|
| Display | **Instrument Serif** | 400 (italic optional) | Hero lines, page titles over 28px, Wrapped cover, empty-state headlines |
| Body / UI | **Geist Sans** | 400 / 500 / 600 | Everything else; tight tracking on headings |
| Mono | **Geist Mono** | 400 / 500 | Hashes, dates, stat numerals, tags, keyboard shortcuts, micro-labels |

Fallbacks: `ui-serif, Georgia, serif` / `ui-sans-serif, system-ui, sans-serif` / `ui-monospace, monospace`.

### Scale (rem)

| Token | Size / Line | Use |
|---|---|---|
| `display-xl` | 4.5 / 1.02, -0.02em | Landing hero (Instrument Serif) |
| `display-lg` | 3 / 1.08, -0.02em | Page hero, Wrapped title |
| `display-md` | 2 / 1.15, -0.01em | Section titles |
| `title` | 1.25 / 1.3, -0.01em | Card titles (Geist Sans 600) |
| `body` | 1 / 1.6 | Reading, commit insights |
| `small` | 0.875 / 1.5 | Metadata |
| `micro` | 0.75 / 1.2, 0.08em uppercase | Mono labels: `TODAY'S COMMITS`, `EVIDENCE`, `MOMENTUM` |

Rules: serif never used for UI labels; mono always uppercase for labels and lowercase for hashes/URLs; max reading width `68ch`.

## 4. Space, Shape, Elevation

- Spacing scale: 4px base → `1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 24` (Tailwind default is fine).
- Radii: inputs/buttons `10px`; cards `16px`; modals `20px`; pills `9999px`; heatmap cells `4px`.
- Borders: default `1px solid var(--border)`; emphasized `1px solid var(--border-strong)`; focus `2px solid var(--accent)` with 2px offset.
- Shadows: light `0 1px 2px rgba(20,20,19,0.04), 0 8px 24px rgba(20,20,19,0.06)` for popovers/modals only. Cards use borders, not shadows.
- Background motif: faint graph-paper grid on hero/public profile (`linear-gradient` lines at 32px, 3% ink opacity), subtle paper grain optional (inline SVG noise ≤ 2% opacity).

## 5. Signature Components

- **Commit row** — monospace hash chip (`a3f9c2` in `--surface-2` with border, accent left tick), title in Geist 600, insight excerpt, tag pills, evidence link icon, relative time in mono muted. Hover: `--surface-2` fill, 120ms.
- **Commit stamp** — rotated `-2deg` outlined badge in `--accent` ("COMMITTED") shown on successful commit; stamp-press animation 180ms.
- **Momentum bar** — 7/30-day strip of squares; frozen days show amber hatch; active days moss/indigo; never red for missed days.
- **Contribution graph** — GitHub-style grid re-colored with moss scale, today ring accent, month + weekday labels in mono micro; tooltip with date, commit count, freeze status.
- **Skill level card** — skill name, `Lv. 4` in mono, indigo progress bar, XP and commit count; level-up state flashes accent.
- **Resume card** — "Pick up where you left off" — last commit hash + insight + next path milestone + one-click "Start 25:00".
- **Wrapped card** — 1080×1350 (4:5) exportable poster: paper background, serif headline "Your week in commits", oversized stat numerals in mono, top skills, mini heatmap, levelgit handle. Downloadable PNG via html-to-image.
- **Buttons** — Primary: accent fill, white text, 10px radius, 40px height (sm 32 / lg 48), 600 weight. Secondary: surface fill + border. Ghost: transparent, hover surface-2. Destructive: danger outline then fill. Focus ring always visible.
- **Inputs** — surface fill, 1px border, 10px radius, mono count/helper, inline error in danger; textarea auto-grow for insight.
- **Tag pill** — mono 12px, `--surface-2` fill, removable × on hover; selected state indigo-soft + indigo text.
- **Nav** — desktop left rail (240px) on paper with hairline right border; active item accent left bar + ink text; mobile bottom tab bar with safe-area padding.
- **Empty states** — Instrument Serif headline + one line of copy + single primary action. Never sad.

## 6. Motion

- Durations: micro 120ms, standard 200ms, entrance 300ms; easing `cubic-bezier(0.2, 0.8, 0.2, 1)`.
- Entrance: fade + 8px rise, stagger 40ms (max 5 items). Page transitions: fade only.
- Respect `prefers-reduced-motion: reduce` → disable transforms/animations.
- No parallax, no infinite decorative loops except subtle timer pulse.

## 7. Iconography

`lucide-react`, 1.75px stroke, sizes 16/18/20/24. Icons inherit text color; accent only for active/primary affordances. Git-specific marks: `GitCommitHorizontal`, `GitBranch`, `GitPullRequest`, `Flame` replaced by a custom momentum mark (three stacked bars) to avoid streak clichés.

## 8. Accessibility & Responsive

- WCAG AA: body text ≥ 4.5:1, large/display ≥ 3:1. Verify accent-on-paper text only at display sizes or use ink for body.
- Hit targets ≥ 40px; mobile bottom nav 56px + safe area.
- Breakpoints: mobile-first; content max width 1200px; dashboard two-column at `lg` (1024px+).
- All interactive elements keyboard reachable, visible focus, `aria-current` on nav, live regions for timer end and toast.
- Public profile and Wrapped must render correctly at 360px wide.

## 9. Do / Don't

Do: warm paper surfaces, serif headlines paired with mono meta labels, hairline grids, generous whitespace, one accent per view, real commit copy.
Don't: pure black on pure white, neon glows/gradients, mint-on-dark, glassmorphism, drop-shadow-heavy cards, red failure states for missed days, more than 2 font families in one component, hardcoded colors.

## 10. Migration from v1

Replace `--color-night/surface/streak/focus/mood` tokens, Syne/DM Sans/JetBrains Mono, green scrollbar, and all hardcoded Tailwind colors (`text-streak`, `bg-night`, etc.) with the semantic tokens above. Old mood picker becomes an optional energy check-in inside the commit composer (amber/indigo tones only).
