// Offline-Speicher. Jede Version wird komplett geladen und erst dann benutzt, so mischen sich nie alte und neue Dateien.
const V='2026-12-23.4',C='bowl-'+V;
const F=['./','index.html','foods.js','app.js','scanner.js','scanner.wasm','manifest.webmanifest','serif.woff2','sans.woff2','icon-180.png','icon-512.png','pets/avy.png','pets/berry.png','pets/nami.png','pets/bana.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('bowl-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.includes('/reminders/'))return;
  e.respondWith(caches.open(C).then(c=>c.match(e.request,{ignoreSearch:true}).then(hit=>hit||fetch(e.request))));
});
