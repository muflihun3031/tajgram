const CACHE='tajgram-shell-v5';const FILES=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method==='GET'&&new URL(e.request.url).origin===location.origin)e.respondWith(fetch(e.request).catch(()=>caches.match(e.request).then(r=>r||caches.match('./index.html'))))});

self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{const c=l.find(x=>x.url.includes('/tajgram/'));return c?c.focus():clients.openWindow('./')}))});

self.addEventListener('push',e=>{let d={};try{d=e.data.json()}catch(x){}
e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{if(l.some(c=>c.focused))return;return self.registration.showNotification(d.title||'Tajgram',{body:d.body||'Паёми нав',tag:d.tag||'tajgram',renotify:true,icon:'icon-192.png',vibrate:[200,100,200]})}))});
