import { test, expect } from '@playwright/test'

const SUPABASE_ORIGIN = 'https://ovkwkyhffkxdpygqrrmb.supabase.co'

async function mockAuth(page, overrides = {}) {
  const calls = { signup: [], password: [], recover: [], verify: [], resend: [], oauth: [], update: [], rpc: [] }
  await page.route(`${SUPABASE_ORIGIN}/auth/v1/**`, async (route) => {
    const request = route.request()
    const url = new URL(request.url())
    const body = request.postDataJSON?.() || {}

    if (url.pathname.endsWith('/signup') && request.method() === 'POST') {
      calls.signup.push(body)
      return route.fulfill({
        status: 200, contentType: 'application/json',
        body: JSON.stringify({ user: { id: 'new-user', email: body.email, identities: [{ id: 'identity' }] }, session: null }),
      })
    }
    if (url.pathname.endsWith('/token') && request.method() === 'POST') {
      calls.password.push(body)
      const response = overrides.passwordResponse || {
        status: 400,
        body: { error: 'invalid_grant', error_description: 'Invalid login credentials' },
      }
      return route.fulfill({ status: response.status, contentType: 'application/json', body: JSON.stringify(response.body) })
    }
    if (url.pathname.endsWith('/recover') && request.method() === 'POST') {
      calls.recover.push(body)
      return route.fulfill({ status: 200, contentType: 'application/json', body: '{}' })
    }
    if (url.pathname.endsWith('/verify') && request.method() === 'POST') {
      calls.verify.push(body)
      if (body.type === 'signup' && overrides.verifySignup) {
        return route.fulfill({
          status: 200, contentType: 'application/json',
          body: JSON.stringify({
            access_token: 'test-access-token',
            token_type: 'bearer',
            expires_in: 3600,
            refresh_token: 'test-refresh-token',
            user: { id: 'new-user', email: body.email, identities: [{ id: 'identity' }] },
          }),
        })
      }
      return route.fulfill({
        status: 400, contentType: 'application/json',
        body: JSON.stringify({ error: 'invalid_grant', error_description: 'Invalid or expired OTP' }),
      })
    }
    if (url.pathname.endsWith('/resend') && request.method() === 'POST') {
      calls.resend.push(body)
      return route.fulfill({ status: 200, contentType: 'application/json', body: '{}' })
    }
    if (url.pathname.endsWith('/authorize')) {
      calls.oauth.push(url.searchParams.get('provider'))
      return route.fulfill({ status: 200, contentType: 'text/html', body: '<html>OAuth intercepted</html>' })
    }
    if (url.pathname.endsWith('/user')) {
      if (request.method() === 'PUT') {
        calls.update.push(body)
        return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ id: 'user-1', email: 'someone@example.com' }) })
      }
      return route.fulfill({ status: 401, contentType: 'application/json', body: '{"message":"not authenticated"}' })
    }
    return route.fulfill({ status: 200, contentType: 'application/json', body: '{}' })
  })
  await page.route(`${SUPABASE_ORIGIN}/rest/v1/**`, async (route) => {
    if (route.request().url().includes('/rpc/password_change_allowed_at')) {
      calls.rpc.push(route.request().postDataJSON?.() || {})
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify('2020-01-01T00:00:00.000Z') })
    }
    return route.fulfill({ status: 200, contentType: 'application/json', body: '[]' })
  })
  return calls
}

async function startSignup(page) {
  await page.goto('/signup')
  await page.getByLabel('Email').fill('new@example.com')
  await page.getByLabel('Password').fill('secure-test-password')
  await page.getByRole('button', { name: 'Create account' }).click()
  await expect(page.getByRole('heading', { name: 'Check your email.' })).toBeVisible()
}

test.describe('authentication flows', () => {
  test('signup sends credentials and verifies a signup code', async ({ page }) => {
    const calls = await mockAuth(page)
    await startSignup(page)
    expect(calls.signup).toHaveLength(1)
    expect(calls.signup[0]).toMatchObject({ email: 'new@example.com', password: 'secure-test-password' })

    await page.getByRole('textbox', { name: '6-digit email verification code' }).fill('123456')
    await page.getByRole('button', { name: 'Verify code' }).click()
    await expect(page.getByRole('alert')).toHaveText('That code is wrong or expired.')
    expect(calls.verify[0]).toMatchObject({ email: 'new@example.com', token: '123456', type: 'signup' })
  })

  test('signup resend is disabled for 60 seconds and uses signup OTP', async ({ page }) => {
    const calls = await mockAuth(page)
    await startSignup(page)
    const resend = page.getByRole('button', { name: /Resend code/ })
    await expect(resend).toBeDisabled()
    await page.evaluate(() => sessionStorage.setItem('levelgit-signup-sent-at', '0'))
    await page.reload()
    await page.getByRole('button', { name: 'Resend code' }).click()
    await expect.poll(() => calls.resend.length).toBe(1)
    expect(calls.resend[0]).toMatchObject({ type: 'signup', email: 'new@example.com' })
  })

  test('login uses password auth and gives existing users reset guidance', async ({ page }) => {
    const calls = await mockAuth(page)
    await page.goto('/login')
    await page.getByLabel('Email').fill('known@example.com')
    await page.getByLabel('Password').fill('incorrect-test-password')
    await page.getByRole('button', { name: 'Log in' }).click()
    await expect(page.getByRole('alert')).toContainText('Forgot password?')
    expect(calls.password).toHaveLength(1)
    expect(calls.password[0]).toMatchObject({ email: 'known@example.com', password: 'incorrect-test-password' })
  })

  test('unconfirmed login requests a signup code and returns to confirmation', async ({ page }) => {
    const calls = await mockAuth(page, {
      passwordResponse: { status: 400, body: { error: 'email_not_confirmed', error_description: 'Email not confirmed' } },
    })
    await page.goto('/login')
    await page.getByLabel('Email').fill('new@example.com')
    await page.getByLabel('Password').fill('secure-test-password')
    await page.getByRole('button', { name: 'Log in' }).click()
    await expect(page).toHaveURL(/\/signup$/)
    await expect(page.getByRole('heading', { name: 'Check your email.' })).toBeVisible()
    expect(calls.resend[0]).toMatchObject({ type: 'signup', email: 'new@example.com' })
  })

  test('recovery sends a neutral response and verifies a recovery code', async ({ page }) => {
    const calls = await mockAuth(page)
    await page.goto('/forgot-password')
    await page.getByLabel('Email').fill('someone@example.com')
    await page.getByRole('button', { name: 'Send code' }).click()
    await expect(page.getByRole('heading', { name: 'Check your email.' })).toBeVisible()
    await expect(page.getByRole('status')).toContainText('If this email can be used')
    expect(calls.recover).toHaveLength(1)
    expect(calls.recover[0]).toMatchObject({ email: 'someone@example.com' })

    await page.getByRole('textbox', { name: '6-digit email verification code' }).fill('123456')
    await page.getByRole('button', { name: 'Verify code' }).click()
    await expect(page.getByRole('alert')).toHaveText('That code is wrong or expired.')
    expect(calls.verify[0]).toMatchObject({ email: 'someone@example.com', token: '123456', type: 'recovery' })
  })

  test('Google and GitHub OAuth buttons request the correct providers', async ({ page }) => {
    const calls = await mockAuth(page)
    await page.goto('/login')
    await page.getByRole('button', { name: 'Continue with Google' }).click()
    await expect.poll(() => calls.oauth).toContain('google')
    await page.goto('/signup')
    await page.getByRole('button', { name: 'Continue with GitHub' }).click()
    await expect.poll(() => calls.oauth).toContain('github')
  })

  test('OAuth cancellation is shown on the login screen', async ({ page }) => {
    await mockAuth(page)
    await page.goto('/auth/callback?error=access_denied&error_description=Sign-in%20cancelled')
    await expect(page).toHaveURL(/\/login$/)
    await expect(page.getByRole('alert')).toContainText('Sign-in cancelled')
  })

  test('the authentication layout has no horizontal overflow at 320px', async ({ page }) => {
    await mockAuth(page)
    await page.setViewportSize({ width: 320, height: 700 })
    await page.goto('/signup')
    await expect(page.getByRole('heading', { name: 'Create your account.' })).toBeVisible()
    const dimensions = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      content: document.documentElement.scrollWidth,
    }))
    expect(dimensions.content).toBeLessThanOrEqual(dimensions.viewport)
    await expect(page.getByRole('button', { name: 'Create account' })).toBeVisible()
  })

  test('password fields support keyboard focus and correct autocomplete', async ({ page }) => {
    await mockAuth(page)
    await page.goto('/signup')
    const password = page.getByLabel('Password')
    await expect(password).toHaveAttribute('autocomplete', 'new-password')
    await password.focus()
    await expect(password).toBeFocused()
    await expect(page.getByRole('button', { name: 'Show' })).toBeVisible()
  })
  test('verification code accepts a pasted code with spaces without persisting it', async ({ page }) => {
    await mockAuth(page)
    await startSignup(page)
    const code = page.getByRole('textbox', { name: '6-digit email verification code' })
    await code.evaluate((input) => {
      const clipboard = new DataTransfer()
      clipboard.setData('text', '123 456')
      input.dispatchEvent(new ClipboardEvent('paste', { clipboardData: clipboard, bubbles: true, cancelable: true }))
    })
    await expect(code).toHaveValue('123456')
    const stored = await page.evaluate(() => JSON.stringify({ session: { ...sessionStorage }, local: { ...localStorage } }))
    expect(stored).not.toContain('123456')
    expect(stored).not.toContain('secure-test-password')
  })

  test('brand panel breakpoint and reduced-motion preference are respected', async ({ page }) => {
    await mockAuth(page)
    await page.setViewportSize({ width: 1280, height: 900 })
    await page.goto('/login')
    const panel = page.locator('.auth-brand-panel')
    await expect(panel).toBeVisible()
    await page.setViewportSize({ width: 1023, height: 900 })
    await expect(panel).toBeHidden()
    await page.emulateMedia({ reducedMotion: 'reduce' })
    const animation = await page.locator('.auth-heading').evaluate((element) => getComputedStyle(element).animationName)
    expect(animation).toBe('none')
  })

  test('auth screens respond to the dark theme token set', async ({ page }) => {
    await mockAuth(page)
    await page.goto('/login')
    await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark'))
    const colors = await page.locator('.auth-shell').evaluate((element) => ({
      background: getComputedStyle(element).backgroundColor,
      foreground: getComputedStyle(element).color,
    }))
    expect(colors.background).not.toBe('rgba(0, 0, 0, 0)')
    expect(colors.foreground).not.toBe('')
  })

  test('recovery resend observes the wait and lets the user change email', async ({ page }) => {
    const calls = await mockAuth(page)
    await page.goto('/forgot-password')
    await page.getByLabel('Email').fill('someone@example.com')
    await page.getByRole('button', { name: 'Send code' }).click()
    await expect(page.getByRole('heading', { name: 'Check your email.' })).toBeVisible()
    await expect(page.getByRole('button', { name: /Resend code/ })).toBeDisabled()
    await page.evaluate(() => sessionStorage.setItem('levelgit-recovery-sent-at', '0'))
    await page.reload()
    await page.getByRole('button', { name: 'Resend code' }).click()
    await expect.poll(() => calls.recover.length).toBe(2)
    await page.getByRole('button', { name: 'Change email' }).click()
    await expect(page.getByRole('heading', { name: 'Reset your password.' })).toBeVisible()
  })

  test('rate-limited login displays a retry message', async ({ page }) => {
    await mockAuth(page, {
      passwordResponse: { status: 429, body: { error: 'over_request_rate_limit', error_description: 'Too many requests' } },
    })
    await page.goto('/login')
    await page.getByLabel('Email').fill('known@example.com')
    await page.getByLabel('Password').fill('wrong-password')
    await page.getByRole('button', { name: 'Log in' }).click()
    await expect(page.getByRole('alert')).toContainText('Too many attempts')
  })

  test('network failure displays a connection message', async ({ page }) => {
    await mockAuth(page)
    await page.route(/\/auth\/v1\/token(?:\?.*)?$/, (route) => route.abort('failed'))
    await page.goto('/login')
    await page.getByLabel('Email').fill('known@example.com')
    await page.getByLabel('Password').fill('wrong-password')
    await page.getByRole('button', { name: 'Log in' }).click()
    await expect(page.getByRole('alert')).toContainText('Connection problem')
  })

  test('confirmed signup enters onboarding and keeps its referral', async ({ page }) => {
    const calls = await mockAuth(page, { verifySignup: true })
    await page.goto('/signup?ref=mentor')
    await page.getByLabel('Email').fill('new@example.com')
    await page.getByLabel('Password').fill('secure-test-password')
    await page.getByRole('button', { name: 'Create account' }).click()
    await page.getByRole('textbox', { name: '6-digit email verification code' }).fill('123456')
    await page.getByRole('button', { name: 'Verify code' }).click()
    await expect(page).toHaveURL(/\/onboarding$/)
    expect(calls.verify[0]).toMatchObject({ email: 'new@example.com', token: '123456', type: 'signup' })
    await expect.poll(() => page.evaluate(() => localStorage.getItem('levelgit-referral'))).toBe('mentor')
  })

})
