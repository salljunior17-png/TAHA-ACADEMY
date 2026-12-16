const CACHE_NAME='taha-academy-shell-v3';
const APP_SHELL=['/','/index.html','/styles.css','/app.js','/i18n.js','/prayer.js','/pwa.js','/manifest.webmanifest','/icons/taha-icon.svg'];
self.addEventListener('install',event=>{event.waitUntil((async()=>{const cache=await caches.open(CACHE_NAME);await Promise.allSettled(APP_SHELL.map(url=>cache.add(url)));await self.skipWaiting()})())});
self.addEventListener('activate',event=>{event.waitUntil((async()=>{const keys=await caches.keys();await Promise.all(keys.filter(key=>key.startsWith('taha-academy-shell-')&&key!==CACHE_NAME).map(key=>caches.delete(key)));await self.clients.claim()})())});
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url);
 if(req.method!=='GET'||url.origin!==self.location.origin||!APP_SHELL.includes(url.pathname))return;
 event.respondWith((async()=>{const cache=await caches.open(CACHE_NAME);try{const fresh=await fetch(req);if(fresh.ok)cache.put(req,fresh.clone());return fresh}catch(_){return (await cache.match(req))||(req.mode==='navigate'?await cache.match('/'):Response.error())}})());
});
self.addEventListener('push',event=>{
 let payload={title:'طه أكاديمية — تذكير بالدرس',body:'اقترب موعد الدرس.',url:'/#espace-eleves'};
 try{if(event.data)payload={...payload,...event.data.json()}}catch(_){}
 event.waitUntil(self.registration.showNotification(payload.title,{body:payload.body,icon:'/icons/taha-icon.svg',badge:'/icons/taha-icon.svg',tag:payload.tag||'taha-course-reminder',requireInteraction:true,data:{url:payload.url||'/#espace-eleves'}}));
});
self.addEventListener('notificationclick',event=>{
 event.notification.close();
 const target=new URL(event.notification.data?.url||'/#espace-eleves',self.location.origin).href;
 event.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(list=>{
  for(const client of list){if('focus'in client){client.navigate(target);return client.focus()}}
  return self.clients.openWindow?self.clients.openWindow(target):undefined;
 }));
});
