self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(clients.claim()));

self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data?.json() ?? {};
  } catch {
    data = { body: event.data?.text() };
  }

  event.waitUntil(
    self.registration.showNotification(data.title || "ENTOTO", {
      body: data.body || "You have a new update from ENTOTO.",
      icon: data.icon || "/icon-192.png",
      badge: data.badge || "/badge-96.png",
      ...(data.image && { image: data.image }),
      ...(data.tag && { tag: data.tag }), // e.g. "order-1234"
      timestamp: Date.now(),
      data: { url: data.url || "/" },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  let url = new URL(event.notification.data?.url || "/", self.location.origin);
  if (url.origin !== self.location.origin) url = new URL("/", self.location.origin);

  event.waitUntil((async () => {
    const [client] = await clients.matchAll({ type: "window", includeUncontrolled: true });
    if (client) {
      try {
        await client.navigate(url.href);
        return await client.focus();
      } catch {}
    }
    return clients.openWindow(url.href);
  })());
});