// Fremgangen. Hvert svar gemmes på telefonen med det samme; en kopi følger med til databasen, når der er net.
import { naeste, interval } from './fsrs.js'
const NAVN = 'dars.v1', API = 'https://zoxesobxsyaufpqxpjsw.supabase.co/functions/v1/dars'
const ALF = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'
const nyKode = () => [...crypto.getRandomValues(new Uint8Array(16))].map((x) => ALF[x % 32]).join('')
const tom = () => ({ v: 1, k: {}, l: {}, d: {}, f: {}, s: {}, i: { min: 10, sk: 1, vok: true, tid: '07:15', u: 0 } })
let raa = null
try { raa = JSON.parse(localStorage.getItem(NAVN)) } catch { }
export const L = raa && raa.v === 1 ? { ...tom(), ...raa } : tom()
export const M = (() => { try { return JSON.parse(localStorage.getItem(NAVN + '.m')) || {} } catch { return {} } })()   // kun denne telefon: kode, rev, besked
if (!M.kode) { M.kode = nyKode(); gemM() }
export function gemM() { try { localStorage.setItem(NAVN + '.m', JSON.stringify(M)) } catch { } }
export let lagerFejl = false
export function gem(sync = true) {
  try { localStorage.setItem(NAVN, JSON.stringify(L)); lagerFejl = false } catch { lagerFejl = true }
  if (sync) { M.beskidt = 1; planlaeg() }
}
export const dagNr = (d = new Date()) => Math.floor((d.getTime() - d.getTimezoneOffset() * 6e4) / 864e5)
export const iso = (n = dagNr()) => new Date(n * 864e5).toISOString().slice(0, 10)
const nu = () => Math.round(Date.now() / 6e4)

/** kort og opgaver: [S, D, sidste dag, forfalder dag, gange, glemt, sidst (minutter)] */
export function bedoem(id, g, rigtig = g > 1) {
  const t = dagNr(), k = L.k[id], ny = !k
  const n = naeste(k && k[0] ? { S: k[0], D: k[1] } : null, g, k ? t - k[2] : 0)
  L.k[id] = [+n.S.toFixed(3), +n.D.toFixed(3), t, t + (g === 1 ? 1 : interval(n.S)), (k ? k[4] : 0) + 1, (k ? k[5] : 0) + (g === 1 && k ? 1 : 0), nu()]
  taelDag(rigtig, ny); gem()
}
export const forhaandsvis = (id, g) => {
  const k = L.k[id], n = naeste(k && k[0] ? { S: k[0], D: k[1] } : null, g, k ? dagNr() - k[2] : 0)
  return g === 1 ? 0 : interval(n.S)
}
export function kender(id, d = 90) { const t = dagNr(); L.k[id] = [d, 3, t, t + d, 1, 0, nu()]; gem() }
export function taelDag(rigtig, ny) {
  const d = (L.d[iso()] ||= [0, 0, 0, 0]); d[0]++; if (rigtig) d[1]++; if (ny) d[3]++
}
export function taelTid(sek) { const d = (L.d[iso()] ||= [0, 0, 0, 0]); d[2] += Math.round(Math.min(sek, 90)) }
export function svag(maerke, rigtig) { if (!maerke) return; const s = (L.s[maerke] ||= [0, 0]); s[0] = +(s[0] * .92 + (rigtig ? 0 : 1)).toFixed(3); s[1]++ }
export const forfalden = (id, t = dagNr()) => L.k[id] && L.k[id][3] <= t
export const GRAENSE = 10
export function stribe() {
  let t = dagNr(), n = 0
  if ((L.d[iso(t)]?.[0] || 0) < GRAENSE) t--
  while ((L.d[iso(t)]?.[0] || 0) >= GRAENSE) { n++; t-- }
  return n
}
export function flag(id, note) { if (L.f[id] && !L.f[id].x) L.f[id] = { t: nu(), x: 1 }; else L.f[id] = { t: nu(), n: note || '' }; gem() }
export const erFlag = (id) => !!L.f[id] && !L.f[id].x
export function indstil(o) { Object.assign(L.i, o, { u: Date.now() }); gem() }
export function lektionKlar(id, score) { L.l[id] = { t: nu(), s: Math.max(score, L.l[id]?.s || 0) }; gem() }

/** Flet to udgaver af fremgangen: det nyeste svar vinder, intet forsvinder */
export function flet(a, b) {
  if (!b || b.v !== 1) return a
  for (const [i, k] of Object.entries(b.k || {})) if (!a.k[i] || k[6] > a.k[i][6]) a.k[i] = k
  for (const [i, l] of Object.entries(b.l || {})) if (!a.l[i] || l.t > a.l[i].t) a.l[i] = l
  for (const [i, d] of Object.entries(b.d || {})) if (!a.d[i] || d[0] > a.d[i][0]) a.d[i] = d
  for (const [i, f] of Object.entries(b.f || {})) if (!a.f[i] || f.t > a.f[i].t) a.f[i] = f
  for (const [i, s] of Object.entries(b.s || {})) if (!a.s[i] || s[1] > a.s[i][1]) a.s[i] = s
  if ((b.i?.u || 0) > (a.i?.u || 0)) a.i = { ...a.i, ...b.i }
  return a
}
export async function kald(o) {
  const r = await fetch(API, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(o) })
  const j = await r.json().catch(() => ({ fejl: 'serveren svarede ikke rigtigt' }))
  if (!r.ok) throw new Error(j.fejl || 'fejl ' + r.status)
  return j
}
const lyt = new Set(); export const paaSync = (f) => { lyt.add(f); return () => lyt.delete(f) }
export const syncTilstand = { igang: false, sidst: M.sidst || 0, fejl: '' }
const sig = () => { for (const f of lyt) try { f(syncTilstand) } catch { } }
const tom_ = () => !Object.keys(L.k).length && !Object.keys(L.l).length
let ur = 0; export const krog = { koe: () => [] }
function planlaeg() { clearTimeout(ur); ur = setTimeout(() => sync(), 4000) }
export async function sync(tving) {
  if (syncTilstand.igang || (!tving && !M.beskidt && M.rev)) return
  if (tom_() && !M.arvet && !tving) return
  if (navigator.onLine === false) { syncTilstand.fejl = 'Ingen forbindelse'; sig(); return }
  syncTilstand.igang = true; syncTilstand.fejl = ''; sig(); clearTimeout(ur)
  try {
    M.beskidt = 0
    for (let i = 0; i < 4; i++) {
      const traenet = (L.d[iso()]?.[0] || 0) >= GRAENSE ? iso() : null
      const r = await kald({ op: 'gem', kode: M.kode, rev: M.rev || 0, data: L, traenet, koe: M.besked ? krog.koe() : [] })
      if (!r.konflikt) { M.rev = r.rev; break }
      flet(L, r.data); M.rev = r.rev; gem(false)
    }
    syncTilstand.sidst = M.sidst = Date.now()
  } catch (e) { M.beskidt = 1; syncTilstand.fejl = navigator.onLine === false ? 'Ingen forbindelse' : 'Kunne ikke gemme i skyen. Det ligger stadig på telefonen.' }
  syncTilstand.igang = false; gemM(); sig()
}
/** Ny telefon: hent fremgang med den gamle kode */
export async function brugKode(k) {
  k = String(k).toUpperCase().replace(/[^0-9A-Z]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1')
  if (k.length !== 16) throw new Error('Koden har 16 tegn. Du har skrevet ' + k.length + '.')
  const r = await kald({ op: 'hent', kode: k })
  if (!r.rev) throw new Error('Der er ikke gemt noget under den kode.')
  flet(L, r.data); M.kode = k; M.rev = r.rev; gemM(); gem()
}
/** Koden, der fulgte med i adressen, hvis der endnu ikke er øvet noget her (se index.html) */
export const medKode = () => window.medKode && window.medKode !== M.kode && tom_() ? window.medKode : ''
/** Tag koden til sig. Selve fremgangen flettes ind ved næste gemning, også hvis der først kommer net senere. */
export async function arv(k) { M.kode = k; M.rev = 0; M.beskidt = M.arvet = 1; gemM(); await sync(true); return !tom_() }
/** Bruges koden på flere enheder, hentes det nyeste, når appen åbnes */
let hentet = 0
export async function hentNyt() {
  if (!M.rev || M.beskidt || syncTilstand.igang || navigator.onLine === false || Date.now() - hentet < 12e4) return false
  try { hentet = Date.now(); const r = await kald({ op: 'hent', kode: M.kode }); if (!(r.rev > M.rev) || M.beskidt || syncTilstand.igang) return false; flet(L, r.data); M.rev = r.rev; gem(false); syncTilstand.sidst = M.sidst = Date.now(); gemM(); sig(); return true } catch { return false }
}
export const visKode = () => M.kode.replace(/(.{4})(?=.)/g, '$1-')
addEventListener('online', () => sync()); document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && M.beskidt) sync() })
try { navigator.storage?.persist?.() } catch { }
