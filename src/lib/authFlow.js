const SIGNUP_EMAIL_KEY = 'levelgit-signup-email'
const SIGNUP_SENT_AT_KEY = 'levelgit-signup-sent-at'
const RECOVERY_PENDING_KEY = 'levelgit-recovery-pending'

function storage() {
  try { return typeof window !== 'undefined' ? window.sessionStorage : null } catch { return null }
}

function persistentStorage() {
  try { return typeof window !== 'undefined' ? window.localStorage : null } catch { return null }
}

export function readAuthStorage(key) {
  try { return storage()?.getItem(key) ?? null } catch { return null }
}

export function writeAuthStorage(key, value) {
  try { storage()?.setItem(key, String(value)) } catch { /* Storage is optional. */ }
}

export function removeAuthStorage(key) {
  try { storage()?.removeItem(key) } catch { /* Storage is optional. */ }
}

export function saveSignupEmail(email, sentAt = Date.now()) {
  const target = storage()
  if (!target) return
  try {
    target.setItem(SIGNUP_EMAIL_KEY, email)
    target.setItem(SIGNUP_SENT_AT_KEY, String(sentAt))
  } catch { /* Storage is optional. */ }
}

export function readSignupEmail() {
  try { return storage()?.getItem(SIGNUP_EMAIL_KEY) || '' } catch { return '' }
}

export function clearSignupEmail() {
  const target = storage()
  if (!target) return
  try {
    target.removeItem(SIGNUP_EMAIL_KEY)
    target.removeItem(SIGNUP_SENT_AT_KEY)
  } catch { /* Storage is optional. */ }
}

export function markRecoveryPending() {
  try { persistentStorage()?.setItem(RECOVERY_PENDING_KEY, '1') } catch { /* Storage is optional. */ }
}

export function isRecoveryPending() {
  try { return persistentStorage()?.getItem(RECOVERY_PENDING_KEY) === '1' } catch { return false }
}

export function clearRecoveryPending() {
  try { persistentStorage()?.removeItem(RECOVERY_PENDING_KEY) } catch { /* Storage is optional. */ }
}
