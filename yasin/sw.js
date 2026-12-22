// Gemmer appens egne filer, så storskærm og telefon virker selv med dårligt net.
// Forbindelsen til Supabase går altid direkte over nettet.
const C='yasin-v38';
const FILES=['./','index.html','config.js','supabase.js','qr.js','manifest.webmanifest','collar.jpg','icon-192.png','icon-512.png','apple-touch-icon.png','fonts/fonts.css',
'fonts/noto-naskh-arabic-arabic-wght-normal.woff2','fonts/amiri-arabic-400-normal.woff2','fonts/amiri-latin-400-normal.woff2','fonts/amiri-latin-ext-400-normal.woff2'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return;
  // netværk først (så rettelser kommer med), cache som reserve
  e.respondWith(fetch(e.request).then(r=>{if(r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('index.html'))));
});
