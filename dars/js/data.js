// Indholdet og det, man kan slå op om hvert ord: kilde, rod, hyppighed.
import { h, ar, tx, arab, ark, ikon, rens, laesOp, harStemme, tik, toast, vokal } from './ui.js'
import { L, erFlag, flag, kender, dagNr, gem } from './lager.js'
import { husk } from './fsrs.js'
export const D = { kort: {}, saet: [], lek: [], opg: {}, kilder: {}, drill: null, sarf: null, laes: [] }
const V = document.documentElement.dataset.v || '1'
export const hentFil = (n) => fetch(`data/${n}.json?v=${V}`).then((r) => { if (!r.ok) throw new Error(n); return r.json() })
export async function indlaes() {
  const [o, l, k, r] = await Promise.all(['ord', 'lektioner', 'kilder', 'laes'].map(hentFil))
  D.kort = o.kort; D.saet = o.saet; D.lek = l; D.kilder = k; D.laes = r
  for (const x of [...l, ...r]) for (const p of x.o) D.opg[p.id] = { ...p, lek: x.id, spor: x.spor }
}
export const OMR = {
  ord: ['Ordforråd', 'و'], bro: ['Bindeord og vendinger', 'ث'], fiqh: ['Fiqh-sprog', 'ف'], snak: ['Hverdagssnak', 'ح'],
  nahw: ['Nahw', 'ن'], sarf: ['Sarf', 'ص'], balagha: ['Balagha', 'ب'], laes: ['Læsning', 'ق'],
}
export const bog = (o) => h('span.bog', { st: `--omr:${({ ord: '#2B59D9', bro: '#7B4BD6', fiqh: '#16845B', snak: '#D9661B', nahw: '#4656C9', sarf: '#0F8797', balagha: '#C2386B', laes: '#96691F' })[o]}`, 'aria-hidden': 'true' }, h('span', OMR[o][1]))
const HADNAVN = { B: 'al-Bukhārī', M: 'Muslim', D: 'Abū Dāwūd', T: 'at-Tirmidhī', N: 'an-Nasāʾī', I: 'Ibn Mājah', A: 'al-Adab al-Mufrad' }
export function refNavn(r) {
  if (!r) return ''; if (r === 'own') return 'Øvesætning'
  let m = /^Q(\d+):(\d+)(?:-(\d+))?$/.exec(r); if (m) return `${D.kilder.sure[m[1] - 1]} ${m[1]}:${m[2]}${m[3] ? '–' + m[3] : ''}`
  m = /^([BMDTNIA])(\d+)$/.exec(r); if (m) return `${HADNAVN[m[1]]} ${m[2]}`
  m = /^([a-z]+)(?::(\d+)\/(\d+))?$/.exec(r); const b = m && D.kilder.bog[m[1]]; if (!b) return r
  return b[0] + (m[3] ? `, ${b[6] ? m[2] + '/' : 's. '}${m[3]}` : '')
}
export const kildeChip = (r) => r ? h('button.kilde.tryk', { onclick: (e) => { e.stopPropagation(); tik(); kildeArk(r) } }, ikon(r === 'own' ? 'bogmaerke' : 'bog', 15), refNavn(r)) : null
const linje = (a, b) => h('div.rk', { st: 'min-height:50px' }, h('span', { st: 'color:var(--t2);width:96px;flex:none' }, a), h('span.bred', { st: 'white-space:normal' }, b))
export function kildeArk(r) {
  const rk = []; let url = '', note = '', titel = refNavn(r), arT = '', m
  if (r === 'own') { titel = 'Øvesætning'; note = 'Sætningen er skrevet til appen for at øve ordet i en almindelig situation. Den er ikke et citat, og den er ikke belagt i en kilde. Er du i tvivl, så sæt flag og spørg din sheikh.' }
  else if ((m = /^Q(\d+):(\d+)/.exec(r))) { url = `https://quran.com/${m[1]}/${m[2]}`; arT = 'الْقُرْآنُ الْكَرِيمُ'; rk.push(linje('Sura', D.kilder.sure[m[1] - 1]), linje('Vers', r.slice(1))); note = 'Ordlyd og vokaler er sammenlignet ord for ord med Tanzils Koran-tekst. Den danske gengivelse er lavet til appen for at vise sætningens opbygning; den er ikke en autoriseret oversættelse.' }
  else if ((m = /^([BMDTNIA])(\d+)$/.exec(r))) { const b = D.kilder.had[m[1]]; url = b[4] + m[2]; arT = b[1]; titel = b[0]; rk.push(linje('Nummer', m[2]), linje('Forfatter', `${b[2]} (d. ${b[3]} h.)`)); note = 'Ordlyd og vokaler er sammenlignet med en digital udgave af samlingen. Den danske gengivelse er lavet til appen.' }
  else { m = /^([a-z]+)(?::(\d+)\/(\d+))?$/.exec(r); const b = D.kilder.bog[m[1]] || ['?', '', '', '', '', null]; url = b[5] ? 'https://shamela.ws/book/' + b[5] : ''; arT = b[1]; titel = b[0]; rk.push(linje('Forfatter', `${b[2]} (d. ${b[3]} h.)`), m[3] ? linje('Side', (b[6] ? `bind ${m[2]}, ` : '') + `s. ${m[3]}`) : null, linje('Udgave', b[4])); note = 'Sætningen er slået op ordret på den side i den digitale udgave (al-Maktaba ash-Shāmila). Udgaven har ingen vokaltegn; dem har appen sat på. Den danske gengivelse er lavet til appen.' + (b[7] ? ' ' + b[7] : '') }
  ark('Kilde', [h('div', { st: 'text-align:center;padding:4px 0 16px' }, arT ? ar(arT, { s: 30 }) : null, h('div', { st: 'font-size:22px;font-weight:700' }, titel)), rk.filter(Boolean).length ? h('div.liste', rk) : null, h('p.fod', { st: 'padding:12px 6px 16px' }, note), url ? h('a.stor.tryk', { href: url, target: '_blank', rel: 'noopener', st: 'text-decoration:none' }, r[0] === 'Q' ? 'Åbn verset og hør det' : 'Slå op i kilden', ikon('ud', 20)) : null])
}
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
  const k = D.kort[id]
  return [
    h('div', { st: 'display:grid;justify-items:center;gap:4px;padding:6px 0 2px;text-align:center' }, ar(k.a, { s: k.a.length > 26 ? 34 : 44 }), h('div', { st: 'font-size:21px;line-height:27px;font-weight:600;text-wrap:balance' }, tx(k.d)), h('div', { st: 'padding-top:10px;display:flex;gap:10px' }, lydKnap(k.a), flagKnap(id))),
    h('div.matn', { st: 'margin-top:16px' }, ar(k.x, { s: 28 }), h('div.da', k.y), k.n ? h('p.no' + arab(k.n), { st: 'font-size:16px;line-height:1.48;padding-top:10px' }, tx(k.n, kildeArk)) : null, h('div', { st: 'display:flex;flex-wrap:wrap;gap:8px;margin-top:14px' }, h('span', { st: 'display:contents' }, kildeChip(k.r)), maerker(k))),
  ]
}
export function ordArk(id, o = {}) {
  const k = D.kort[id], [s, p] = status(id)
  const a = ark(OMR[k.o][0], h('div', { st: `--omr:var(--${k.o})` }, kortIndhold(id), h('div', { st: 'display:flex;align-items:center;justify-content:space-between;padding:16px 6px 4px' }, h('span.under', s), p ? h('span.under', `${Math.round(p * 100)} % sikker`) : h('button.chip.tryk', { onclick: () => { kender(id); tik(); toast('Så kommer det først igen om tre måneder'); a.luk() } }, 'Kender jeg'))))
  return a
}
export const erSaetning = (r) => r === 'own'
