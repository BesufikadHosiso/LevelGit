import { test, expect } from '@playwright/test'
import { installMockSupabase } from './helpers/mockSupabase'

const FOCUS_STORAGE_KEY = 'levelgit.focus.timer'
const COMPLETION_STORAGE_KEY = 'levelgit.focus.pendingCompletion'

async function readStoredTimer(page) {
  return page.evaluate((key) => {
    const raw = window.localStorage.getItem(key)
    return raw ? JSON.parse(raw) : null
  }, FOCUS_STORAGE_KEY)
}

async function startFocusOnFocusPage(page) {
  await page.goto('/focus')
  await page.getByRole('button', { name: /Medium/ }).click()
  await page.getByRole('button', { name: 'Start focus' }).click()
  await expect(page.getByRole('button', { name: /Pause/ })).toBeVisible()
}

test('one shared session survives navigation and reload without restarting', async ({ page }) => {
  await installMockSupabase(page)
  await startFocusOnFocusPage(page)

  const first = await readStoredTimer(page)
  expect(first).not.toBeNull()
  expect(first.status).toBe('running')
  expect(first.durationMs).toBe(25 * 60 * 1000)

  // Navigate away and back; timer must not restart or show setup again.
  await page.getByRole('link', { name: 'Today' }).last().click()
  await expect(page).toHaveURL('/today')
  await expect.poll(async () => (await readStoredTimer(page))?.startedAt).toBe(first.startedAt)

  await page.reload()
  await expect(page.getByRole('link', { name: 'Settings' }).first()).toBeVisible()
  expect((await readStoredTimer(page))?.startedAt).toBe(first.startedAt)

  await page.getByRole('link', { name: 'Focus' }).last().click()
  await expect(page).toHaveURL('/focus')
  await expect(page.getByRole('button', { name: /Pause/ })).toBeVisible()
  expect((await readStoredTimer(page))?.startedAt).toBe(first.startedAt)
})

test('pause, resume, +5 min, and finish early stay synchronized', async ({ page }) => {
  const saves = []
  await installMockSupabase(page, {
    onPost: (table, body) => {
      if (table === 'focus_sessions') saves.push(body)
    },
  })

  await startFocusOnFocusPage(page)
  await page.getByRole('button', { name: /Pause/ }).click()
  expect((await readStoredTimer(page))?.status).toBe('paused')

  await page.getByRole('link', { name: 'Today' }).last().click()
  expect((await readStoredTimer(page))?.status).toBe('paused')
  await page.getByRole('link', { name: 'Focus' }).last().click()

  await page.getByRole('button', { name: /Resume/ }).click()
  expect((await readStoredTimer(page))?.status).toBe('running')

  await page.getByRole('button', { name: /Add 5 minutes|\+5 min/i }).first().click()
  expect((await readStoredTimer(page))?.addedMs).toBe(5 * 60 * 1000)
  expect((await readStoredTimer(page))?.endAt).toBeGreaterThan(Date.now() + 25 * 60 * 1000)

  await page.getByRole('button', { name: 'Finish early' }).focus()
  await page.keyboard.press('Enter')
  await page.getByRole('dialog').getByRole('button', { name: 'Finish early' }).click()
  await expect.poll(() => saves.length).toBe(1)
  expect(saves[0].duration_minutes).toBeGreaterThanOrEqual(1)
  expect(await readStoredTimer(page)).toBeNull()
  await expect
    .poll(async () =>
      page.evaluate((key) => {
        const raw = window.localStorage.getItem(key)
        return raw ? JSON.parse(raw)?.session?.id : null
      }, COMPLETION_STORAGE_KEY),
    )
    .toBeTruthy()
})

test('discarding a session clears shared state without saving a session', async ({ page }) => {
  let saves = 0
  await installMockSupabase(page, {
    onPost: (table) => {
      if (table === 'focus_sessions') saves += 1
    },
  })

  await startFocusOnFocusPage(page)
  await page.getByRole('button', { name: 'Discard', exact: true }).click()
  await expect(page.getByRole('dialog').getByRole('button', { name: 'Discard session' })).toBeVisible()
  await page.getByRole('dialog').getByRole('button', { name: 'Discard session' }).click()
  await expect(page.getByRole('button', { name: 'Start focus' })).toBeVisible()
  expect(await readStoredTimer(page)).toBeNull()
  expect(saves).toBe(0)
})

test('an expired session completes exactly once when returning to the app', async ({ page }) => {
  const now = Date.now()
  const startedAt = now - 30 * 60 * 1000
  const endAt = now - 5 * 60 * 1000
  const saves = []
  await installMockSupabase(page, {
    onPost: (table, body) => {
      if (table === 'focus_sessions') saves.push(body)
    },
  })
  await page.addInitScript(
    ({ key, timer }) => window.localStorage.setItem(key, JSON.stringify(timer)),
    {
      key: FOCUS_STORAGE_KEY,
      timer: {
        status: 'running',
        startedAt,
        endAt,
        durationMs: 25 * 60 * 1000,
        addedMs: 0,
        energy: 'medium',
        minutes: 25,
        totalMs: 25 * 60 * 1000,
      },
    },
  )

  await page.goto('/today')
  await expect(page.getByRole('link', { name: 'Settings' }).first()).toBeVisible()
  await expect.poll(() => saves.length).toBe(1)
  expect(saves[0].duration_minutes).toBe(25)
  expect(await readStoredTimer(page)).toBeNull()

  await page.reload()
  await expect(page.getByRole('link', { name: 'Settings' }).first()).toBeVisible()
  await expect.poll(() => saves.length).toBe(1)
})

test('today live card starts and controls the same session as the focus page', async ({ page }) => {
  const saves = []
  await installMockSupabase(page, {
    onPost: (table, body) => {
      if (table === 'focus_sessions') saves.push(body)
    },
  })

  await page.goto('/today')
  await page.getByText('10 min', { exact: true }).click()
  await page.getByRole('button', { name: 'Start 10 min focus' }).click()
  await expect(page.getByRole('heading', { name: 'Focus running' })).toBeVisible()
  await expect(page.getByRole('timer')).toBeVisible()
  await expect(page.getByText('10 min planned')).toBeVisible()
  const first = await readStoredTimer(page)
  expect(first.status).toBe('running')
  expect(first.durationMs).toBe(10 * 60 * 1000)
  expect(first.energy).toBe('')

  await page.getByRole('link', { name: /Open Focus/ }).click()
  await expect(page).toHaveURL('/focus')
  expect((await readStoredTimer(page))?.startedAt).toBe(first.startedAt)
  await expect(page.getByText('10 min planned')).toBeVisible()

  await page.getByRole('link', { name: 'Today' }).last().click()
  await expect(page.getByRole('heading', { name: 'Focus running' })).toBeVisible()
  expect((await readStoredTimer(page))?.startedAt).toBe(first.startedAt)

  await page.getByRole('button', { name: 'Pause' }).click()
  await expect(page.getByRole('heading', { name: 'Focus paused' })).toBeVisible()
  expect((await readStoredTimer(page))?.status).toBe('paused')

  await page.getByRole('link', { name: 'Focus' }).last().click()
  await expect(page.getByRole('button', { name: 'Resume' })).toBeVisible()
  await page.getByRole('button', { name: 'Resume' }).click()
  expect((await readStoredTimer(page))?.status).toBe('running')

  await page.getByRole('link', { name: 'Today' }).last().click()
  await page.getByRole('button', { name: '+5 min' }).click()
  expect((await readStoredTimer(page))?.addedMs).toBe(5 * 60 * 1000)
  await expect(page.getByText('15 min planned')).toBeVisible()

  await page.getByRole('button', { name: 'Finish early' }).focus()
  await page.keyboard.press('Enter')
  await page.getByRole('dialog').getByRole('button', { name: 'Finish early' }).click()
  await expect(page.getByRole('heading', { name: 'Focus complete' })).toBeVisible()
  await expect.poll(() => saves.length).toBe(1)
  await expect(page.getByRole('button', { name: 'Start another' })).toBeVisible()
  await page.getByRole('button', { name: 'Start another' }).click()
  await expect(page.getByRole('button', { name: 'Start 10 min focus' })).toBeVisible()
})

test('discarding from the today live card returns to idle without saving', async ({ page }) => {
  let saves = 0
  await installMockSupabase(page, {
    onPost: (table) => {
      if (table === 'focus_sessions') saves += 1
    },
  })

  await page.goto('/today')
  await page.getByRole('button', { name: 'Start 25 min focus' }).click()
  await expect(page.getByRole('heading', { name: 'Focus running' })).toBeVisible()
  await page.getByRole('button', { name: 'Discard' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Discard session' }).click()
  await expect(page.getByRole('heading', { name: 'Quick focus' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Start 25 min focus' })).toBeVisible()
  expect(await readStoredTimer(page)).toBeNull()
  expect(saves).toBe(0)
})
