const CACHE_NAME = "taha-academy-shell-v44";
const CORE = ["/", "/index.html", "/manifest.webmanifest", "/icons/taha-192.png", "/icons/taha-512.png"];
self.addEventListener("message", event => { if (event.data && event.data.type === "TAHA_SKIP_WAITING") self.skipWaiting(); });
self.addEventListener("install", event => {
  // Do not make installation wait for the large JavaScript bundle or remote APIs.
  event.waitUntil(self.skipWaiting());
});
self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith("taha-academy-") && key !== CACHE_NAME).map(key => caches.delete(key)));
    const cache = await caches.open(CACHE_NAME);
    // Cache only the small document shell during activation; never block app startup on the full bundle.
    for (const url of CORE) {
      try { const response = await fetch(url, {cache:"reload"}); if (response.ok) await cache.put(url, response); } catch (_) {}
    }
    await self.clients.claim();
  })());
});
self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) return;
  if (request.mode === "navigate") {
    event.respondWith((async () => {
      try {
        const response = await fetch(request);
        if (response && response.ok) {
          const cache = await caches.open(CACHE_NAME);
          await cache.put("/index.html", response.clone());
        }
        return response;
      } catch (_) {
        return (await caches.match("/index.html")) || (await caches.match("/")) || Response.error();
      }
    })());
    return;
  }
  if (["script", "style", "image", "font"].includes(request.destination)) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      try {
        const response = await fetch(request);
        if (response && response.ok) await cache.put(request, response.clone());
        return response;
      } catch (_) {
        return (await cache.match(request)) || Response.error();
      }
    })());
  }
});
self.addEventListener("push", event => {
  let data = {title:"TAHA ACADEMY",body:"Un rappel spirituel vous attend.",url:"/#vie-spirituelle",tag:"taha-spiritual"};
  try { if (event.data) data = {...data, ...event.data.json()}; } catch (_) { if (event.data) data.body = event.data.text(); }
  const incomingCall = data.kind === "incoming_call" || data.kind === "incoming_call_request";
  event.waitUntil(self.registration.showNotification(data.title, {
    body:data.body,
    tag:data.tag||"taha-reminder",
    renotify:true,
    requireInteraction:true,
    icon:"/icons/taha-icon.svg",
    badge:"/icons/taha-icon.svg",
    vibrate:incomingCall ? [900,250,900,250,1400,350,900,250,1400] : [500,250,500,250,900],
    actions:incomingCall ? [{action:"answer",title:"Décrocher"},{action:"open",title:"Ouvrir TAHA"}] : [],
    data:{url:data.url||"/#vie-spirituelle",kind:data.kind||"reminder"}
  }));
});
self.addEventListener("notificationclick", event => {
  event.notification.close();
  // Both "Décrocher" and "Ouvrir TAHA" open the secure invitation. The user
  // must still authenticate and explicitly join; a web notification cannot
  // silently take microphone/camera control like native telephony.
  const rawUrl = event.notification.data?.url || "/#vie-spirituelle";
  const url = new URL(rawUrl, self.location.origin).href;
  event.waitUntil((async () => {
    const list = await clients.matchAll({type:"window",includeUncontrolled:true});
    for (const client of list) {
      if ("focus" in client) { await client.focus(); if ("navigate" in client) await client.navigate(url); return; }
    }
    if (clients.openWindow) await clients.openWindow(url);
  })());
});
