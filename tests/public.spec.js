import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

const PUBLIC_PAGES = [
  { path: '/', name: 'landing' },
  { path: '/login', name: 'login' },
  { path: '/u/demo', name: 'sample profile' },
  { path: '/u/demo/wrapped/month', name: 'sample wrapped' },
]

async function assertNoHorizontalOverflow(page) {
  for (const width of [320, 360, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    )
    expect(overflow, `horizontal overflow at ${width}px`).toBeLessThanOrEqual(0)
  }
}

for (const { path, name } of PUBLIC_PAGES) {
  for (const theme of ['light', 'dark']) {
    test(`${name} has no serious accessibility violations (${theme})`, async ({ page }) => {
      await page.goto(path)
      await page.waitForLoadState('networkidle')
      if (theme === 'dark') {
        await page.evaluate(() => {
          document.documentElement.dataset.theme = 'dark'
        })
      }
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze()
      expect(results.violations).toEqual([])
    })
  }

  test(`${name} has no horizontal overflow from 320px up`, async ({ page }) => {
    await page.goto(path)
    await page.waitForLoadState('networkidle')
    await assertNoHorizontalOverflow(page)
  })
}

test('landing skip link moves focus to main content', async ({ page }) => {
  await page.goto('/')
  await page.keyboard.press('Tab')
  const skip = page.getByRole('link', { name: /skip/i })
  await expect(skip).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.locator('#main-content')).toBeVisible()
})

test('wrapped period picker is keyboard operable', async ({ page }) => {
  await page.goto('/u/demo/wrapped/month')
  await page.waitForLoadState('networkidle')
  const week = page.getByRole('radio', { name: /this week/i })
  await week.focus()
  await page.keyboard.press('Space')
  await expect(week).toBeChecked()
  await expect(page).toHaveURL(/\/u\/demo\/wrapped\/week/)
})
