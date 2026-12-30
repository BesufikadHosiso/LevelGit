import { test, expect } from '@playwright/test'
import { installMockSupabase, TEST_USER_ID } from './helpers/mockSupabase'

const NOW_ISO = new Date().toISOString()

const continuationCard = (page) =>
  page.locator('section[aria-labelledby="continuation-title"]')

test('continuation card centers the current skill and real path next step', async ({ page }) => {
  await installMockSupabase(page, {
    data: {
      commits: [
        {
          id: 'c1',
          user_id: TEST_USER_ID,
          short_hash: 'a1b2c3d',
          title: 'A very specific latest commit title that should not lead the card',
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
          description: 'Official JS path',
          target_date: null,
          status: 'active',
          template_id: 'javascript',
          template_level: 'beginner',
          updated_at: NOW_ISO,
          path_steps: [
            { id: 'st1', title: 'Grammar', position: 1, done: true, resource_url: null, resource_label: null },
            {
              id: 'st2',
              title: 'Write and compose functions',
              position: 2,
              done: false,
              resource_url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Functions',
              resource_label: 'MDN: Functions guide',
            },
          ],
        },
      ],
      skill_levels: [
        { skill_id: 's1', user_id: TEST_USER_ID, name: 'JavaScript', slug: 'javascript', level: 3, xp: 200, last_committed_at: NOW_ISO },
      ],
    },
  })

  await page.goto('/today')
  const card = continuationCard(page)
  await expect(card).toBeVisible()
  await expect(card.getByRole('heading', { name: 'Continue learning' })).toBeVisible()
  await expect(card.getByText('JavaScript foundations')).toBeVisible()
  await expect(card.getByText('Skill level 3')).toBeVisible()
  await expect(card.getByText('1 of 2 steps completed')).toBeVisible()
  await expect(card.getByRole('progressbar', { name: /JavaScript foundations progress/i })).toHaveAttribute('aria-valuenow', '1')
  await expect(card).not.toContainText('Learning path')
  await expect(card.getByText('Next step')).toBeVisible()
  await expect(card.getByText('Write and compose functions')).toBeVisible()
  await expect(card.getByRole('link', { name: /MDN: Functions guide/ })).toBeVisible()
  await expect(card.getByRole('link', { name: /Continue path/ })).toHaveAttribute('href', '/paths/p1')
  // Single-skill path with same name should not repeat the skill as a separate section.
  await expect(card.getByText('Current skill', { exact: true })).toHaveCount(0)
  await expect(card).not.toContainText('A very specific latest commit title')
  await expect(card).not.toContainText('a1b2c3d')
})

test('continuation card falls back to a standalone skill when no path matches', async ({ page }) => {
  await installMockSupabase(page, {
    data: {
      commits: [
        {
          id: 'c1',
          user_id: TEST_USER_ID,
          short_hash: 'deadbeef',
          title: 'Ownership notes',
          insight: '',
          built: '',
          evidence_url: null,
          evidence_label: null,
          duration_minutes: 20,
          energy: '',
          committed_at: NOW_ISO,
          created_at: NOW_ISO,
          updated_at: NOW_ISO,
          commit_skills: [
            { skill_id: 's2', skills: { id: 's2', name: 'Rust', slug: 'rust' } },
          ],
        },
      ],
      paths: [
        {
          id: 'p2',
          user_id: TEST_USER_ID,
          title: 'SQL joins',
          description: 'Queries across tables',
          status: 'active',
          updated_at: NOW_ISO,
          path_steps: [{ id: 'st1', title: 'Inner joins', position: 1, done: false }],
        },
      ],
      skill_levels: [],
    },
  })

  await page.goto('/today')
  const card = continuationCard(page)
  await expect(card.getByRole('heading', { name: 'Continue learning' })).toBeVisible()
  await expect(card.getByText('Current skill', { exact: true })).toHaveCount(0)
  await expect(card.getByText('Rust', { exact: true })).toBeVisible()
  await expect(card.getByText(/No path is linked to this skill yet/)).toBeVisible()
  await expect(card).not.toContainText('SQL joins')
})

test('continuation card shows an honest empty state with no data', async ({ page }) => {
  await installMockSupabase(page)
  await page.goto('/today')
  const card = continuationCard(page)
  await expect(card.getByText('No skill in progress yet.')).toBeVisible()
  await expect(card.getByRole('link', { name: /Browse paths/ })).toHaveAttribute('href', '/paths')
})
