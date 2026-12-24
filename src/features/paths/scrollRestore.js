const LIST_SCROLL_KEY = 'levelgit:paths-list-scroll'

/** Remember the list scroll position while the user opens a path detail. */
export function saveListScroll() {
  if (typeof window === 'undefined') return
  try {
    window.sessionStorage.setItem(LIST_SCROLL_KEY, String(window.scrollY))
  } catch {
    // Storage may be unavailable; scrolling from the top is a safe fallback.
  }
}

/** Restore the saved position once when returning from a path detail. */
export function restoreListScroll() {
  if (typeof window === 'undefined') return
  let saved = null
  try {
    saved = Number(window.sessionStorage.getItem(LIST_SCROLL_KEY))
    window.sessionStorage.removeItem(LIST_SCROLL_KEY)
  } catch {
    return
  }
  if (!Number.isFinite(saved) || saved <= 0) return
  requestAnimationFrame(() => {
    window.scrollTo({ top: saved, left: 0, behavior: 'instant' })
  })
}
