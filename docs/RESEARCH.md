# Research Notes — Communities + Visual Inspiration

Collected before the rebuild (Dec 2026). Purpose: validate the product direction and choose a design language from sites developers already admire.

## Part A — Community signals (what to build)

Method: Hacker News via Algolia Search API, dev.to public API. Reddit blocked automated access (HTTP 403 from Reddit), so Reddit threads are represented indirectly through HN/dev.to posts referencing the same pain points.

| Signal | Evidence (HN / dev.to) | Product decision |
|---|---|---|
| Streak guilt drives churn; anti-streak tools get attention | "I Built a Habit Tracker That Hates Streaks (Open Source)" | Replace hard streak reset with **Momentum + freezes** and a return/resume flow |
| Manual time tracking is abandoned; automatic capture wins | "Show HN: I quit my job and made an automatic time tracker" (136 pts, 91 comments); "CoderMirror – Time tracker for developers with a focus on learning" | **Auto-import GitHub** activity; manual commits only capture *meaning* |
| Git/GitHub gamification resonates with devs | "Git Quest – I turned your GitHub commit history into an idle RPG"; "Commit-checker – GitHub streak tracker and offline TIL and gamified CLI tool"; "GitHub activity widget for habits" | Keep the Git metaphor, **skill levels**, **README widget** |
| Personalized shareable recaps spread | Multiple "Spotify Wrapped for X" launch posts on dev.to / HN | **Weekly Dev Wrapped** card + public share URL |
| Build-in-public and "boring parts of being a developer" content is loved | dev.to top posts: "Nobody Talks About the Boring Parts of Being a Developer" (125 reactions) | **Evidence-backed commits** + public profile as proof, honest tone |
| Private dashboards don't acquire users; public artifacts do | Repeated Show HN pattern: tools with a shareable output (card, widget, recap) get engagement | Public profile `/u/:username`, embeddable SVG, OG images per profile |

Key takeaway: build a **proof-of-progress** product with automatic capture and a shareable artifact, not a manual habit tracker.

## Part B — Visual inspiration (how it should look)

Inspected live homepages (Dec 2026) for actual palette + typography signals, plus well-known type systems of sites developers consistently praise.

| Site | What was observed / known | What we take |
|---|---|---|
| **Linear** (linear.app) | Dominant ink `#08090A`, neutral grays (`#9c9da1`), restrained accent, ultra-tight hierarchy, 1px hairlines | Near-black ink, disciplined grayscale, crisp 1px borders, tight display type |
| **Vercel / Geist** (vercel.com) | Monochrome geometry, monospace metadata (`--font-mono`), grid precision, Geist Sans / Geist Mono | Geist Sans + Geist Mono for body, metadata, hashes, stat labels |
| **Supabase** (supabase.com) | Dark neutral surfaces, signature green `#3ECF8E`, secondary purple, engineering "graph paper" feel | Graph-paper/grid motif, moss-green "committed" state, developer-docs clarity |
| **Resend** (resend.com) | Inter + Commit Mono, monochrome surfaces `#A0A0A0 / #404040 / #EBECED`, premium minimalism | Monospace tech labels, quiet borders, generous whitespace |
| **Raycast** (raycast.com) | Deep navy/violet gradients, vivid accents, glossy cards | Only as a secondary dark-mode accent reference; avoid heavy gradient glitz |
| **Cursor** (cursor.com) | Warm off-white `#EDECEC`, warm stone grays `#D9D5CF / #CAC6BE / #4A443B`, editorial calm | Warm paper canvas + warm ink neutrals instead of cold blue-gray |
| **Planetscale** (planetscale.com) | Sparse, high-contrast, typography-led layout | Editorial whitespace, big type moments |
| **GitHub** | Contribution heatmap, monospace hashes, PR/commit vocabulary | Contribution graph, hash chips, diff-inspired details |

### Chosen aesthetic: "Editorial Commit" (Paper & Ink)

Why: most developer tools are dark + neon. A **warm paper-first editorial** look with **technical mono details**, inspired by Cursor's warm neutrals, Linear's ink discipline, Vercel's type system, and GitHub/Git metaphors, is immediately different from the old app (dark `#0a0c0f` + mint `#6ee7b7` + Syne/DM Sans) and reads as a credible developer journal rather than a game. Dark mode is still first-class, reusing Linear-style near-black surfaces.

The full tokens, fonts, and component rules live in `docs/DESIGN_SYSTEM.md`.
