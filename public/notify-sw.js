/* global clients */
/* Minimal service worker so timer notifications work on mobile Chrome. */
self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  event.waitUntil(
    (async () => {
      const windows = await clients.matchAll({ type: 'window', includeUncontrolled: true })
      for (const client of windows) {
        if ('focus' in client) return client.focus()
      }
      return clients.openWindow('/focus')
    })(),
  )
})
