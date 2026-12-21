// Service worker des notifications : affiche le rappel des courses envoyé par Firebase Cloud Messaging.
// Il ne met rien en cache : l'appli se charge toujours normalement.

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('push', (e) => {
  let p = {};
  try { p = e.data ? e.data.json() : {}; } catch { p = { data: { body: e.data && e.data.text() } }; }
  const d = { ...(p.notification || {}), ...(p.data || {}) };
  const title = d.title || 'Mon stock de nourriture';
  e.waitUntil(self.registration.showNotification(title, {
    body: d.body || 'Ouvre ton stock pour voir la liste de courses.',
    icon: 'icon-192.png',
    badge: 'icon-192.png',
    tag: 'courses', // un seul rappel à la fois : le nouveau remplace l'ancien
    renotify: true,
    data: { url: d.url || './#courses' },
  }));
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = new URL(e.notification.data?.url || './#courses', self.registration.scope).href;
  e.waitUntil((async () => {
    const wins = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const w = wins.find((c) => c.url.startsWith(self.registration.scope));
    if (w) { await w.focus(); return w.navigate ? w.navigate(url) : undefined; }
    return self.clients.openWindow(url);
  })());
});
