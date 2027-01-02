import { test, expect } from '@playwright/test'

const SUPABASE_ORIGIN = 'https://ovkwkyhffkxdpygqrrmb.supabase.co'

async function mockEmailAuth(page, { verifyStatus = 400 } = {}) {
  const calls = { otp: 0, verify: 0, resend: 0, verifyBodies: [] }
  await page.route(`${SUPABASE_ORIGIN}/auth/v1/**`, async (route) => {
    const request = route.request()
    const url = new URL(request.url())
    if (url.pathname.endsWith('/otp') && request.method() === 'POST') {
      calls.otp += 1
      return route.fulfill({ status: 200, contentType: 'application/json', body: '{}' })
    }
    if (url.pathname.endsWith('/verify') && request.method() === 'POST') {
      calls.verify += 1
      calls.verifyBodies.push(request.postDataJSON())
      return route.fulfill({
        status: verifyStatus,
        contentType: 'application/json',
        body: JSON.stringify(verifyStatus >= 400
          ? { error: 'invalid_grant', error_description: 'Invalid or expired OTP' }
          : {}),
      })
    }
    if (url.pathname.endsWith('/resend') && request.method() === 'POST') {
      calls.resend += 1
      return route.fulfill({ status: 200, contentType: 'application/json', body: '{}' })
    }
    if (url.pathname.endsWith('/user')) {
      return route.fulfill({ status: 401, contentType: 'application/json', body: '{"message":"not authenticated"}' })
    }
    return route.fulfill({ status: 200, contentType: 'application/json', body: '{}' })
  })
  return calls
}

test.describe('email code sign-in', () => {
  test('sends an OTP and displays the verification step', async ({ page }) => {
    const calls = await mockEmailAuth(page)
    await page.goto('/login')
    await page.getByLabel('Email address').fill('builder@example.com')
    await page.getByRole('button', { name: 'Send code' }).click()

    await expect(page.getByRole('heading', { name: 'Check your email.' })).toBeVisible()
    await expect(page.getByText('builder@example.com')).toBeVisible()
    expect(calls.otp).toBe(1)
  })

  test('pasting six digits auto-verifies once and reports invalid codes accessibly', async ({ page }) => {
    const calls = await mockEmailAuth(page)
    await page.goto('/login')
    await page.getByLabel('Email address').fill('builder@example.com')
    await page.getByRole('button', { name: 'Send code' }).click()
    const codeInput = page.getByRole('textbox', { name: '6-digit email verification code' })
    await codeInput.evaluate((input) => {
      const clipboard = new DataTransfer()
      clipboard.setData('text/plain', '123 456')
      input.dispatchEvent(new ClipboardEvent('paste', {
        clipboardData: clipboard,
        bubbles: true,
        cancelable: true,
      }))
    })

    await expect(page.getByRole('alert')).toHaveText('That code is wrong or expired.')
    expect(calls.verify).toBe(1)
    expect(calls.verifyBodies[0]).toMatchObject({
      email: 'builder@example.com',
      token: '123456',
      type: 'email',
    })
  })

  test('restores the email step and resend countdown after refresh', async ({ page }) => {
    await mockEmailAuth(page)
    await page.goto('/login')
    await page.getByLabel('Email address').fill('builder@example.com')
    await page.getByRole('button', { name: 'Send code' }).click()
    await expect(page.getByRole('heading', { name: 'Check your email.' })).toBeVisible()
    await page.reload()

    await expect(page.getByRole('heading', { name: 'Check your email.' })).toBeVisible()
    await expect(page.getByText('builder@example.com')).toBeVisible()
    await expect(page.getByRole('button', { name: /Resend code · 00:/ })).toBeDisabled()
  })

  test('allows the user to change email and clears the pending step', async ({ page }) => {
    await mockEmailAuth(page)
    await page.goto('/login')
    await page.getByLabel('Email address').fill('builder@example.com')
    await page.getByRole('button', { name: 'Send code' }).click()
    await page.getByRole('button', { name: 'Change email' }).click()

    await expect(page.getByRole('heading', { name: 'Welcome to LevelGit.' })).toBeVisible()
    await expect(page.getByLabel('Email address')).toHaveValue('builder@example.com')
  })

  test('keeps the code input and primary action visible at 320px', async ({ page }) => {
    await mockEmailAuth(page)
    await page.setViewportSize({ width: 320, height: 640 })
    await page.goto('/login')
    await page.getByLabel('Email address').fill('builder@example.com')
    await page.getByRole('button', { name: 'Send code' }).click()

    await expect(page.getByRole('textbox', { name: '6-digit email verification code' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Verify code' })).toBeVisible()
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)
    expect(overflow).toBe(false)
  })
})
