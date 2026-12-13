const prefix='mahaliana:'+self.registration.scope+':',cache=prefix+'github-1'
self.oninstall=e=>e.waitUntil(caches.open(cache).then(c=>c.addAll(['./','index.html','app.js','paysage.svg','192.png','512.png','manifest.webmanifest'])).then(()=>self.skipWaiting()))
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==cache).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))
self.onfetch=e=>{if(e.request.method==='GET')e.respondWith(caches.open(cache).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))}
