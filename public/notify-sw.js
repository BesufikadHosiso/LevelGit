/* global clients */
/* Service worker for LevelGit timer notifications. */
self.addEventListener('install', () => {
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim())
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const target = event.notification?.data?.url || '/focus'
  event.waitUntil(
    (async () => {
      const windows = await clients.matchAll({ type: 'window', includeUncontrolled: true })
      for (const client of windows) {
        if (!('focus' in client)) continue
        try {
          const url = new URL(client.url)
          if (url.pathname !== target) await client.navigate(target)
        } catch {
          // ignore navigation failures; focusing is still useful
        }
        return client.focus()
      }
      return clients.openWindow(target)
    })(),
  )
})
