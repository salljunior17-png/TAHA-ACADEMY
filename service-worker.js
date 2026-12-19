/* TAHA ACADEMY — version-safe network-first PWA shell */
const CACHE_NAME='taha-academy-shell-v101';
const CACHE_PREFIX='taha-academy-shell-';
const APP_SHELL=[
 '/', '/index.html',
 '/styles.css?v=74',
 '/app.js?v=101',
 '/login.js?v=1',
 '/online.js?v=9',
 '/i18n.js?v=11',
 '/prayer.js?v=22',
 '/pwa.js?v=48',
 '/site-ui.js?v=12',
 '/akhdari.css?v=1',
 '/akhdari.js?v=1',
 '/alphabet-tools.js?v=1',
 '/alphabet-tools.js?v=1',
 '/manifest.webmanifest',
 '/icons/taha-icon.svg',
 '/icons/taha-icon-192.svg',
 '/icons/taha-icon-512.svg'
];
const SHELL_URLS=new Set(APP_SHELL.map(path=>new URL(path,self.location.origin).href));

async function fetchWithTimeout(request,timeoutMs=7000){
 const source=request instanceof Request?request:new Request(new URL(request,self.location.origin));
 const controller=new AbortController();
 const timer=setTimeout(()=>controller.abort(),timeoutMs);
 try{return await fetch(new Request(source,{signal:controller.signal,cache:'no-store'}))}
 finally{clearTimeout(timer)}
}

self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(CACHE_NAME);
  // Reuse only byte-for-byte versioned URLs. Never mix an old app.js with a new index.html.
  const oldKeys=(await caches.keys()).filter(key=>key.startsWith(CACHE_PREFIX)&&key!==CACHE_NAME);
  for(const oldKey of oldKeys){
   const oldCache=await caches.open(oldKey);
   await Promise.allSettled(APP_SHELL.map(async path=>{
    const url=new URL(path,self.location.origin).href;
    if(await cache.match(url))return;
    const saved=await oldCache.match(url);
    if(saved)await cache.put(url,saved);
   }));
  }
  await Promise.allSettled(APP_SHELL.map(async path=>{
   const request=new Request(new URL(path,self.location.origin),{cache:'reload'});
   try{
    const response=await fetchWithTimeout(request,7000);
    if(response.ok)await cache.put(request.url,response);
   }catch(_){}
  }));
  await self.skipWaiting();
 })());
});

self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  await self.clients.claim();
  const keys=await caches.keys();
  await Promise.all(keys.filter(key=>key.startsWith(CACHE_PREFIX)&&key!==CACHE_NAME).map(key=>caches.delete(key)));
 })());
});

self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url);
 if(req.method!=='GET'||url.origin!==self.location.origin)return;

 if(req.mode==='navigate'){
  event.respondWith((async()=>{
   const cache=await caches.open(CACHE_NAME);
   try{
    const fresh=await fetchWithTimeout(req,7000);
    if(fresh.ok)await cache.put(req.url,fresh.clone());
    if(fresh.ok||fresh.status<500)return fresh;
   }catch(_){}
   return (await cache.match(req.url))||
    (await cache.match(new URL('/',self.location.origin).href))||
    new Response('Connexion indisponible. Vérifiez Internet puis rechargez TAHA ACADEMY.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});
  })());
  return;
 }

 // Cache only the exact, versioned shell assets listed above.
 if(!SHELL_URLS.has(req.url)||url.pathname==='/'||url.pathname==='/index.html')return;
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE_NAME);
  try{
   const fresh=await fetchWithTimeout(req,7000);
   if(fresh.ok)await cache.put(req.url,fresh.clone());
   if(fresh.ok||fresh.status<500)return fresh;
  }catch(_){}
  return (await cache.match(req.url))||Response.error();
 })());
});

self.addEventListener('push',event=>{
 let payload={title:'طه أكاديمية — تذكير بالدرس',body:'اقترب موعد الدرس.',url:'/#espace-eleves'};
 try{if(event.data)payload={...payload,...event.data.json()}}catch(_){}
 event.waitUntil(self.registration.showNotification(payload.title,{body:payload.body,icon:'/icons/taha-icon-192.svg',badge:'/icons/taha-icon-192.svg',tag:payload.tag||'taha-course-reminder',requireInteraction:true,silent:false,data:{url:payload.url||'/#espace-eleves'}}));
});
self.addEventListener('notificationclick',event=>{
 event.notification.close();
 const target=new URL(event.notification.data?.url||'/#espace-eleves',self.location.origin).href;
 event.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(list=>{
  for(const client of list){if('focus'in client){client.navigate(target);return client.focus()}}
  return self.clients.openWindow?self.clients.openWindow(target):undefined;
 }));
});
