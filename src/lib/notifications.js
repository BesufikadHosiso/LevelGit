/**
 * Timer alerts: a Web Audio chime, haptics, and system notifications.
 *
 * Browsers only allow audio and permission prompts after a user gesture, so
 * `primeChime()` must run from a click (start timer / enable alerts). The
 * chime uses Web Audio instead of an audio file so it works offline and has
 * no network or asset dependency.
 */

let audioContext = null

function getAudioContext() {
  if (typeof window === 'undefined') return null
  const AudioContextClass = window.AudioContext || window.webkitAudioContext
  if (!AudioContextClass) return null
  if (!audioContext) audioContext = new AudioContextClass()
  return audioContext
}

/** Unlocks audio on a user gesture. Safe to call repeatedly. */
export function primeChime() {
  const context = getAudioContext()
  if (!context) return false
  if (context.state === 'suspended') context.resume().catch(() => {})
  // iOS needs one silent buffer played inside the gesture before later sounds.
  try {
    const source = context.createBufferSource()
    source.buffer = context.createBuffer(1, 1, 22050)
    source.connect(context.destination)
    source.start(0)
  } catch {
    // Audio is an enhancement; never break the timer over it.
  }
  return true
}

/** Plays a short two-note chime. No-op when audio is unavailable. */
export function playChime() {
  const context = getAudioContext()
  if (!context) return
  if (context.state === 'suspended') context.resume().catch(() => {})
  const start = context.currentTime
  const notes = [
    { frequency: 880, at: 0, duration: 0.18, volume: 0.18 },
    { frequency: 1174.66, at: 0.2, duration: 0.32, volume: 0.22 },
  ]
  for (const note of notes) {
    try {
      const oscillator = context.createOscillator()
      const gain = context.createGain()
      oscillator.type = 'sine'
      oscillator.frequency.value = note.frequency
      gain.gain.setValueAtTime(0.0001, start + note.at)
      gain.gain.exponentialRampToValueAtTime(note.volume, start + note.at + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.0001, start + note.at + note.duration)
      oscillator.connect(gain)
      gain.connect(context.destination)
      oscillator.start(start + note.at)
      oscillator.stop(start + note.at + note.duration + 0.05)
    } catch {
      // Ignore individual note failures.
    }
  }
}

/** Short vibration pattern on supporting devices (mostly Android). */
export function vibrateTimer() {
  try {
    navigator.vibrate?.([180, 90, 180])
  } catch {
    // Haptics are optional.
  }
}

export function getNotificationPermission() {
  if (typeof Notification === 'undefined') return 'unsupported'
  return Notification.permission
}

const SERVICE_WORKER_URL = '/notify-sw.js'

export async function ensureNotificationRegistration() {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return null
  try {
    const existing = await navigator.serviceWorker.getRegistration('/')
    if (existing) return existing
    await navigator.serviceWorker.register(SERVICE_WORKER_URL, { scope: '/' })
    return await navigator.serviceWorker.ready
  } catch {
    return null
  }
}

/** Must be called from a user gesture. Returns the resulting permission. */
export async function requestNotificationPermission() {
  if (getNotificationPermission() === 'unsupported') return 'unsupported'
  try {
    const permission = await Notification.requestPermission()
    if (permission === 'granted') await ensureNotificationRegistration()
    return permission
  } catch {
    return Notification.permission
  }
}

async function getNotificationRegistration() {
  return ensureNotificationRegistration()
}

/**
 * Shows a system notification. Uses the service worker where available
 * (required on Android Chrome, where `new Notification()` throws) and falls
 * back to the Notification constructor on desktop.
 */
export async function showTimerNotification({
  title,
  body,
  tag = 'levelgit-timer',
  renotify = false,
  requireInteraction = false,
  data,
} = {}) {
  if (getNotificationPermission() !== 'granted') return false
  const options = {
    body,
    tag,
    icon: '/brand/icon-192.png',
    badge: '/brand/icon-192.png',
    silent: true, // The app plays its own chime when foregrounded.
    renotify,
    requireInteraction,
    data,
  }

  const registration = await getNotificationRegistration()
  if (registration?.showNotification) {
    try {
      await registration.showNotification(title, options)
      return true
    } catch {
      // Fall through to the constructor.
    }
  }

  try {
    const notification = new Notification(title, options)
    return Boolean(notification)
  } catch {
    return false
  }
}

/** One call for "the timer just ended": sound + haptics + notification. */
export function alertTimerEnd({ title = 'Focus session complete', body, tag, renotify, requireInteraction, data } = {}) {
  playChime()
  vibrateTimer()
  return showTimerNotification({ title, body, tag, renotify, requireInteraction, data })
}
