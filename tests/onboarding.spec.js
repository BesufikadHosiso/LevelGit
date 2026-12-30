import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import {
  assertNoHorizontalOverflow,
  installMockSupabase,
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

async function openOnboarding(page, options = {}) {
  const profile = options.profile ?? { ...NEW_USER_PROFILE }
  await installMockSupabase(page, {
    data: { profiles: [profile], skills: [] },
    onPost: (table, body) => {
      // Keep the mock profile in sync with upsert/update so the route guard
      // observes onboarding completion after refreshProfile().
      if (table === 'profiles') Object.assign(profile, body)
      options.onWrite?.(table, body)
    },
    onRpc: options.onRpc,
  })
  await page.goto('/onboarding')
  await expect(page.getByRole('heading', { name: "Let's set up your profile." })).toBeVisible()
}

test('onboarding stays within the viewport from 320px through desktop', async ({ page }) => {
  await openOnboarding(page)
  for (const width of [320, 375, 390, 430, 768, 1024, 1440, 1920]) {
    await assertNoHorizontalOverflow(page, width, 900)
  }
})

test('onboarding has no serious accessibility violations on each step', async ({ page }) => {
  await openOnboarding(page)
  const audit = async () => {
    const step = page.locator('[data-onboarding-reveal]')
    await expect(step).toHaveClass(/is-visible/)
    await step.evaluate(async (element) => {
      const animations = element.getAnimations({ subtree: true })
      await Promise.all(animations.map((animation) => animation.finished.catch(() => {})))
    })

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze()
    expect(results.violations).toEqual([])
  }

  await audit()
  await page.getByRole('textbox', { name: 'Username' }).fill('ada_dev')
  await expect(page.getByText('Available', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Next step' }).click()
  await audit()
  await page.getByRole('button', { name: 'Next step' }).click()
  await audit()
})

test('onboarding saves profile, skills, and private-by-default visibility', async ({ page }) => {
  const writes = []
  await openOnboarding(page, { onWrite: (table, body) => writes.push({ table, body }) })

  await page.getByRole('textbox', { name: 'Username' }).fill('ada_dev')
  await expect(page.getByText('Available', { exact: true })).toBeVisible()
  await page.getByRole('textbox', { name: 'Display name' }).fill('Ada Lovelace')
  await page.getByRole('button', { name: 'Become a full-stack developer.' }).click()
  await page.getByRole('button', { name: 'Next step' }).click()

  const skillInput = page.getByRole('textbox', { name: 'Add a skill' })
  await skillInput.fill('TypeScript')
  await skillInput.press('Enter')
  await skillInput.fill('Rust')
  await page.getByRole('button', { name: 'Add', exact: true }).click()
  await page.getByRole('button', { name: /React/ }).click()
  await expect(page.locator('button[aria-label^="Remove "]')).toHaveCount(3)
  await page.getByRole('button', { name: 'Remove Rust' }).click()
  await expect(page.locator('button[aria-label^="Remove "]')).toHaveCount(2)
  await page.getByRole('button', { name: 'Next step' }).click()

  await expect(page.getByRole('radio', { name: /Private/ })).toBeChecked()
  await page.getByRole('button', { name: 'Enter LevelGit' }).click()
  await expect(page).toHaveURL(/\/today$/)

  expect(writes.find((write) => write.table === 'profiles')?.body).toMatchObject({
    username: 'ada_dev',
    display_name: 'Ada Lovelace',
    goal: 'Become a full-stack developer.',
    is_public: false,
    onboarded: false,
  })
  const skillWrite = writes.find((write) => write.table === 'skills')
  expect(skillWrite?.body.map((skill) => skill.name)).toEqual(['TypeScript', 'React'])
})

test('taken usernames block progression and preserve the entered value', async ({ page }) => {
  const rpcCalls = []
  await openOnboarding(page, {
    onRpc: (name, args) => {
      rpcCalls.push({ name, args })
      return false
    },
  })

  const username = page.getByRole('textbox', { name: 'Username' })
  await username.fill('already_used')
  await expect(page.getByText('This username is already taken.')).toBeVisible()
  await page.getByRole('button', { name: 'Next step' }).click()
  await expect(page.getByRole('heading', { name: 'Let\'s set up your profile.' })).toBeVisible()
  await expect(username).toHaveValue('already_used')
  await expect(page.getByText('That username is already taken. Try another.')).toBeVisible()
  await expect(page.getByRole('heading', { name: 'What are you learning?' })).not.toBeVisible()
  expect(rpcCalls.length).toBeGreaterThan(0)
  expect(rpcCalls.at(-1)).toMatchObject({
    name: 'is_username_available',
    args: { p_username: 'already_used' },
  })
})

test('reduced-motion preference disables the onboarding entrance animation', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await openOnboarding(page)
  const step = page.locator('[data-onboarding-reveal]')
  await expect(step).toHaveClass(/is-visible/)
  const animationName = await step.evaluate((element) => getComputedStyle(element).animationName)
  expect(animationName).toBe('none')
})

test('Enter advances and browser Back returns to the previous onboarding step', async ({ page }) => {
  await openOnboarding(page)
  const username = page.getByRole('textbox', { name: 'Username' })
  await username.fill('keyboard_user')
  await expect(page.getByText('Available', { exact: true })).toBeVisible()
  await username.press('Enter')
  await expect(page.getByRole('heading', { name: 'What are you learning?' })).toBeVisible()

  await page.goBack()
  await expect(page.getByRole('heading', { name: "Let's set up your profile." })).toBeVisible()
  await expect(username).toHaveValue('keyboard_user')
})

test('browser Back returns to the previous step after refreshing a restored draft', async ({ page }) => {
  await openOnboarding(page)
  const username = page.getByRole('textbox', { name: 'Username' })
  await username.fill('restored_user')
  await expect(page.getByText('Available', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Next step' }).click()
  await expect(page.getByRole('heading', { name: 'What are you learning?' })).toBeVisible()

  await page.reload()
  await expect(page.getByRole('heading', { name: 'What are you learning?' })).toBeVisible()

  await page.goBack()
  await expect(page.getByRole('heading', { name: "Let's set up your profile." })).toBeVisible()
  await expect(page.getByRole('textbox', { name: 'Username' })).toHaveValue('restored_user')
})
