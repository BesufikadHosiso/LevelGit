export const REFERRAL_STORAGE_KEY = 'levelgit-referral'

const USERNAME_PATTERN = /^[a-z0-9_]{3,24}$/

function getStorage(storage) {
  if (storage) return storage
  if (typeof window === 'undefined') return null
  try {
    return window.localStorage
  } catch {
    return null
  }
}

export function readReferral(storage) {
  const target = getStorage(storage)
  if (!target) return null
  try {
    const value = target.getItem(REFERRAL_STORAGE_KEY) || ''
    return USERNAME_PATTERN.test(value) ? value : null
  } catch {
    return null
  }
}

export function captureReferral(search = '', storage) {
  const value = new URLSearchParams(search).get('ref')
  if (!value) return null
  const normalized = value.trim().toLowerCase()
  if (!USERNAME_PATTERN.test(normalized)) return null

  const target = getStorage(storage)
  if (!target) return normalized
  try {
    target.setItem(REFERRAL_STORAGE_KEY, normalized)
  } catch {
    // Private mode or blocked storage: the value still works for this session
    // if the caller uses the returned username directly.
  }
  return normalized
}

export function clearReferral(storage) {
  const target = getStorage(storage)
  if (!target) return
  try {
    target.removeItem(REFERRAL_STORAGE_KEY)
  } catch {
    // Nothing to clean up.
  }
}

export function buildReferralUrl(username, baseUrl = 'https://levelgit.vercel.app') {
  const clean = String(username || '').trim().toLowerCase()
  if (!USERNAME_PATTERN.test(clean)) return baseUrl
  return `${baseUrl.replace(/\/$/, '')}/?ref=${encodeURIComponent(clean)}`
}
