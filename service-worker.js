const CACHE_NAME="taha-academy-pwa-v1";
self.addEventListener("install",event=>{self.skipWaiting();});
self.addEventListener("activate",event=>{event.waitUntil(self.clients.claim());});
self.addEventListener("push",event=>{let data={title:"TAHA ACADEMY",body:"Un rappel spirituel vous attend.",url:"/#vie-spirituelle",tag:"taha-spiritual"};try{if(event.data)data={...data,...event.data.json()};}catch(_){if(event.data)data.body=event.data.text();}
 event.waitUntil(self.registration.showNotification(data.title,{body:data.body,tag:data.tag||"taha-reminder",renotify:true,requireInteraction:true,icon:"/icons/taha-icon.svg",badge:"/icons/taha-icon.svg",vibrate:[500,250,500,250,900],data:{url:data.url||"/#vie-spirituelle"}}));
});
self.addEventListener("notificationclick",event=>{event.notification.close();const url=event.notification.data?.url||"/#vie-spirituelle";event.waitUntil((async()=>{const list=await clients.matchAll({type:"window",includeUncontrolled:true});for(const client of list){if("focus"in client){await client.focus();if("navigate"in client)await client.navigate(url);return;}}if(clients.openWindow)await clients.openWindow(url);})());});
