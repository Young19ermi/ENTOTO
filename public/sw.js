self.addEventListener("push", (event) => {
  let data = {};

  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = {
      title: "ENTOTO",
      body: event.data?.text() || "You have a new notification.",
    };
  }

  const title = data.title || "ENTOTO";

  const options = {
    body: data.body || "You have a new update from ENTOTO.",

    // Main ENTOTO branding
    icon: data.icon || "/icon-192.png",

    // Small notification badge
    badge: data.badge || "/notification-badge.png",

    // Optional large image, such as a product or delivery image
    ...(data.image ? { image: data.image } : {}),

    // Group related notifications
    tag: data.tag || "entoto-notification",

    // Allow newer notifications with the same tag to replace older ones
    renotify: false,

    // Native notification timestamp
    timestamp: Date.now(),

    data: {
      url: data.url || "/",
    },
  };

  event.waitUntil(
    self.registration.showNotification(title, options),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  const targetUrl = new URL(
    event.notification.data?.url || "/",
    self.location.origin,
  ).href;

  event.waitUntil(
    clients.matchAll({
      type: "window",
      includeUncontrolled: true,
    }).then((windowClients) => {
      for (const client of windowClients) {
        if (
          client.url.startsWith(self.location.origin) &&
          "focus" in client
        ) {
          client.navigate(targetUrl);
          return client.focus();
        }
      }

      return clients.openWindow(targetUrl);
    }),
  );
});