import { test, expect } from '@playwright/test'
import { installMockSupabase } from './helpers/mockSupabase'

/** Guards against clipped controls and unusably small touch targets across viewports. */
for (const path of ['/today', '/focus']) {
  for (const width of [320, 375, 430, 768, 1024, 1440, 1920]) {
    test(`${path} controls are within viewport and reachable at ${width}px`, async ({ page }) => {
      await installMockSupabase(page)
      await page.setViewportSize({ width, height: 900 })
      await page.goto(path)
      await expect(page.getByRole('link', { name: 'Settings' }).first()).toBeVisible()
      await page.waitForLoadState('networkidle')
      const issues = await page.evaluate(() => {
        const vw = document.documentElement.clientWidth
        const controls = [...document.querySelectorAll('button, a, input, select, textarea')]
        return controls
          .filter(
            (el) =>
              !el.classList.contains('sr-only') &&
              !el.closest('.sr-only') &&
              !el.closest('label:has(input.sr-only)'),
          )
          .map((el) => {
            const rect = el.getBoundingClientRect()
            const style = getComputedStyle(el)
            return {
              label: (el.getAttribute('aria-label') || el.innerText || '').trim().slice(0, 60),
              left: Math.round(rect.left),
              right: Math.round(rect.right),
              width: Math.round(rect.width),
              height: Math.round(rect.height),
              display: style.display,
              visibility: style.visibility,
              inMain: el.closest('#main-content') !== null,
            }
          })
          .filter(
            (c) =>
              c.display !== 'none' &&
              c.visibility !== 'hidden' &&
              c.width > 0 &&
              c.height > 0 &&
              (c.left < -2 ||
                c.right > vw + 2 ||
                (c.inMain && (c.width < 36 || c.height < 36))),
          )
      })
      expect(issues, `clipped or undersized controls at ${width}px`).toEqual([])
    })
  }
}
