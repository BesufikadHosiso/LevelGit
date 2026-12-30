import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { assertNoHorizontalOverflow, installMockSupabase } from './helpers/mockSupabase'

const VIEWPORTS = [
  { width: 320, height: 568 },
  { width: 345, height: 640 },
  { width: 375, height: 812 },
  { width: 430, height: 932 },
  { width: 470, height: 812 },
  { width: 768, height: 1024 },
  { width: 1024, height: 768 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 },
]

const PAGES = [
  { path: '/today', label: 'today' },
  { path: '/focus', label: 'focus' },
]

for (const { path, label } of PAGES) {
  for (const { width, height } of VIEWPORTS) {
    test(`${label} has no horizontal overflow at ${width}x${height}`, async ({ page }) => {
      await installMockSupabase(page)
      await page.setViewportSize({ width, height })
      await page.goto(path)
      await expect(page.getByRole('link', { name: 'Settings' }).first()).toBeVisible()
      await expect(page).toHaveURL(new RegExp(`${path}$`))
      await page.waitForLoadState('networkidle')
      await assertNoHorizontalOverflow(page, width, height)
    })
  }

  for (const width of [320, 345, 470, 1440]) {
    for (const theme of ['light', 'dark']) {
      test(`${label} has no overflow at ${width}px (${theme})`, async ({ page }) => {
        await installMockSupabase(page)
        await page.setViewportSize({ width, height: 900 })
        await page.goto(path)
        await expect(page).toHaveURL(new RegExp(`${path}$`))
        await page.waitForLoadState('networkidle')
        if (theme === 'dark') {
          await page.evaluate(() => {
            document.documentElement.dataset.theme = 'dark'
          })
        }
        await assertNoHorizontalOverflow(page, width, 900)
      })
    }
  }

  for (const theme of ['light', 'dark']) {
    test(`${label} passes accessible checks (${theme})`, async ({ page }) => {
      await installMockSupabase(page)
      await page.setViewportSize({ width: 1440, height: 900 })
      await page.goto(path)
      await expect(page.getByRole('link', { name: 'Settings' }).first()).toBeVisible()
      await expect(page).toHaveURL(new RegExp(`${path}$`))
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
}

for (const { width, height } of VIEWPORTS) {
  test(`today greeting stays within 30-34px at ${width}x${height}`, async ({ page }) => {
    await installMockSupabase(page)
    await page.setViewportSize({ width, height })
    await page.goto('/today')
    const heading = page.getByRole('heading', { level: 1 })
    await expect(heading).toBeVisible()
    const size = await heading.evaluate((el) => parseFloat(getComputedStyle(el).fontSize))
    expect(size).toBeGreaterThanOrEqual(30)
    expect(size).toBeLessThanOrEqual(34)
  })
}
