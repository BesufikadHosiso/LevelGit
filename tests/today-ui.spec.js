import { test, expect } from '@playwright/test'
import { installMockSupabase, SAMPLE_PROFILE, TEST_USER_ID } from './helpers/mockSupabase'

const momentumCard = (page) => page.locator('section[aria-labelledby="momentum-title"]')
const todaySection = (page) => page.locator('section[aria-labelledby="today-commits-heading"]')
const focusCard = (page) => page.locator('section[aria-labelledby="live-focus-title"]')
const continuationCard = (page) => page.locator('section[aria-labelledby="continuation-title"]')

const FIXED_NOW = new Date('2026-12-30T02:00:00Z')

async function setupToday(page, { timeZone = 'UTC', data = {} } = {}) {
  await installMockSupabase(page, {
    data: {
      profiles: [{ ...SAMPLE_PROFILE, timezone: timeZone }],
      ...data,
    },
  })
  await page.clock.setFixedTime(FIXED_NOW)
  await page.goto('/today')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
}

test('today empty state opens the commit composer and restores focus to its button', async ({ page }) => {
  await setupToday(page)
  const section = todaySection(page)
  const emptyButton = section.getByRole('button', { name: 'Log commit' })
  await expect(emptyButton).toBeVisible()
  await expect(emptyButton).toHaveClass(/bg-surface/)
  await expect(section).not.toContainText('Use the Log a commit button at the top of this page.')
  await expect(section.getByText('Nothing committed yet today.')).toBeVisible()
  await expect(section.getByText("What did you learn? Write it down while it's fresh.")).toBeVisible()

  await emptyButton.click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.getByRole('button', { name: 'Close commit composer' }).click()
  await expect(page.getByRole('dialog')).toBeHidden()
  await expect(emptyButton).toBeFocused()
})

test('top commit button is the only primary button and has a two-word label', async ({ page }) => {
  await setupToday(page)
  const topButton = page.getByRole('button', { name: 'Log commit' }).first()
  await expect(topButton).toBeVisible()
  await expect(topButton).toHaveClass(/bg-accent/)
  await expect(page.getByRole('button', { name: 'Log a commit' })).toHaveCount(0)

  const labels = await page.locator('button').allInnerTexts()
  for (const label of labels) {
    expect(label.trim().split(/\s+/).length).toBeLessThanOrEqual(2)
  }
})

test('momentum shows the week across two years, upcoming days and no current streak stat', async ({ page }) => {
  await setupToday(page)
  const card = momentumCard(page)
  await expect(card.getByText('Dec 2026 – Jan 2027')).toBeVisible()
  await expect(card).not.toContainText('Current streak')
  await expect(card.getByText('Best streak')).toBeVisible()
  await expect(card.getByText('Freezes left')).toBeVisible()

  const labelSize = await card.locator('.momentum-stat-label').first().evaluate(
    (el) => parseFloat(getComputedStyle(el).fontSize),
  )
  expect(labelSize).toBeGreaterThanOrEqual(12)

  // Wed Dec 30 is today; Thu Dec 31 – Sun Jan 3 are upcoming.
  for (const day of ['31', '1', '2', '3']) {
    await expect(card.locator('.momentum-date--upcoming').getByText(day, { exact: true })).toBeVisible()
  }
  await expect(card.getByText(/Friday Jan 1: Upcoming/)).toBeVisible()
  await expect(card.locator('.momentum-date--today')).toHaveText('30')
  await expect(card.locator('.momentum-date--upcoming')).toHaveCount(4)
  await expect(card.getByRole('list', { name: 'Activity this week' }).getByRole('listitem').filter({ hasText: /Upcoming/ })).toHaveCount(4)
})

test('today respects the profile timezone for the activity week', async ({ page }) => {
  // 2026-12-30T02:00Z is still Dec 29 in Los Angeles.
  await setupToday(page, { timeZone: 'America/Los_Angeles' })
  const card = momentumCard(page)
  await expect(card.locator('.momentum-date--today')).toHaveText('29')
  await expect(card.locator('.momentum-date--upcoming')).toHaveCount(5)
  await expect(card.getByText('Dec 2026 – Jan 2027')).toBeVisible()
})

test('quick focus shows duration and Start focus only, and keeps the saved energy choice', async ({ page }) => {
  await page.addInitScript(() => {
    window.localStorage.setItem(
      'levelgit.focus.prefs',
      JSON.stringify({ energy: 'high', minutes: 50, lastTotalMs: 50 * 60 * 1000 }),
    )
  })
  await setupToday(page)
  const card = focusCard(page)
  await expect(card.getByRole('heading', { name: 'Quick focus' })).toBeVisible()
  await expect(card).not.toContainText('Pick a block and start here')
  await expect(card.getByRole('group', { name: 'Energy' })).toHaveCount(0)
  await expect(card.getByText('Duration')).toBeVisible()
  const startButton = card.getByRole('button', { name: 'Start focus' })
  await expect(startButton).toBeVisible()
  await expect(startButton).toHaveClass(/bg-surface/)

  const link = card.getByRole('link', { name: /Custom time & alerts/ })
  await expect(link).toBeVisible()
  await expect(link.locator('svg.lucide-arrow-right')).toBeVisible()
  await expect(link.locator('svg.lucide-external-link')).toHaveCount(0)

  await card.getByText('10 min', { exact: true }).click()
  await startButton.click()
  await expect(card.getByRole('heading', { name: 'Focus running' })).toBeVisible()
  const savedPrefs = await page.evaluate(() =>
    JSON.parse(window.localStorage.getItem('levelgit.focus.prefs')),
  )
  expect(savedPrefs.energy).toBe('high')
  expect(savedPrefs.minutes).toBe(10)
  const timer = await page.evaluate(() =>
    JSON.parse(window.localStorage.getItem('levelgit.focus.timer')),
  )
  expect(timer.energy).toBe('high')
})

test('continue learning keeps one heading and no path-type labels', async ({ page }) => {
  const NOW_ISO = FIXED_NOW.toISOString()
  await setupToday(page, {
    data: {
      commits: [
        {
          id: 'c1',
          user_id: TEST_USER_ID,
          short_hash: 'a1b2c3d',
          title: 'A commit',
          insight: 'Notes',
          built: '',
          evidence_url: null,
          evidence_label: null,
          duration_minutes: 25,
          energy: 'medium',
          committed_at: NOW_ISO,
          created_at: NOW_ISO,
          updated_at: NOW_ISO,
          commit_skills: [
            { skill_id: 's1', skills: { id: 's1', name: 'JavaScript', slug: 'javascript' } },
          ],
        },
      ],
      paths: [
        {
          id: 'p1',
          user_id: TEST_USER_ID,
          title: 'JavaScript foundations',
          status: 'active',
          updated_at: NOW_ISO,
          path_steps: [
            { id: 'st1', title: 'Grammar', position: 1, done: true },
            { id: 'st2', title: 'Write functions', position: 2, done: false },
          ],
        },
      ],
      skill_levels: [
        {
          skill_id: 's1',
          user_id: TEST_USER_ID,
          name: 'JavaScript',
          slug: 'javascript',
          level: 3,
          xp: 200,
          last_committed_at: NOW_ISO,
        },
      ],
    },
  })
  const card = continuationCard(page)
  await expect(card.getByRole('heading', { name: 'Continue learning' })).toBeVisible()
  await expect(card.locator('h2, h3')).toHaveCount(1)
  await expect(card).not.toContainText('Single-skill learning path')
  await expect(card).not.toContainText('Learning path')
  await expect(card.getByText('JavaScript foundations')).toBeVisible()
  await expect(card.getByText('Skill level 3')).toBeVisible()
  await expect(card.getByText('1 of 2 steps completed')).toBeVisible()
  await expect(card.getByText('Next step')).toBeVisible()
  await expect(card.getByRole('link', { name: /Continue path/ })).toBeVisible()
})
