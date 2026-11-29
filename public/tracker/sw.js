// Retired service worker. The old offline tracker cached /tracker/ so phones
// kept showing it. This version clears those caches, unregisters itself and
// reloads open tracker tabs so they pick up the live, database-backed app.
self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.map((k) => caches.delete(k)));
    await self.registration.unregister();
    const clients = await self.clients.matchAll({ type: 'window' });
    clients.forEach((client) => client.navigate(client.url));
  })());
});
