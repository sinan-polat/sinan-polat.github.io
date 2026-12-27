// Indholdet og det, man kan slå op om hvert ord: kilde, rod, hyppighed.
import { h, ar, tx, arab, ark, ikon, rens, laesOp, harStemme, tik, toast, vokal } from './ui.js'
import { L, erFlag, flag, kender, dagNr, gem } from './lager.js'
import { husk } from './fsrs.js'
import { regelChip, kildeChip, kildeArk, refNavn } from './kilde.js'
import { ordForOrd } from './uddyb.js'
export { regelChip, kildeChip, kildeArk, refNavn }
/** hjem: sæt, lektion eller tekst -> emnet, det hører til. lekOpg: lektion eller tekst -> dens opgaver. dyb: uddybninger. glos: ord for ord */
export const D = { kort: {}, saet: [], saetMap: {}, lek: [], opg: {}, lekOpg: {}, kilder: {}, drill: null, sarf: null, laes: [], vej: { niveau: [], modul: {} }, hjem: {}, dyb: {}, glos: null }
const V = document.documentElement.dataset.v || '1'
export const hentFil = (n) => fetch(`data/${n}.json?v=${V}`).then((r) => { if (!r.ok) throw new Error(n); return r.json() })
export async function indlaes() {
  const [o, l, k, r, v] = await Promise.all(['ord', 'lektioner', 'kilder', 'laes', 'vej'].map(hentFil))
  D.kort = o.kort; D.saet = o.saet; D.lek = l; D.kilder = k; D.laes = r; D.vej = v
  for (const s of o.saet) D.saetMap[s.id] = s
  for (const x of [...l, ...r]) { D.lekOpg[x.id] = x.o.map((p) => p.id); for (const p of x.o) D.opg[p.id] = { ...p, lek: x.id, spor: x.spor } }
  for (const m of Object.values(v.modul)) for (const i of [...m.lek, ...m.saet, ...m.laes]) D.hjem[i] = m.id
  // forklaringerne og gloserne er store og først nødvendige, når man øver
  hentFil('dyb').then((x) => { D.dyb = x }).catch(() => { }); hentFil('glos').then((x) => { D.glos = x }).catch(() => { }); setTimeout(() => D.drill || hentFil('drill').then((x) => { D.drill = x }).catch(() => { }), 1500)
}
/** navnet på en lektion, et sæt eller en tekst */
export const navn = (id) => D.lek.find((x) => x.id === id)?.t || D.saetMap[id]?.n || D.laes.find((x) => x.id === id)?.t || id
export const OMR = {
  ord: ['Ordforråd', 'و'], bro: ['Bindeord og vendinger', 'ث'], fiqh: ['Fiqh-sprog', 'ف'], snak: ['Hverdagssnak', 'ح'],
  nahw: ['Nahw', 'ن'], sarf: ['Sarf', 'ص'], balagha: ['Balagha', 'ب'], laes: ['Læsning', 'ق'],
}
export const bog = (o) => h('span.bog', { st: `--omr:${({ ord: '#2B59D9', bro: '#7B4BD6', fiqh: '#16845B', snak: '#D9661B', nahw: '#4656C9', sarf: '#0F8797', balagha: '#C2386B', laes: '#96691F' })[o]}`, 'aria-hidden': 'true' }, h('span', OMR[o][1]))
export const flagKnap = (id) => { const b = h('button.rundknap.tryk', { 'aria-label': 'Sæt på listen til sheikhen', 'aria-pressed': String(erFlag(id)), st: 'box-shadow:none;background:var(--fyld)', onclick: (e) => { e.stopPropagation(); flag(id); const p = erFlag(id); b.replaceChildren(ikon(p ? 'flagf' : 'flag', 22)); b.style.color = p ? 'var(--snak)' : ''; b.setAttribute('aria-pressed', String(p)); tik(); toast(p ? 'Sat på listen til sheikhen' : 'Taget af listen') } }, ikon(erFlag(id) ? 'flagf' : 'flag', 22)); if (erFlag(id)) b.style.color = 'var(--snak)'; return b }
export const lydKnap = (t) => harStemme() ? h('button.lydknap.tryk', { 'aria-label': 'Hør ordet', onclick: (e) => { e.stopPropagation(); tik(); laesOp(t, e.currentTarget) } }, ikon('lyd', 25)) : null
export const erKoran = (r) => /^Q/.test(r || '')
export function status(id) {
  const k = L.k[id]; if (!k) return ['Nyt', 0]
  const d = k[3] - dagNr(), p = husk(dagNr() - k[2], k[0])
  return [d <= 0 ? 'Klar til genopfriskning' : d === 1 ? 'Kommer igen i morgen' : `Kommer igen om ${d} dage`, p]
}
/** ordets rod, form og hyppighed som små mærker */
export const maerker = (k) => [k.rod ? h('span.kilde', h('span', 'Rod'), h('span.ari', { lang: 'ar', dir: 'rtl', st: 'color:var(--tekst)' }, k.rod)) : null, k.q > 1 ? h('span.kilde', `${k.q} gange i Koranen`) : null]
export function kortIndhold(id, o = {}) {
  const k = D.kort[id], of = ordForOrd(k, id)
  return [
    h('div', { st: 'display:grid;justify-items:center;gap:4px;padding:6px 0 2px;text-align:center' }, ar(k.a, { s: k.a.length > 26 ? 34 : 44 }), h('div', { st: 'font-size:21px;line-height:27px;font-weight:600;text-wrap:balance' }, tx(k.d)), h('div', { st: 'padding-top:10px;display:flex;gap:10px' }, lydKnap(k.a), flagKnap(id))),
    h('div.matn', { st: 'margin-top:16px' }, ar(k.x, { s: 28 }), h('div.da', k.y), k.n ? h('p.no' + arab(k.n), { st: 'font-size:16px;line-height:1.48;padding-top:10px' }, tx(k.n, kildeArk)) : null, h('div', { st: 'display:flex;flex-wrap:wrap;gap:8px;margin-top:14px' }, h('span', { st: 'display:contents' }, kildeChip(k.r, k.x)), maerker(k)), of ? [h('div.lille', { st: 'padding:16px 0 8px;font-size:14px;font-weight:600' }, 'Ord for ord'), of] : null),
  ]
}
export function ordArk(id, o = {}) {
  const k = D.kort[id], [s, p] = status(id)
  const a = ark(OMR[k.o][0], h('div', { st: `--omr:var(--${k.o})` }, kortIndhold(id), h('div', { st: 'display:flex;align-items:center;justify-content:space-between;padding:16px 6px 4px' }, h('span.under', s), p ? h('span.under', `${Math.round(p * 100)} % sikker`) : h('button.chip.tryk', { onclick: () => { kender(id); tik(); toast('Så kommer det først igen om tre måneder'); a.luk() } }, 'Kender jeg'))))
  return a
}
export const erSaetning = (r) => r === 'own'
