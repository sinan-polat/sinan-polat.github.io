// Vejen: tre niveauer, emner med prøver, låse, mestring og point. Kun reglerne; siderne ligger i app.js.
import { L, M, gem, gemM, iso, dagNr } from './lager.js'
import { D } from './data.js'

const FOER = { b: 'a', c: 'b' }, KRAV = .8
export const NIV = ['a', 'b', 'c']
export const niveau = (n) => D.vej.niveau.find((x) => x.id === n)
export const modul = (id) => D.vej.modul[id]
/** resultatet af en prøve: {t: hvornår, s: bedste procent, n: forsøg, ok: bestået, v: det, der manglede, o: øvet siden sidst} */
export const resultat = (id) => L.l['p:' + id]
export const niveauBestaaet = (n) => !!resultat(n.toUpperCase())?.ok
export const niveauAaben = (n) => !FOER[n] || niveauBestaaet(FOER[n])
export const bestaaet = (id) => !!resultat(id)?.ok || niveauBestaaet(modul(id).niv)
export const aaben = (id) => { const m = modul(id); return !!m && niveauAaben(m.niv) && (!m.foer || bestaaet(m.foer)) }
export const lekAaben = (id) => !!L.l[id] || !D.hjem[id] || aaben(D.hjem[id])
export const saetAaben = (id) => !D.hjem[id] || aaben(D.hjem[id])
/** det niveau, han arbejder på: det højeste, der er åbent */
export const mitNiveau = () => NIV.filter(niveauAaben).pop()
export const emner = (n) => D.vej.niveau.find((x) => x.id === n).m
export const emneTal = (n) => { const m = emner(n); return [m.filter(bestaaet).length, m.length] }
/** hvorfor er det låst? -> [tekst, emne der skal bestås] */
export function laas(id) {
  const m = modul(id)
  if (!niveauAaben(m.niv)) { const f = FOER[m.niv]; return [`Åbner, når du har bestået niveauprøven i ${niveau(f).n}.`, f.toUpperCase()] }
  return [`Åbner, når du har bestået prøven i »${modul(m.foer).n}«.`, m.foer]
}

// ---------- mestring: 0-100 for hvert læringsmål. Et rigtigt svar trækker op mod 100, et forkert tager en fjerdedel
export const mest = (id) => { const s = L.s['m:' + id]; return s ? s[0] : L.l[id] ? Math.round(L.l[id].s * .6) : 0 }
export const MESTRET = 80
export function maerkMaal(id, ok, vaegt = 1) {
  const k = 'm:' + id, s = L.s[k] || [mest(id), 0], ny = ok ? s[0] + (100 - s[0]) * Math.min(.4, .2 * vaegt) : s[0] * .74
  const fra = Math.round(s[0]); L.s[k] = [+ny.toFixed(1), s[1] + 1]; return [fra, Math.round(ny)]
}
const snit = (a) => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0
export const ordIgang = (saet) => { const k = saet.flatMap((s) => D.saetMap[s].k); return [k.filter((i) => L.k[i]).length, k.length] }
/** hvor langt er han i et emne, 0-1 */
export function fremgang(id) {
  const m = modul(id), d = []
  if (m.lek.length) d.push(snit(m.lek.map((l) => Math.min(1, mest(l) / MESTRET))))
  if (m.saet.length) { const [a, b] = ordIgang(m.saet); d.push(a / b) }
  if (m.laes.length) d.push(snit(m.laes.map((l) => L.l[l] ? 1 : 0)))
  return snit(d)
}
/** de læringsmål, der halter mest blandt dem, han er begyndt på */
export const svage = (n = 4) => D.lek.filter((l) => (L.l[l.id] || L.s['m:' + l.id]) && mest(l.id) < MESTRET).sort((a, b) => mest(a.id) - mest(b.id)).slice(0, n).map((l) => l.id)
export const mestrede = () => D.lek.filter((l) => mest(l.id) >= MESTRET).length

// ---------- point
export const point = () => Object.values(L.d).reduce((a, d) => a + (d[4] || 0), 0)
export function givPoint(n) { const d = (L.d[iso()] ||= [0, 0, 0, 0]); d[4] = (d[4] || 0) + n }
/** svære opgaver giver mere; andet forsøg og hjælp giver halvt */
export function vaerdi(x) {
  const p = x.id && D.kort[x.id] ? ({ ar: 5, mc: 5, lyt: 8, hul: 8, mcr: 8, da: 10, byg: 12, stav: 12 }[x.m] || 5) : ({ 1: 10, 2: 15, 3: 20 }[x.s || D.opg[x.id]?.s || 1])
  return Math.round(p * (x.n || x.hjulpet ? .5 : 1))
}

// ---------- prøver
const bland = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[a[i], a[j]] = [a[j], a[i]] } return a }
/** vælg n opgaver i en lektion: helst de svære, og helst ikke dem fra sidste forsøg */
function vaelg(lek, n, sidst) {
  const v = (o) => (sidst.has(o) ? 4 : 0) + ((D.opg[o].s || 1) === 1 ? 1.2 : 0) + Math.random() * 1.6
  return D.lekOpg[lek].map((o) => [v(o), o]).sort((a, b) => a[0] - b[0]).slice(0, n).map((x) => ({ id: x[1], m: 'opg' }))
}
const ORDM = ['mcr', 'hul', 'mc', 'stav', 'mcr', 'hul']
const ordOpg = (ids, n) => bland(ids).slice(0, n).map((id, i) => { const m = ORDM[i % ORDM.length]; return { id, m: m === 'stav' && !kanStaves(id) ? 'mcr' : m } })
export const stavord = (k) => k.a.split(/ – | ج /)[0].replace(/[؟!.…]/g, '').trim()
export const kanStaves = (id) => { const w = stavord(D.kort[id]), n = w.replace(/[\u064b-\u0652\u0670]/g, '').length; return !/ /.test(w) && n >= 3 && n <= 7 }
export function proeve(id) {
  const sidst = new Set(M.proevet?.[id] || []), stort = id.length === 1 && id === id.toUpperCase(); let k = []
  if (stort) {
    const m = emner(id.toLowerCase()).map(modul), bunker = bland(m.filter((x) => x.lek.length)).map((x) => bland(x.lek)), lek = [], saet = m.flatMap((x) => x.saet), laes = m.flatMap((x) => x.laes)
    while (lek.length < 14 && bunker.some((b) => b.length)) bunker.forEach((b) => { if (b.length && lek.length < 14) lek.push(b.pop()) })   // lidt fra hvert emne
    k = [...lek.flatMap((l) => vaelg(l, 1, sidst)), ...m.filter((x) => x.saet.length).flatMap((x) => ordOpg(x.saet.flatMap((s) => D.saetMap[s].k), Math.max(1, Math.round(8 / m.filter((y) => y.saet.length).length)))), ...bland(laes).slice(0, 2).flatMap((l) => vaelg(l, 1, sidst))]
    if (!saet.length) k = k.slice(0, 24)
  } else {
    const m = modul(id), n = 12
    if (m.lek.length) { const pr = Math.max(2, Math.ceil(n / m.lek.length)); k.push(...m.lek.flatMap((l) => vaelg(l, pr, sidst))) }
    if (m.saet.length) k.push(...ordOpg(m.saet.flatMap((s) => D.saetMap[s].k), m.lek.length ? 4 : 14))
    if (m.laes.length) k.push(...m.laes.flatMap((l) => vaelg(l, Math.max(2, Math.ceil(n / m.laes.length)), sidst)))
    k = bland(k).slice(0, m.lek.length > 4 ? 15 : 14)
  }
  k = bland(k); return { k, krav: Math.ceil(k.length * KRAV) }
}
export const proeveAntal = (id) => { const { k, krav } = proeve(id); return [k.length, krav] }
/** gem prøvens udfald. fejl = [id på lektion, sæt eller tekst, …] */
export function afgoer(id, rig, af, fejl, spurgt, ord = []) {
  const foer = resultat(id), s = Math.round(rig / af * 100), ok = rig >= Math.ceil(af * KRAV)
  L.l['p:' + id] = { t: Math.round(Date.now() / 6e4), s: Math.max(s, foer?.s || 0), n: (foer?.n || 0) + 1, ok: ok || foer?.ok ? 1 : 0, v: ok ? [] : [...new Set(fejl)], f: ok ? [] : ord.slice(0, 20), o: 0 };
  (M.proevet ||= {})[id] = spurgt; gemM(); gem(); return { s, ok, foerste: ok && !foer?.ok }
}
export function oevet(id) { const r = resultat(id); if (r) { r.o = 1; r.t = Math.round(Date.now() / 6e4); gem() } }
/** efter en prøve, der ikke er bestået, skal det svage øves, før den kan tages igen */
export const skalOeves = (id) => { const r = resultat(id); return !!r && !r.ok && r.v?.length > 0 && !r.o }

// ---------- det næste på vejen
const lektioner = (spor) => D.lek.filter((l) => l.spor === spor)
export const naesteLek = (spor) => { const m = Object.values(D.vej.modul).filter((x) => x.spor === spor && x.lek.length); for (const x of m) if (aaben(x.id) && !bestaaet(x.id)) { const l = x.lek.find((i) => !L.l[i]); if (l) return D.lek.find((y) => y.id === l) } return null }
export const sporTal = (spor) => { const a = lektioner(spor); return [a.filter((l) => L.l[l.id]).length, a.length] }
/** næste skridt i et emne: næste lektion, sæt eller tekst, ellers prøven */
export function naesteTrin(id) {
  const m = modul(id), l = m.lek.find((i) => !L.l[i]); if (l) return ['lek', l]
  const s = m.saet.find((i) => { const [a, b] = ordIgang([i]); return a < b }); if (s) return ['saet', s]
  const t = m.laes.find((i) => !L.l[i]); if (t) return ['laes', t]
  return ['proeve', id]
}
/** de emner, han er i gang med, det mest nærliggende først */
export const iGang = () => { const n = mitNiveau(); return emner(n).filter((id) => aaben(id) && !bestaaet(id)) }
