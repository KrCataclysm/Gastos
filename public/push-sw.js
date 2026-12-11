/* Importado pelo service worker gerado pelo Workbox (workbox.importScripts). */
self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = { body: event.data ? event.data.text() : "" };
  }
  const title = data.title || "Contas do mês";
  event.waitUntil(
    self.registration.showNotification(title, {
      body: data.body || "Você tem contas para conferir.",
      icon: "icons/icon-192.png",
      badge: "icons/icon-192.png",
      tag: "bill-reminder",
      renotify: true,
      data: { url: data.url || "contas-do-mes" },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const target = new URL(event.notification.data?.url || "contas-do-mes", self.registration.scope).href;
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
      for (const c of list) {
        if (c.url.startsWith(self.registration.scope) && "focus" in c) {
          c.navigate(target);
          return c.focus();
        }
      }
      return self.clients.openWindow(target);
    }),
  );
});
