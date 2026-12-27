// Uddybningen: når noget ikke sidder, bliver det forklaret på en anden måde og mere detaljeret.
import { h, ar, tx, arab, ikon, tik, flyt, ark, Z, ring } from './ui.js'
import { L } from './lager.js'
import { D, OMR, ordArk, kildeChip } from './data.js'
import { kildeArk } from './kilde.js'
import { mest } from './vej.js'

const ryd = (w) => w.replace(/[\[\]\u200c\u200d،.؛:!؟?«»()"…–]/g, '').normalize('NFC')
/** ordets betydning i netop denne sætning; id#nr går forud for den almindelige glose */
export const glose = (w, id, nr) => D.glos?.[`${id}#${nr}`] || D.glos?.[ryd(w)]
/** eksemplet ord for ord: arabisk øverst, dansk under */
export function ordForOrd(k, id) {
  if (!D.glos) return null
  const ws = k.x.split(' ').map((w, i) => [w, glose(w, id, i)]).filter(([w]) => ryd(w)); if (ws.filter((x) => x[1]).length < ws.length * .8) return null
  return h('div.ordfor', { 'aria-label': 'Ord for ord' }, ws.map(([w, g]) => h('div', { kl: w.includes('[') || w.includes(']') ? 'maal' : '' }, ar(w.replace(/[\[\]]/g, '')), h('span', g || '·'))))
}
const rod = (k) => (k.rod || '').replace(/ /g, '')
const familie = (id) => { const r = rod(D.kort[id]); return r ? Object.keys(D.kort).filter((i) => i !== id && rod(D.kort[i]) === r).slice(0, 4) : [] }
const afsnit = (t, ...b) => h('div.uafs', h('h4', t), b)
/** hvad var det, han valgte? find ordet bag det forkerte svar */
export function forvekslet(id, valgt) {
  if (!valgt) return null; const maal = (x) => [...x.matchAll(/\[([^\]]*)\]/g)].map((m) => m[1].replace(/\u200d/g, '')).join(' … '), o = D.kort[id].o
  return Object.keys(D.kort).find((i) => i !== id && D.kort[i].o === o && (D.kort[i].d === valgt || D.kort[i].a === valgt || maal(D.kort[i].x) === valgt)) || null
}
export function uddybOrd(id, o = {}) {
  const k = D.kort[id], f = forvekslet(id, o.valgt), fam = familie(id), ofo = ordForOrd(k, id), ud = []
  if (f) { const g = D.kort[f]; ud.push(afsnit('Hold de to fra hinanden', h('div.par', h('div.ja', ar(k.a, { s: 27 }), h('span', k.d)), h('div.nej', ar(g.a, { s: 27 }), h('span', g.d))))) }
  if (D.dyb[id]) ud.push(...D.dyb[id].a.map((t) => h('p' + arab(t), tx(t, kildeArk))))
  if (ofo) ud.push(afsnit('Eksemplet ord for ord', ofo, h('p.lille', { st: 'padding-top:8px' }, k.y)))
  if (fam.length) ud.push(afsnit('Samme rod', h('div.fam', fam.map((i) => h('button.tryk', { onclick: () => { tik(); ordArk(i) } }, ar(D.kort[i].a, { s: 23 }), h('span', D.kort[i].d))))))
  return ud.length ? h('div.dybt', { st: `--omr:var(--${k.o})` }, ud) : null
}
/** en lektions uddybning: målet, en anden forklaring, vejen til svaret, et gennemgået eksempel og den typiske fejl */
export function uddybLek(id, o = {}) {
  const l = D.lek.find((x) => x.id === id) || D.laes.find((x) => x.id === id), d = D.dyb[id]; if (!l || !d) return null
  return h('div.dybt', { st: `--omr:var(--${l.spor})` },
    o.udenMaal ? null : maalLinje(id),
    d.a.map((t) => h('p' + arab(t), tx(t, kildeArk))),
    d.t?.length ? afsnit('Sådan finder du det', h('ol.trin', d.t.map((t) => h('li', h('span', tx(t, kildeArk)))))) : null,
    d.v ? afsnit('Se det i brug', h('div.vis', ar(d.v.a, { s: 28 }), h('div.da', d.v.d), h('p', tx(d.v.n, kildeArk)), kildeChip(d.v.r, d.v.a))) : null,
    d.f ? h('div.faelde', ikon('pas', 20), h('span', h('b', 'Den typiske fejl'), h('br'), tx(d.f, kildeArk))) : null)
}
export const maalLinje = (id) => { const l = D.lek.find((x) => x.id === id); return l ? h('div.maalrk', ring(mest(id) / 100, 22, 3.2), h('span', l.maal)) : null }
/** åbner uddybningen i et ark, fx fra en lektion */
export function uddybArk(id) { const u = uddybLek(id); if (u) ark('Forklaret på en anden måde', u) }
/** en kort hjælp før svaret: vejen, ikke facit */
export function hjaelp(x) {
  const lek = x.lek || D.opg[x.id]?.lek, d = lek && D.dyb[lek], k = x.kort
  if (k) {
    const ind = x.m === 'mc' || x.m === 'lyt' ? [h('p', 'Sådan bliver det brugt:'), ar(k.x, { s: 27, blok: true }), x.m === 'lyt' ? null : k.rod ? h('p.under', { st: 'padding-top:8px' }, 'Roden er ', tx(k.rod), '.') : null]
      : x.m === 'hul' ? [h('p', 'Det, der mangler, betyder:'), h('p', { st: 'font-size:21px;font-weight:700' }, k.d)]
        : [h('p', 'Det begynder sådan:'), ar(k.a.split(' ')[0].slice(0, 3) + '…', { s: 34 }), k.rod ? h('p.under', { st: 'padding-top:8px' }, 'Roden er ', tx(k.rod), '.') : null]
    return ark('Hjælp', h('div.dybt', { st: `--omr:var(--${k.o})` }, ind))
  }
  if (!d) return null
  return ark('Hjælp', h('div.dybt', { st: `--omr:var(--${D.lek.find((l) => l.id === lek)?.spor || 'nahw'})` }, maalLinje(lek), d.t?.length ? afsnit('Sådan finder du det', h('ol.trin', d.t.map((t) => h('li', h('span', tx(t, kildeArk)))))) : h('p', tx(d.a[0], kildeArk))))
}
export const kanHjaelpe = (x) => !!(x.kort || D.dyb[x.lek || D.opg[x.id]?.lek]?.t?.length)
/** det kort, der folder sig ud under svaret. aaben = det sad ikke, så det åbner af sig selv */
export function uddybKort(x, o = {}) {
  const lek = x.lek || D.opg[x.id]?.lek, byg = () => x.kort ? uddybOrd(x.id, o) : uddybLek(lek); if (!(x.kort ? uddybOrd(x.id, o) : D.dyb[lek])) return null
  const krop = h('div.uk', { hidden: true }), pil = h('span.pil', ikon('ned', 20)), e = h('div.uddyb', { st: `--omr:var(--${x.kort ? x.kort.o : D.lek.find((l) => l.id === lek)?.spor || 'nahw'})` }, h('button.uh', { 'aria-expanded': 'false', onclick: () => { tik(); skift() } }, ikon('paere', 21), h('span', 'Forklar det på en anden måde'), pil), krop)
  let fyldt = false
  function skift(paa = krop.hidden) {
    if (paa && !fyldt) { fyldt = true; krop.append(byg()) } krop.hidden = !paa; e.classList.toggle('til', paa); e.firstChild.setAttribute('aria-expanded', String(paa))
    if (paa) flyt(krop, { opacity: 0, transform: 'translate3d(0,-8px,0)' }, { opacity: 1, transform: 'none' }, { k: 260, d: 30 })
  }
  if (o.aaben) { e.firstChild.querySelector('span').textContent = 'Forklaret på en anden måde'; skift(true) }
  return e
}
