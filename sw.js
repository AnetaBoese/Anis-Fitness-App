// Offline-Speicher: zeigt sofort die gespeicherte Version und holt im Hintergrund die neue.
const C='bowl-v10', F=['./','index.html','foods.js','app.js','scanner.js','scanner.wasm','manifest.webmanifest','serif.woff2','sans.woff2','icon-180.png','icon-512.png','pets/avy.png','pets/berry.png','pets/nami.png','pets/bana.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('bowl-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith(caches.open(C).then(async c=>{
    const hit=await c.match(e.request,{ignoreSearch:true});
    const net=fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok)return c.put(e.request,r.clone()).then(()=>r);return r});
    if(hit){e.waitUntil(net.catch(()=>{}));return hit}
    return net;
  }));
});
