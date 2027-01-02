import { test, expect } from '@playwright/test'

const SUPABASE_ORIGIN = 'https://ovkwkyhffkxdpygqrrmb.supabase.co'

async function mockAuth(page) {
  const calls = { signup: [], password: [], recover: [], verify: [], resend: [], oauth: [] }
  await page.route(`${SUPABASE_ORIGIN}/auth/v1/**`, async (route) => {
    const request = route.request()
    const url = new URL(request.url())
    const body = request.postDataJSON?.() || {}
    if (url.pathname.endsWith('/signup') && request.method() === 'POST') {
      calls.signup.push(body)
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ user: { id: 'new-user', email: body.email }, session: null }) })
    }
    if (url.pathname.endsWith('/token') && request.method() === 'POST') {
      calls.password.push(body)
      return route.fulfill({ status: 400, contentType: 'application/json', body: JSON.stringify({ error: 'invalid_grant', error_description: 'Invalid login credentials' }) })
    }
    if (url.pathname.endsWith('/recover') && request.method() === 'POST') {
      calls.recover.push(body)
      return route.fulfill({ status: 200, contentType: 'application/json', body: '{}' })
    }
    if (url.pathname.endsWith('/verify') && request.method() === 'POST') {
      calls.verify.push(body)
      return route.fulfill({ status: 400, contentType: 'application/json', body: JSON.stringify({ error: 'invalid_grant', error_description: 'Invalid or expired OTP' }) })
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
      return route.fulfill({ status: 401, contentType: 'application/json', body: '{"message":"not authenticated"}' })
    }
    return route.fulfill({ status: 200, contentType: 'application/json', body: '{}' })
  })
  return calls
}

test.describe('authentication flows', () => {
  test('signup sends credentials and opens confirmation step', async ({ page }) => {
    const calls = await mockAuth(page)
    await page.goto('/signup')
    await expect(page.getByRole('heading', { name: 'Create your account.' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Continue with Google' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Continue with GitHub' })).toBeVisible()
    await page.getByLabel('Email').fill('new@example.com')
    await page.getByLabel('Password').fill('secure-test-password')
    await page.getByRole('button', { name: 'Create account' }).click()
    await expect(page.getByRole('heading', { name: 'Check your email.' })).toBeVisible()
    expect(calls.signup).toHaveLength(1)
    expect(calls.signup[0]).toMatchObject({ email: 'new@example.com', password: 'secure-test-password' })
  })

  test('login uses password auth and gives guidance on failure', async ({ page }) => {
    const calls = await mockAuth(page)
    await page.goto('/login')
    await page.getByLabel('Email').fill('known@example.com')
    await page.getByLabel('Password').fill('incorrect-test-password')
    await page.getByRole('button', { name: 'Log in' }).click()
    await expect(page.getByRole('alert')).toContainText('Forgot password?')
    expect(calls.password).toHaveLength(1)
    expect(calls.password[0]).toMatchObject({ email: 'known@example.com', password: 'incorrect-test-password' })
  })

  test('recovery uses recovery OTP and neutral confirmation copy', async ({ page }) => {
    const calls = await mockAuth(page)
    await page.goto('/forgot-password')
    await page.getByLabel('Email').fill('someone@example.com')
    await page.getByRole('button', { name: 'Send code' }).click()
    await expect(page.getByRole('heading', { name: 'Check your email.' })).toBeVisible()
    await expect(page.getByRole('status')).toContainText('If an account can be recovered with this email')
    expect(calls.recover).toEqual([{ email: 'someone@example.com' }])
    await page.getByRole('textbox', { name: '6-digit email verification code' }).fill('123456')
    await page.getByRole('button', { name: 'Verify code' }).click()
    await expect(page.getByRole('alert')).toHaveText('That code is wrong or expired.')
    expect(calls.verify[0]).toMatchObject({ email: 'someone@example.com', token: '123456', type: 'recovery' })
  })

  test('Google OAuth is initiated from login', async ({ page }) => {
    const calls = await mockAuth(page)
    await page.goto('/login')
    await page.getByRole('button', { name: 'Continue with Google' }).click()
    await expect.poll(() => calls.oauth).toContain('google')
  })
})
