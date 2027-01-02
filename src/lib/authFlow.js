const SIGNUP_EMAIL_KEY = 'levelgit-signup-email'
const SIGNUP_SENT_AT_KEY = 'levelgit-signup-sent-at'
const RECOVERY_PENDING_KEY = 'levelgit-recovery-pending'

function storage() {
  try { return typeof window !== 'undefined' ? window.sessionStorage : null } catch { return null }
}

export function saveSignupEmail(email, sentAt = Date.now()) {
  const target = storage()
  if (!target) return
  target.setItem(SIGNUP_EMAIL_KEY, email)
  target.setItem(SIGNUP_SENT_AT_KEY, String(sentAt))
}

export function readSignupEmail() {
  try { return storage()?.getItem(SIGNUP_EMAIL_KEY) || '' } catch { return '' }
}

export function clearSignupEmail() {
  const target = storage()
  if (!target) return
  target.removeItem(SIGNUP_EMAIL_KEY)
  target.removeItem(SIGNUP_SENT_AT_KEY)
}

export function markRecoveryPending() {
  storage()?.setItem(RECOVERY_PENDING_KEY, '1')
}

export function isRecoveryPending() {
  try { return storage()?.getItem(RECOVERY_PENDING_KEY) === '1' } catch { return false }
}

export function clearRecoveryPending() {
  storage()?.removeItem(RECOVERY_PENDING_KEY)
}
