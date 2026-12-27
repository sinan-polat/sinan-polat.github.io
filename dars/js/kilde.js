// Kilden åbner på den side, hvor citatet står, og markerer det. Siderne er lavet af dars/_kilde/byg/kildefil.py.
import { h, ar, ark, ikon, tik, Z, flyt, RO } from './ui.js'
import { D } from './data.js'

const HADNAVN = { B: 'al-Bukhārī', M: 'Muslim', D: 'Abū Dāwūd', T: 'at-Tirmidhī', N: 'an-Nasāʾī', I: 'Ibn Mājah', A: 'al-Adab al-Mufrad' }
export function refNavn(r) {
  if (!r) return ''; if (r === 'own') return 'Øvesætning'
  let m = /^Q(\d+):(\d+)(?:-(\d+))?$/.exec(r); if (m) return `${D.kilder.sure[m[1] - 1]} ${m[1]}:${m[2]}${m[3] ? '–' + m[3] : ''}`
  m = /^([BMDTNIA])(\d+)$/.exec(r); if (m) return `${HADNAVN[m[1]]} ${m[2]}`
  m = /^([a-z]+)(?::(\d+)\/(\d+))?$/.exec(r); const b = m && D.kilder.bog[m[1]]; if (!b) return r
  return b[0] + (m[3] ? `, ${b[6] ? m[2] + '/' : 's. '}${m[3]}` : '')
}
/** q er selve citatet; det bliver markeret på siden */
export const kildeChip = (r, q) => r ? h('button.kilde.tryk', { onclick: (e) => { e.stopPropagation(); tik(); kildeArk(r, q) } }, ikon(r === 'own' ? 'bogmaerke' : 'bog', 15), refNavn(r)) : null

/** reglen bag en opgave: [henvisning, ordlyden i bogen] */
export function regel(x) {
  const id = x.lek || D.opg[x.id]?.lek, m = D.lek.find((l) => l.id === id)?.b.filter((b) => b.k === 'matn'), g = x.g ?? D.opg[x.id]?.g ?? 0
  return Array.isArray(g) ? g : m?.length ? [m[g].r, m[g].a] : null
}
export const regelChip = (x) => { const g = regel(x); return g ? h('button.kilde.tryk', { 'aria-label': 'Reglen i ' + refNavn(g[0]), onclick: (e) => { e.stopPropagation(); tik(); kildeArk(g[0], g[1]) } }, ikon('bogmaerke', 15), 'Reglen') : null }

// ---------- find citatet på siden: kun bogstaverne tæller, ikke vokaler, hamza-sæder og mellemrum (som i kontrollen, corp.py)
const SAMME = { أ: 'ا', إ: 'ا', آ: 'ا', ٱ: 'ا', ى: 'ي', ة: 'ه', ؤ: 'و', ئ: 'ي', ی: 'ي', ک: 'ك' }
const skel = (s) => { let n = ''; const p = []; for (let i = 0; i < s.length; i++) { const c = SAMME[s[i]] || s[i]; if (c >= '\u0621' && c <= '\u064a' && c !== 'ء' && c !== '\u0640') { n += c; p.push(i) } } return { n, p } }
const dele = (q) => String(q || '').replace(/[\[\]\u200c\u200d]/g, '').split(/\s*…\s*/).filter((x) => skel(x).n.length > 1)
/** afsnit -> [[fra, til], …] for hvert afsnit; fra og med afsnit nr. lav til og med høj */
export function find(afsnit, q, lav = 0, hoej = afsnit.length - 1) {
  let n = ''; const pos = [], ud = afsnit.map(() => [])
  afsnit.forEach((t, a) => { if (a < lav || a > hoej) return; const s = skel(t); n += s.n; s.p.forEach((i) => pos.push([a, i])) })
  let fundet = 0, efter = 0; const ds = dele(q)
  for (const d of ds) {
    const k = skel(d).n; let i = n.indexOf(k, efter); if (i < 0) i = n.indexOf(k); if (i < 0) continue
    fundet++; efter = i + k.length; const [a0, i0] = pos[i], [a1, i1] = pos[i + k.length - 1]
    for (let a = a0; a <= a1; a++) { const t = afsnit[a]; let z = a === a1 ? i1 + 1 : t.length; while (z < t.length && /[\u064b-\u0652\u0670ءـ]/.test(t[z])) z++; ud[a].push([a === a0 ? i0 : 0, z]) }
  }
  return { spaend: ud, fundet, af: ds.length }
}
const maalt = (t, sp) => { const ud = []; let i = 0; for (const [a, b] of sp.sort((x, y) => x[0] - y[0])) { if (a < i) continue; if (a > i) ud.push(t.slice(i, a)); ud.push(h('mark.fund', Z(t.slice(a, b)))); i = b } if (i < t.length) ud.push(Z(t.slice(i))); return ud }

// ---------- siderne hentes, når der er brug for dem, og ligger derefter på telefonen
const hentet = {}
export const kildeAdr = (n) => `data/kilde/${n}.json?h=${D.kilder.kf[n]}`
const fil = (n) => hentet[n] ||= fetch(kildeAdr(n)).then((r) => { if (!r.ok) throw new Error(n); return r.json() }).catch((e) => { delete hentet[n]; throw e })
export const muSide = (s, a) => { const m = D.kilder.mus; let i = 0, j = m.length - 1; while (i < j) { const k = (i + j + 1) >> 1; if (m[k][0] < s || (m[k][0] === s && m[k][1] <= a)) i = k; else j = k - 1 } return i + 1 }
const arTal = (n) => String(n).replace(/\d/g, (c) => '٠١٢٣٤٥٦٧٨٩'[c])
const m20 = (s) => 'm' + String(Math.floor((s - 1) / 20)).padStart(2, '0')
const papir = (...b) => h('div.papir', b)

async function koranSide(s, a, b, q) {
  const nr = muSide(s, a), d = await fil(m20(nr)), v = [...d[nr]]
  if (muSide(s, b) !== nr) v.push(...(await fil(m20(nr + 1)))[nr + 1])
  const i = v.findIndex((x) => x[0] === s && x[1] === a), j = v.findIndex((x) => x[0] === s && x[1] === b), t = v.map((x) => x[2]), f = q ? find(t, q, i, j) : { spaend: t.map(() => []), fundet: 0, af: 0 }
  // kan citatet ikke genfindes ord for ord, markeres hele verset
  if (!f.fundet) for (let k = i; k <= j; k++) f.spaend[k] = [[0, t[k].length]]
  const ud = []; let linje = null
  v.forEach((x, k) => {
    if (x[1] === 1) { linje = null; ud.push(h('div.sura', D.kilder.sure[x[0] - 1])); if (x[0] > 1 && x[0] !== 9) ud.push(ar('بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ', { kl: 'bas' })) }
    if (!linje) { linje = h('p.ar', { lang: 'ar', dir: 'rtl' }); ud.push(linje) }
    linje.append(...maalt(x[2], f.spaend[k]), h('span.versnr', { kl: k >= i && k <= j ? 'her' : '' }, ` \ufd3f${arTal(x[1])}\ufd3e `))
  })
  return { krop: papir(ud), under: `Side ${nr} i Medina-muṣḥafen`, ok: f.fundet === f.af }
}
async function hadithSide(r, q) {
  const t = (await fil('had'))[r], f = find([t], q)
  return { krop: papir(h('p.ar', { lang: 'ar', dir: 'rtl' }, maalt(t, f.spaend[0]))), under: 'Hele hadithen', ok: f.fundet === f.af }
}
async function bogSide(b, ref, q) {
  const d = await fil(b), blokke = d.s[ref].b, t = blokke.flatMap(([, l]) => l.map((x) => x[1])), f = find(t, q), ud = []; let n = 0, anker = ''
  blokke.forEach(([id, l, nabo], bi) => {
    if (nabo) ud.push(h('div.skel', `Side ${nabo.replace(/[٠-٩]/g, (c) => '٠١٢٣٤٥٦٧٨٩'.indexOf(c))}`)); else if (bi && blokke[bi - 1][2]) ud.push(h('div.skel', `Side ${ref.split('/')[1]}`))
    l.forEach(([a, x]) => { const sp = f.spaend[n++]; if (sp.length && !anker && id) anker = `${id}${a ? '#' + a : ''}`; ud.push(h('p.ar', { lang: 'ar', dir: 'rtl' }, maalt(x, sp))) })
  })
  return { krop: papir(ud), adr: d.sid ? `https://shamela.ws/book/${d.sid}/${anker || blokke.find((x) => !x[2])[0]}` : '', ok: f.fundet === f.af }
}

const linje = (a, b) => h('div.rk', { st: 'min-height:50px' }, h('span', { st: 'color:var(--t2);width:96px;flex:none' }, a), h('span.bred', { st: 'white-space:normal' }, b))
const knap = (url, t) => h('a.stor.tryk', { href: url, target: '_blank', rel: 'noopener', st: 'text-decoration:none' }, t, ikon('ud', 20))
/** åbner siden og ruller hen til citatet */
export function kildeArk(r, q) {
  const rk = []; let url = '', knapT = 'Åbn siden', note = '', titel = refNavn(r), arT = '', m, hent
  if (r === 'own') return ark('Kilde', [h('div', { st: 'text-align:center;padding:4px 0 8px;font-size:22px;font-weight:700' }, 'Øvesætning'), h('p.fod', { st: 'padding:12px 6px 16px' }, 'Sætningen er skrevet til appen for at øve ordet i en almindelig situation. Den er ikke et citat, og den er ikke belagt i en kilde. Er du i tvivl, så sæt flag og spørg din sheikh.')])
  if ((m = /^Q(\d+):(\d+)(?:-(\d+))?$/.exec(r))) { url = `https://quran.com/${m[1]}/${m[2]}${m[3] ? '-' + m[3] : ''}`; knapT = 'Åbn verset på quran.com'; arT = 'الْقُرْآنُ الْكَرِيمُ'; hent = () => koranSide(+m[1], +m[2], +(m[3] || m[2]), q); note = 'Teksten er Tanzils. Den danske gengivelse er lavet til appen for at vise sætningens opbygning; den er ikke en autoriseret oversættelse.' }
  else if ((m = /^([BMDTNIA])(\d+)$/.exec(r))) { const b = D.kilder.had[m[1]]; url = b[4] + m[2]; knapT = 'Åbn hadithen på sunnah.com'; arT = b[1]; titel = `${b[0]} ${m[2]}`; hent = () => hadithSide(r, q); rk.push(linje('Forfatter', `${b[2]} (d. ${b[3]} h.)`)); note = 'Teksten er en digital udgave af samlingen. Den danske gengivelse er lavet til appen.' }
  else {
    m = /^([a-z]+)(?::(\d+)\/(\d+))?$/.exec(r); const b = D.kilder.bog[m[1]]; arT = b[1]; titel = b[0]; if (m[3]) hent = () => bogSide(m[1], `${m[2]}/${m[3]}`, q); knapT = 'Åbn siden i Shamela'
    rk.push(linje('Forfatter', `${b[2]} (d. ${b[3]} h.)`), linje('Udgave', b[4])); note = 'Siden er vist, som den står i den digitale udgave, uden vokaltegn. Vokalerne i citatet har appen sat på, og den danske gengivelse er lavet til appen.' + (b[7] ? ' ' + b[7] : '')
    if (m[3]) titel += `, ${b[6] ? `bind ${m[2]}, ` : ''}s. ${m[3]}`
  }
  const under = h('div.under', { st: 'font-size:16px;min-height:21px' }), sted = h('div.kildested', h('div.tom', 'Slår op …')), fod = h('div', url ? knap(url, knapT) : null)
  const a = ark(titel, [h('div', { st: 'text-align:center;padding:0 0 12px' }, ar(arT, { s: 28 }), under), sted, h('div.kildeknap', fod), rk.length ? h('div.liste', rk) : null, h('p.fod', { st: 'padding:12px 6px 4px' }, note)])
  if (!hent) { sted.remove(); return a }
  hent().then((s) => {
    sted.replaceChildren(s.krop); if (s.under) under.textContent = s.under; if (s.adr) fod.replaceChildren(knap(s.adr, knapT)); sted.dataset.ok = s.ok
    const f = sted.querySelector('.fund'); flyt(s.krop, { opacity: 0 }, { opacity: 1 }, { varighed: 220 })
    if (f) requestAnimationFrame(() => { const y = f.getBoundingClientRect().top - a.indh.getBoundingClientRect().top + a.indh.scrollTop - 150; if (y > 60) a.indh.scrollTo({ top: y, behavior: RO.matches ? 'auto' : 'smooth' }) })
  }).catch(() => { sted.replaceChildren(h('div.tom', url || fod.firstChild ? 'Siden er ikke hentet til telefonen endnu. Prøv igen med net.' : 'Siden kunne ikke hentes. Prøv igen med net.')) })
  return a
}
