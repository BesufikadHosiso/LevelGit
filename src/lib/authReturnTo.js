const AUTH_RETURN_TO_KEY = 'levelgit-auth-return-to'

function getStorage(storage) {
  if (storage) return storage
  if (typeof window === 'undefined') return null
  try {
    return window.sessionStorage
  } catch {
    return null
  }
}

export function safeAuthReturnTo(value) {
  if (typeof value !== 'string' || !value.startsWith('/') || value.startsWith('//')) return null
  if (value === '/login' || value.startsWith('/login?') || value.startsWith('/auth/callback')) return null
  return value
}

export function saveAuthReturnTo(value, storage) {
  const target = getStorage(storage)
  const safeValue = safeAuthReturnTo(value)
  if (!target || !safeValue) return
  try {
    target.setItem(AUTH_RETURN_TO_KEY, safeValue)
  } catch {
    // A missing return destination must not block authentication.
  }
}

export function consumeAuthReturnTo(storage) {
  const target = getStorage(storage)
  if (!target) return null
  try {
    const value = safeAuthReturnTo(target.getItem(AUTH_RETURN_TO_KEY))
    target.removeItem(AUTH_RETURN_TO_KEY)
    return value
  } catch {
    return null
  }
}

export function clearAuthReturnTo(storage) {
  const target = getStorage(storage)
  if (!target) return
  try {
    target.removeItem(AUTH_RETURN_TO_KEY)
  } catch {
    // Nothing to clean up.
  }
}
