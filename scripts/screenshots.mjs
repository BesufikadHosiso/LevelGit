/**
 * Captures product screenshots for the README from a running preview server.
 * Usage: npm run preview (another terminal) then `npm run screenshots`.
 */
import { mkdir } from 'node:fs/promises'
import { chromium } from '@playwright/test'

const BASE_URL = process.env.SCREENSHOT_BASE_URL || 'http://localhost:4173'
const OUT_DIR = 'docs/screenshots'

const SHOTS = [
  { name: 'landing-light', path: '/', theme: 'light', width: 1440, height: 960 },
  { name: 'landing-dark', path: '/', theme: 'dark', width: 1440, height: 960 },
  { name: 'profile-sample-light', path: '/u/demo', theme: 'light', width: 1280, height: 1100 },
  { name: 'profile-sample-dark', path: '/u/demo', theme: 'dark', width: 1280, height: 1100 },
  { name: 'wrapped-sample-dark', path: '/u/demo/wrapped/month', theme: 'dark', width: 1280, height: 1100, scale: 1 },
  { name: 'login-light', path: '/login', theme: 'light', width: 1280, height: 900 },
]

await mkdir(OUT_DIR, { recursive: true })
const browser = await chromium.launch()
for (const shot of SHOTS) {
  const page = await browser.newPage({
    viewport: { width: shot.width, height: shot.height },
    deviceScaleFactor: shot.scale ?? 2,
  })
  await page.goto(`${BASE_URL}${shot.path}`, { waitUntil: 'networkidle' })
  await page.evaluate((theme) => {
    document.documentElement.dataset.theme = theme
  }, shot.theme)
  await page.waitForTimeout(400)
  await page.screenshot({ path: `${OUT_DIR}/${shot.name}.png` })
  await page.close()
  console.log(`captured ${shot.name}`)
}
await browser.close()
