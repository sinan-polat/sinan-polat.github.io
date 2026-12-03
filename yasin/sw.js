// Gemmer appens egne filer, så storskærm og telefon virker selv med dårligt net.
// Forbindelsen til Supabase går altid direkte over nettet.
const C='yasin-v22';
const FILES=['./','index.html','config.js','supabase.js','manifest.webmanifest','bg.jpg','collar.jpg','icon-192.png','icon-512.png','apple-touch-icon.png','fonts/fonts.css',
'fonts/Alegreya-400-latin.woff2','fonts/Alegreya-400-latin-ext.woff2','fonts/Alegreya-400i-latin.woff2','fonts/Alegreya-500-latin.woff2',
'fonts/Amiri-400-arabic.woff2','fonts/Amiri-700-arabic.woff2','fonts/Amiri-400-latin.woff2','fonts/ScheherazadeNew-400-arabic.woff2','fonts/ScheherazadeNew-600-arabic.woff2','three.module.min.js','scenes3d.js','quran/meta.json','quran/ar.json','quran/no.json','quran/en.json'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return;
  // netværk først (så rettelser kommer med), cache som reserve
  e.respondWith(fetch(e.request).then(r=>{if(r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('index.html'))));
});
