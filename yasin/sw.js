// Samlet, versionsmærket kopi af præsentationen. Ingen ekstern trafik i cachen.
const prefix='ys2:'+self.registration.scope+':'
const cacheName=prefix+'film-8'
// Store billeder til "Film" hentes først, når temaet bruges, og gemmes for sig.
const storeName=prefix+'film-lager-3'
const large=new URL('film/',self.registration.scope).href
const files=[
  "app.js",
  "apple-touch-icon.png",
  "config.js",
  "content.js",
  "design.css",
  "film.css",
  "film.js",
  "film/by-slukket.webp",
  "film/by.webp",
  "film/gaard.webp",
  "film/hal.webp",
  "film/hav.webp",
  "film/jord.webp",
  "film/maane.webp",
  "film/oase.webp",
  "film/skib.webp",
  "film/slette.webp",
  "film/sol.webp",
  "film/timeglas.webp",
  "film/vaeg.webp",
  "fonts.css",
  "fonts/amiri-arabic-400-normal.woff2",
  "fonts/amiri-latin-400-normal.woff2",
  "fonts/amiri-latin-ext-400-normal.woff2",
  "fonts/inter-latin-ext-wght-normal.woff2",
  "fonts/inter-latin-wght-normal.woff2",
  "fonts/noto-naskh-arabic-arabic-wght-normal.woff2",
  "fonts/source-serif-4-latin-ext-wght-normal.woff2",
  "fonts/source-serif-4-latin-wght-normal.woff2",
  "icon-192.png",
  "icon-512.png",
  "icon-maskable.png",
  "index.html",
  "lib/icons.js",
  "lib/qr.js",
  "lib/supabase.js",
  "link.js",
  "live.js",
  "manifest.webmanifest",
  "model.js",
  "mood.js",
  "ornament.js",
  "remote.css",
  "remote.js",
  "views.js"
]
const urls=new Set(files.map(path=>new URL(path,self.registration.scope).href))
self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
 const store=await caches.open(cacheName)
 await store.addAll([...urls].map(url=>new Request(url,{cache:'reload'})))
 })())
})
// Opdater først, når de gamle faner er lukket. Undgå skift midt i et oplæg.
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
 for(const key of await caches.keys()){
 if(key.startsWith(prefix)&&key!==cacheName&&key!==storeName)await caches.delete(key)
 }
 await self.clients.claim()
 })())
})
self.addEventListener('fetch',event=>{
 const r=event.request,u=new URL(r.url)
 if(r.method!=='GET'||!u.href.startsWith(self.registration.scope))return
 u.search='';u.hash=''
 if(u.href===self.registration.scope)u.pathname+='index.html'
 if(!urls.has(u.href)){
 if(u.href.startsWith(large+'4k/')||u.href.startsWith(large+'live/'))event.respondWith(keep(u.href))
 return
 }
 event.respondWith(caches.open(cacheName).then(async cache=>(await cache.match(u.href))||fetch(r)))
})
async function keep(url){
 const store=await caches.open(storeName),hit=await store.match(url)
 if(hit)return hit
 const answer=await fetch(url)
 if(answer.ok)await store.put(url,answer.clone())
 return answer
}
