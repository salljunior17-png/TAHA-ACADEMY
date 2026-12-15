const CACHE_NAME='taha-academy-shell-v1';
self.addEventListener('install',event=>{self.skipWaiting()});
self.addEventListener('activate',event=>{event.waitUntil(self.clients.claim())});
self.addEventListener('push',event=>{
 let payload={title:'TAHA ACADEMY — Rappel de cours',body:'Un cours approche.',url:'/#espace-eleves'};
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
