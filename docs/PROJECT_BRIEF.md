# LevelGit — Project Brief

> **Git tracks your code. LevelGit tracks the developer.**

## 1. The Idea in One Paragraph

LevelGit is a **public learning journal that turns developer growth into version-controlled commits**. Instead of another private habit tracker that guilts you for missing a day, LevelGit lets developers log what they learned and shipped as **commits** — each with a short insight, optional evidence (GitHub commit/PR, live URL, snippet), and skill tags. GitHub activity is imported automatically to fill the contribution graph, commits roll up into per-skill levels, and everything compiles into a **shareable public profile** and a **weekly Dev Wrapped** card. It is a proof-of-progress engine for self-taught developers, students, bootcamp grads, and career switchers.

## 2. Problem

- Developer learning tools are either **private trackers** (streaks, to-dos, timers — zero social payoff, high guilt-driven churn) or **noisy social feeds** (no structure, no history).
- Developers returning after a break lose context: "where was I? what was I learning?"
- Self-taught devs and job seekers have no clean, credible way to **show continuous learning** beyond a commit graph or a list of certificates.
- Streak mechanics reset to zero and punish normal life, so users abandon the app entirely.

## 3. Positioning

| Old LevelGit | New LevelGit |
|---|---|
| Private habit tracker | Public, evidence-backed learning journal |
| Streak or nothing | Momentum without shame (freezes, resume points) |
| Manual tasks + timers | GitHub auto-import + manual commits for meaning |
| Local-only localStorage | Supabase-backed accounts, public profiles, RLS |
| Dark neon mint terminal | Editorial "paper & ink" developer aesthetic |

**Category line:** *Version control your growth — in public.*

## 4. Target Audience

1. **Self-taught developers** building structure without a syllabus.
2. **CS / bootcamp students** who want a learning log that doubles as a portfolio.
3. **Job-seeking developers** who need shareable proof of continuous learning.
4. **Build-in-public builders** who already post updates and want a permanent home for them.

## 5. Core Concepts

- **Commit** — the atomic unit. Not a task. A session entry: title, insight (what I learned), built (what I shipped), optional evidence link, skill tags, duration, timestamp. Gets a short display hash (e.g. `a3f9c2`).
- **Evidence** — a real artifact attached to a commit: GitHub commit / PR / repo, deployed URL, gist, or text snippet. Evidence is what makes the journal credible.
- **Skill Tree** — every commit's tags feed per-skill XP / levels. Answers "am I actually getting better at React, DSA, System Design?"
- **Momentum (not Streak)** — active days build momentum; missed days consume **freezes** (earned weekly, max 2–3) instead of zeroing everything. "Welcome back" resume card surfaces your last commit and open path step.
- **Path** — a learning goal broken into milestones (kept from v1, but linked to commits).
- **Focus Session** — timer that ends in a commit composer (kept from v1, now the capture funnel).
- **Wrapped** — auto-generated weekly/monthly digest: commits, focus hours, top skills, busiest day, a standout insight. Downloadable image + shareable link.
- **Public Profile** — `/u/:username`: contribution graph, commit timeline, skill levels, wrapped recap. Opt-in visibility per profile.
- **README Widget** — embeddable SVG card showing current level / momentum / top skills, for GitHub READMEs.

## 6. MVP Scope (v1 rebuild)

Must have:
- Supabase Auth (email magic link + GitHub OAuth), onboarding (username, goal, skills, visibility).
- Commit composer: insight, built, evidence links, tags, duration, mood/energy optional.
- Dashboard: greeting, momentum status, auto-imported GitHub contribution heatmap, today's commits, resume card, quick timer.
- Commit timeline with filters (skill, text, date), edit/delete.
- Focus timer (10/25/50, energy-adaptive suggestion) → ends in commit composer.
- Skills page: levels, XP progress, commit counts, recent commits per skill.
- Learning paths with milestones checkable + link to commits.
- GitHub import: username (or OAuth token) → contribution calendar + public event activity, cached in DB.
- Public profile with visibility controls + weekly Dev Wrapped (view + PNG download + share link).
- Light + dark themes, fully responsive, keyboard accessible.

Later (explicitly out of v1):
- Social follows/likes/comments/leaderboards.
- Teams / study groups / mentors.
- AI-generated summaries or auto-tagging.
- Mobile native app.
- Job board integrations.

## 7. Success Signals

- User creates ≥ 1 commit in first session.
- ≥ 3 commits / week retention for activated users.
- ≥ 20% of users enable a public profile.
- Shared profile / wrapped links produce signups (track referral via `?ref=username`).
- Anti-guilt check: users return after a 7+ day gap at a higher rate than hard-streak baselines.

## 8. Voice & Tone

Confident, technical, warm — a smart senior dev friend, not a drill sergeant. Git metaphors used lightly and accurately. Never shame the user. Examples: "2 commits to main today", "Momentum frozen — resume from `a3f9c2`", "Nothing to commit yet. What did you learn today?"

## 9. Naming & Domain

Keep the name **LevelGit**, handle `levelgit`, routes `/u/:username`, export filenames `levelgit-<username>-wrapped.png`. Existing live instance: `levelgit.vercel.app`.
