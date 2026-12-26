// Dars Yawmi virker uden net: alt indhold hentes én gang og ligger på telefonen.
const V = 'dars-97ba70e3'
const FILER = ["./", "app.css", "data/drill.json", "data/kilder.json", "data/laes.json", "data/lektioner.json", "data/ord.json", "data/sarf.json", "fonts/dars-ens.woff2", "fonts/dars-guld.woff2", "fonts/dars-lys.woff2", "fonts/dars-moerk.woff2", "fonts/dars-uden.woff2", "ikon/180.png", "ikon/192.png", "ikon/512.png", "ikon/maske.png", "iphone.webmanifest", "js/app.js", "js/data.js", "js/fsrs.js", "js/lager.js", "js/sarf.js", "js/traening.js", "js/ui.js", "manifest.webmanifest"]
self.addEventListener('install', (e) => e.waitUntil(caches.open(V).then((c) => c.addAll(FILER.map((f) => new Request(f, { cache: 'reload' }))))))
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith('dars-') && x !== V).map((x) => caches.delete(x)))).then(() => self.clients.claim())))
self.addEventListener('message', (e) => { if (e.data === 'skift') self.skipWaiting() })
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url)
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(new URL('./', location).pathname)) return
  e.respondWith((async () => {
    const c = await caches.open(V), s = e.request.mode === 'navigate' ? await c.match('./') : await c.match(e.request, { ignoreSearch: true })
    return s || fetch(e.request).catch(() => c.match('./'))
  })())
})
// Den daglige besked
self.addEventListener('push', (e) => {
  let d = {}; try { d = e.data.json() } catch { }
  const n = d.notification || d
  e.waitUntil(Promise.all([self.registration.showNotification(n.title || 'Dagens arabisk', { body: n.body || 'Ti minutter er nok i dag.', lang: 'da', tag: 'dars', icon: 'ikon/192.png', badge: 'ikon/192.png', data: n.navigate || './' }), self.navigator.setAppBadge?.(1).catch(() => { })]))
})
self.addEventListener('notificationclick', (e) => {
  e.notification.close(); const maal = new URL(e.notification.data || './', self.registration.scope).href
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((k) => { const f = k.find((x) => x.url.startsWith(self.registration.scope)); return f ? f.focus() : self.clients.openWindow(maal) }))
})
