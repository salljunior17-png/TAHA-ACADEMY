/* TAHA ACADEMY — bounded network-first cache recovery */
const CACHE_NAME='taha-academy-shell-v27';
const CACHE_PREFIX='taha-academy-shell-';
const APP_SHELL=['/','/index.html','/styles.css','/app.js','/i18n.js','/prayer.js','/pwa.js','/site-ui.js','/manifest.webmanifest','/icons/taha-icon.svg','/icons/taha-icon-192.svg','/icons/taha-icon-512.svg'];

async function fetchWithTimeout(request, timeoutMs=7000){
 const controller=new AbortController();
 const timer=setTimeout(()=>controller.abort(),timeoutMs);
 try{
  const source=request instanceof Request?request:new Request(request);
  return await fetch(new Request(source,{signal:controller.signal,cache:'no-store'}));
 }finally{clearTimeout(timer)}
}

self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(CACHE_NAME);
  // Preserve a working offline shell from the previous version before replacing it.
  const oldKeys=(await caches.keys()).filter(key=>key.startsWith(CACHE_PREFIX)&&key!==CACHE_NAME);
  for(const oldKey of oldKeys){
   const oldCache=await caches.open(oldKey);
   await Promise.allSettled(APP_SHELL.map(async path=>{
    if(await cache.match(path))return;
    const saved=await oldCache.match(path);
    if(saved)await cache.put(path,saved);
   }));
  }
  // Network refreshes are bounded; a slow or unavailable asset cannot stall installation.
  await Promise.allSettled(APP_SHELL.map(async path=>{
   try{
    const response=await fetchWithTimeout(path,2500);
    if(response.ok)await cache.put(path,response);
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
    const fresh=await fetchWithTimeout(req,2500);
    if(fresh.ok){await cache.put('/',fresh.clone());await cache.put('/index.html',fresh.clone())}
    if(fresh.ok||fresh.status<500)return fresh;
   }catch(_){}
   return (await cache.match('/'))||(await cache.match('/index.html'))||
    new Response('Connexion indisponible. Vérifiez Internet puis rechargez TAHA ACADEMY.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});
  })());
  return;
 }
 if(!APP_SHELL.includes(url.pathname))return;
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE_NAME),key=url.pathname;
  try{
   const fresh=await fetchWithTimeout(req,7000);
   if(fresh.ok)await cache.put(key,fresh.clone());
   if(fresh.ok||fresh.status<500)return fresh;
  }catch(_){}
  return (await cache.match(key))||Response.error();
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
