/*
 * Kill switch for the PWA that this site used to be. Browsers that installed the old service worker
 * fetch this file as its update: it deletes the old caches, unregisters itself and reloads the open
 * tabs. New visitors never register it. Safe to delete once old visitors have come back.
 */
/* global self, caches */
self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.map((key) => caches.delete(key)));
      await self.registration.unregister();
      const tabs = await self.clients.matchAll({ type: 'window' });
      await Promise.all(tabs.map((tab) => tab.navigate(tab.url)));
    })(),
  );
});
