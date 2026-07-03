// service-worker.js

// This service worker is primarily for enabling Push API functionality,
// even if for this client-side simulation, notifications are directly
// triggered by the main thread using the Notification API.
// It also provides a basic `notificationclick` handler to make notifications actionable.

self.addEventListener('install', (event) => {
  console.log('Service Worker installing.');
  self.skipWaiting(); // Activate new service worker immediately
});

self.addEventListener('activate', (event) => {
  console.log('Service Worker activating.');
  event.waitUntil(clients.claim()); // Take control of all pages in the scope
});

// Listen for push events from the server (not directly used in this client-side simulation, but part of Push API)
self.addEventListener('push', (event) => {
  console.log('[Service Worker] Push Received.');
  const data = event.data ? event.data.json() : {};
  const title = data.title || 'Disaster Relief Update';
  const options = {
    body: data.body || 'A new update is available. Check the app for details.',
    icon: data.icon || 'https://cdn-icons-png.flaticon.com/512/3221/3221776.png',
    badge: data.badge,
    tag: data.tag,
    renotify: data.renotify,
    vibrate: data.vibrate || [200, 100, 200],
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

// Handle notification clicks
self.addEventListener('notificationclick', (event) => {
  console.log('[Service Worker] Notification click Received.');
  event.notification.close(); // Close the notification

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      // Look for an existing client that is already open
      for (const client of clientList) {
        if (client.url && client.url.startsWith(self.location.origin) && 'focus' in client) {
          return client.focus();
        }
      }
      // If no open client, open a new window
      if (clients.openWindow) {
        return clients.openWindow(self.location.origin);
      }
      return null;
    })
  );
});
