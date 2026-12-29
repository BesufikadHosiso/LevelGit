import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import {
  assertNoHorizontalOverflow,
  installMockSupabase,
  SUPABASE_ORIGIN,
} from './helpers/mockSupabase'

const NEW_USER_PROFILE = {
  id: '11111111-1111-4111-8111-111111111111',
  username: '',
  display_name: '',
  goal: '',
  is_public: false,
  onboarded: false,
  total_xp: 0,
  level: 1,
  freezes: 0,
  best_run: 0,
  created_at: '2026-01-01T00:00:00Z',
}

async function openOnboarding(page, { profile = { ...NEW_USER_PROFILE }, onWrite } = {}) {
  await installMockSupabase(page, {
    data: { profiles: [profile], skills: [] },
    onPost: (table, body) => {
      // The static mock does not persist writes; mirror profile updates so the
      // refreshed session can reach /today after onboarding completes.
      if (table === 'profiles') Object.assign(profile, body)
      onWrite?.(table, body)
    },
  })
  await page.goto('/onboarding')
  await expect(page.getByRole('heading', { name: 'Your growth starts here.' })).toBeVisible()
}

test('onboarding has no horizontal overflow from 320px up', async ({ page }) => {
  await openOnboarding(page)
  for (const width of [320, 375, 390, 430, 768, 1024, 1440, 1920]) {
    await assertNoHorizontalOverflow(page, width, 900)
  }
})

test('onboarding has no serious accessibility violations', async ({ page }) => {
  await openOnboarding(page)
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze()
  expect(results.violations).toEqual([])
})

test('onboarding validates, manages skills, saves privacy, and redirects', async ({ page }) => {
  const writes = []
  await openOnboarding(page, { onWrite: (table, body) => writes.push({ table, body }) })

  const submit = page.getByRole('button', { name: 'Create my profile' })
  await expect(submit).toBeDisabled()

  const username = page.getByRole('textbox', { name: 'Username' })
  await username.fill('ab')
  await username.blur()
  await expect(page.getByText('At least 3 characters.')).toBeVisible()
  await expect(submit).toBeDisabled()

  await username.fill('Ada_Dev')
  await username.blur()
  await expect(submit).toBeEnabled()

  await page.getByRole('textbox', { name: /How should we call you/ }).fill('Ada Lovelace')
  await page.getByRole('button', { name: 'Become a full-stack developer.' }).click()

  const skillInput = page.getByRole('textbox', { name: 'Add a skill' })
  await skillInput.fill('TypeScript')
  await skillInput.press('Enter')
  await skillInput.fill('Rust')
  await page.getByRole('button', { name: 'Add', exact: true }).click()
  await page.getByRole('button', { name: 'React', exact: true }).click()
  await skillInput.fill('typescript')
  await skillInput.press('Enter')
  await expect(page.locator('button[aria-label^="Remove "]')).toHaveCount(3)

  await page.getByRole('button', { name: 'Remove Rust' }).click()
  await expect(page.locator('button[aria-label^="Remove "]')).toHaveCount(2)

  await page.getByText('Anyone with your profile link can see your commits, skills, and progress.').click()
  await expect(page.getByRole('radio', { name: /Public/ })).toBeChecked()

  await submit.click()
  await expect(page).toHaveURL(/\/today$/)

  expect(writes[0]).toMatchObject({
    table: 'profiles',
    body: {
      username: 'ada_dev',
      display_name: 'Ada Lovelace',
      goal: 'Become a full-stack developer.',
      is_public: true,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
    },
  })
  expect(writes[1].table).toBe('skills')
  expect(writes[1].body.map((row) => row.name)).toEqual(['TypeScript', 'React'])
})

test('onboarding keeps entered values on a taken username and defaults to private', async ({ page }) => {
  const writes = []
  await openOnboarding(page, { onWrite: (table, body) => writes.push({ table, body }) })

  await page.getByRole('textbox', { name: 'Username' }).fill('taken_name')
  await page.getByRole('textbox', { name: /How should we call you/ }).fill('Ada Lovelace')

  let rejectOnce = true
  await page.route(`${SUPABASE_ORIGIN}/rest/v1/profiles**`, async (route) => {
    if (route.request().method() === 'POST' && rejectOnce) {
      rejectOnce = false
      return route.fulfill({
        status: 409,
        contentType: 'application/json',
        body: JSON.stringify({ code: '23505', message: 'duplicate key' }),
      })
    }
    return route.fallback()
  })

  await page.getByRole('button', { name: 'Create my profile' }).click()
  await expect(page.getByText('That username is already taken. Try another.')).toBeVisible()
  await expect(page.getByRole('textbox', { name: /How should we call you/ })).toHaveValue('Ada Lovelace')
  await expect(page.getByRole('radio', { name: /Private/ })).toBeChecked()

  await page.getByRole('textbox', { name: 'Username' }).fill('ada_dev')
  await page.getByRole('button', { name: 'Create my profile' }).click()
  await expect(page).toHaveURL(/\/today$/)

  expect(writes.find((w) => w.table === 'profiles')?.body).toMatchObject({
    username: 'ada_dev',
    display_name: 'Ada Lovelace',
    is_public: false,
  })
})
