// Selve træningen: hvad kommer nu, hvordan ser det ud, og hvad betyder svaret.
import { h, ar, tx, arab, Z, ikon, flyt, fjeder, vent, tik, fuld, ark, rens, bland, fartmaaler, laesOp, harStemme, ring, toast, vokal, RO } from './ui.js'
import { L, bedoem, forhaandsvis, kender, forfalden, dagNr, iso, taelTid, svag, taelDag, gem, sync, stribe, GRAENSE } from './lager.js'
import { D, OMR, kildeChip, kildeArk, flagKnap, lydKnap, maerker, erKoran, ordArk } from './data.js'
import { husk } from './fsrs.js'

const FYLD = new Set('være med som ikke eller noget nogen blive have fra til for den det der'.split(' ')), ordsaet = (t) => new Set(String(t).toLowerCase().match(/[a-zæøåāīūḥṣḍṭẓʿʾ]{4,}/g)?.filter((x) => !FYLD.has(x)) || [])
const verbum = (k) => / – ي| – ت|َ – /.test(k.a)
const maalord = (x) => [...x.matchAll(/\[([^\]]*)\]/g)].map((m) => m[1].replace(/\u200d/g, '')).join(' … ')
/** tre forkerte svar, der ligner: samme sæt og ordklasse først */
function lignende(id, felt, n = 3) {
  const k = D.kort[id], rig = felt(k), set = new Set([rig]), ud = [], rigO = ordsaet(k.d), ens = (x) => { for (const o of ordsaet(x.d)) if (rigO.has(o)) return true; return false }
  const alle = bland(Object.entries(D.kort).filter(([i, x]) => i !== id && x.o === k.o && !ens(x))), r = (x) => (x[1].s === k.s ? 0 : 2) + (verbum(x[1]) === verbum(k) ? 0 : 1)
  for (const [, x] of alle.sort((a, b) => r(a) - r(b)).slice(0, 14).sort(() => Math.random() - .5)) { const v = felt(x); if (!v || set.has(v)) continue; set.add(v); ud.push(v); if (ud.length === n) break }
  return ud
}
// ---------- køen
const NYE = { 5: 3, 10: 6, 20: 12 }
export function naesteNye(n, omr) {
  const raekker = ['ord', 'fiqh', 'snak', 'bro'].filter((o) => !omr || o === omr).map((o) => D.saet.filter((s) => s.o === o).flatMap((s) => s.k).filter((i) => !L.k[i])), v = omr ? [1] : [2, 1, 1, 1], ud = []
  while (ud.length < n && raekker.some((r) => r.length)) raekker.forEach((r, j) => { for (let i = 0; i < v[j]; i++) if (r.length && ud.length < n) ud.push(r.shift()) })
  return ud
}
export function status() {
  const t = dagNr(), due = Object.keys(L.k).filter((i) => L.k[i][3] <= t && (D.kort[i] || D.opg[i]))
  const nyIdag = L.d[iso()]?.[3] || 0
  return { due, nyIdag, svar: L.d[iso()]?.[0] || 0 }
}
export function plan(min) {
  const { due, nyIdag } = status(), t = dagNr(), sek = min * 60
  due.sort((a, b) => husk(t - L.k[a][2], L.k[a][0]) - husk(t - L.k[b][2], L.k[b][0]))
  let plads = Math.floor(sek / 11), nye = Math.max(0, NYE[min] - Math.max(0, nyIdag - (nyIdag >= NYE[min] ? nyIdag : 0)))
  if (due.length > plads) nye = Math.ceil(nye / 3)
  const tag = due.slice(0, Math.max(6, plads - nye * 3))
  return { gen: tag, nye: naesteNye(nye), venter: due.length }
}
function maade(id) {
  if (D.opg[id]) return 'opg'
  const k = L.k[id], S = k ? k[0] : 0, x = Math.random(), kan = D.kort[id]
  const byg = kan.x.split(' ').length <= 7 && !/…/.test(kan.x) && !erKoran(kan.r)
  if (S < 4) return x < .45 ? 'ar' : x < .8 ? 'mc' : 'hul'
  if (S < 15) return x < .32 ? 'ar' : x < .58 ? 'da' : x < .78 ? 'hul' : x < .9 && harStemme() ? 'lyt' : byg ? 'byg' : 'mcr'
  return x < .52 ? 'da' : x < .72 ? 'hul' : x < .86 && byg ? 'byg' : 'ar'
}
export function dagensTraening(min, o) {
  const p = plan(min), gen = p.gen.map((id) => ({ id, m: maade(id) })), nye = p.nye.map((id) => ({ id, m: 'ny' })), koe = []
  const trin = Math.max(2, Math.floor((gen.length + 1) / (nye.length + 1)))
  gen.forEach((g, i) => { koe.push(g); if (i % trin === trin - 1 && nye.length) koe.push(nye.shift()) }); koe.push(...nye)
  return koer(koe, { titel: 'Dagens træning', ...o })
}

// ---------- rammen
export function koer(koe, o = {}) {
  if (!koe.length) { toast('Der er ikke noget at øve lige nu'); return }
  let gjort = 0, rig = 0, svar = 0, nyt = 0, t0 = performance.now(), travl = false, nu = null, slut = false; const svaert = new Map(), start = Date.now()
  const bi = h('i', { st: 'transform:scaleX(0)' }), tal = h('span.n.rund'), scene = h('div.scene')
  const e = h('div.fuld', { 'aria-label': o.titel || 'Træning', st: o.omr ? `--omr:var(--${o.omr})` : null }, h('div.linje', h('button.rundknap.tryk', { 'aria-label': 'Luk træningen', st: 'box-shadow:none;background:var(--fyld)', onclick: () => { tik(); luk() } }, ikon('luk', 22)), h('div.bj', bi), tal), scene)
  const f = fuld(e, { lukket: () => { sync(); o.lukket?.() } })
  const luk = () => { slut = true; try { speechSynthesis.cancel() } catch { } document.removeEventListener('keydown', tast); f.luk() }
  const tast = (ev) => { if (ev.key === 'Escape' && !document.querySelector('.ark')) luk(); else if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.tagName !== 'BUTTON' && ev.target.tagName !== 'TEXTAREA') { ev.preventDefault(); nu?.querySelector('.bund .stor')?.click() } else if (/^[1-4]$/.test(ev.key)) nu?.querySelectorAll('.kar button,.valg button')[ev.key - 1]?.click() }
  document.addEventListener('keydown', tast)
  const maalt = () => { bi.style.transform = `scaleX(${gjort / Math.max(1, gjort + koe.length)})`; tal.textContent = koe.length || '' }
  const senere = (x, n) => koe.splice(Math.min(koe.length, n + Math.floor(Math.random() * 2)), 0, x)
  async function vis(ind, ud) {
    const g = nu; nu = ind; scene.append(ind)
    if (g) { g.style.pointerEvents = 'none'; (ud ? ud() : flyt(g, { transform: 'none', opacity: 1 }, { transform: 'translate3d(-46%,0,0)', opacity: 0 }, { varighed: 260 })).then(() => g.remove()); flyt(ind, { transform: ud ? 'scale(.93)' : 'translate3d(34%,0,0)', opacity: 0 }, { transform: 'none', opacity: 1 }, { k: 300, d: 32 }) }
    else flyt(ind, { transform: 'translate3d(0,26px,0)', opacity: 0 }, { transform: 'none', opacity: 1 }, { k: 260, d: 30, vent: 90 })
    t0 = performance.now(); maalt()
  }
  const kt = {
    f, luk, tid: () => (performance.now() - t0) / 1000,
    /** r: rigtigt? g: karakter 1-4 eller null (ingen repetition) */
    svar(x, r, g) {
      const id = x.id; svar++; if (r) rig++; taelTid(kt.tid())
      if (id && g) { if (!L.k[id]) nyt++; bedoem(id, g, r) } else { taelDag(r, false); gem() }
      if (x.maerke) svag(x.maerke, r); else if (D.opg[id]) svag(D.opg[id].lek, r); else if (id) svag(D.kort[id].o, r)
      if (!r) { svaert.set(id || x.q, x); if (!o.udenGentag && (x.n || 0) < 3) senere({ ...x, n: (x.n || 0) + 1, m: id && D.kort[id] ? (x.m === 'ar' ? 'mc' : x.m === 'da' ? 'mcr' : 'ar') : x.m }, 3) }
      x.svaret = r; if (x.trin === 1 && r) senere({ id, m: Math.random() < .5 ? 'hul' : 'mcr', trin: 2 }, 4)
    },
    naeste(ud) { if (slut) return; gjort++; const x = koe.shift(); if (!x) return faerdig(ud); vis(tegn(x), ud) },
    laer(x) { senere({ id: x.id, m: 'mc', trin: 1 }, 2) },
  }
  function tegn(x) {
    if (x.id && D.opg[x.id]) { const p = D.opg[x.id]; return (p.k === 'tap' ? tapOp : p.k === 'ord' ? bygOp : mcOp)({ ...p, id: x.id, n: x.n, m: 'opg' }, kt) }
    if (!x.id) return (x.k === 'tap' ? tapOp : x.k === 'ord' ? bygOp : x.k === 'laes' ? laesUdenOp : mcOp)(x, kt)
    const k = D.kort[x.id], A = (y) => ({ ...y, id: x.id, n: x.n, trin: x.trin, m: x.m, omr: k.o, r: k.r, kort: k })
    switch (x.m) {
      case 'ny': return nyOp(x, kt)
      case 'mc': return mcOp(A({ q: 'Hvad betyder det?', a: k.a, o: [k.d, ...lignende(x.id, (y) => y.d)], dansk: 1, lyd: k.a }), kt)
      case 'mcr': return mcOp(A({ q: 'Hvad hedder det på arabisk?', q2: k.d, a: '', o: [k.a, ...lignende(x.id, (y) => y.a)] }), kt)
      case 'lyt': return mcOp(A({ q: 'Lyt, og vælg betydningen', a: '', hoer: k.a, o: [k.d, ...lignende(x.id, (y) => y.d)], dansk: 1 }), kt)
      case 'hul': return mcOp(A({ q: 'Hvad mangler?', a: k.x, hul: 1, under: k.y, o: [maalord(k.x), ...lignende(x.id, (y) => maalord(y.x))] }), kt)
      case 'byg': return bygOp(A({ q: k.y, a: rens(k.x), f: k.n }), kt)
      default: return kortOp(x, kt)
    }
  }
  function faerdig(ud) {
    const p = svar ? Math.round(rig / svar * 100) : 100, min = Math.max(1, Math.round((Date.now() - start) / 6e4)), s = stribe(), idag = L.d[iso()]?.[0] || 0
    const c = ring(0, 132, 11, 'var(--tint)'), midt = h('div.rund', { st: 'position:absolute;inset:0;display:grid;place-items:center;font-size:36px;font-weight:700' }, '0 %')
    const v = h('div.op', h('div.faerdig', h('div', { st: 'position:relative' }, c, midt), h('h1', { st: 'padding-top:14px' }, o.slutTitel || (p >= 90 ? 'Det sad godt' : p >= 65 ? 'Godt arbejde' : 'Godt, du øvede det')), h('p.under', { st: 'font-size:17px;line-height:23px;max-width:310px' }, idag >= GRAENSE ? (s > 1 ? `${s} dage i træk. ` : 'Dagen tæller. ') + 'Alt er gemt.' : 'Alt er gemt.'),
      h('div.tal3', [[svar, 'svar'], [nyt, nyt === 1 ? 'nyt ord' : 'nye'], [min, 'min']].map(([a, b]) => h('div', h('b.rund', String(a)), b))),
      [...svaert.keys()].filter((i) => D.kort[i]).length ? h('div', { st: 'width:100%;text-align:left' }, h('h2', { st: 'font-size:20px' }, 'Drillede i dag'), h('div.liste', [...svaert.keys()].filter((i) => D.kort[i]).slice(0, 5).map((i) => h('button.rk', { onclick: () => ordArk(i) }, h('span.bred.under', { st: 'color:var(--tekst)' }, D.kort[i].d), ar(D.kort[i].a, { s: 23 }))))) : null),
      h('div.bund', { st: 'display:grid;gap:10px' }, o.efter?.({ p, luk }) || null, h('button.stor.tryk', { kl: o.efter ? 'graa' : '', onclick: () => { tik(); luk() } }, 'Slut')))
    koe.length = 0; vis(v, ud); maalt(); bi.style.transform = 'scaleX(1)'; tik(2)
    const O = Math.PI * 121, cirk = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); for (const [a, b] of Object.entries({ cx: 66, cy: 66, r: 60.5, 'stroke-width': 11 })) cirk.setAttribute(a, b); cirk.style.stroke = 'var(--tint)'; cirk.style.strokeDasharray = O; cirk.style.strokeDashoffset = O; c.append(cirk)
    setTimeout(() => { cirk.animate([{ strokeDashoffset: O }, { strokeDashoffset: O * (1 - p / 100) }], { ...fjeder({ k: 40, d: 11 }), fill: 'forwards' }); const a0 = performance.now(); (function t(n) { const q = Math.min(1, (n - a0) / 900), z = 1 - Math.pow(1 - q, 3); midt.textContent = Math.round(p * z) + ' %'; if (q < 1) requestAnimationFrame(t) })(a0) }, 350)
    o.faerdig?.({ p, svar, rig })
  }
  const x = koe.shift(); vis(tegn(x)); return kt
}

// ---------- opgavetyper
const bundknap = (t, paa, kl) => h('button.stor.tryk', { kl, onclick: paa }, t)
function dom(ok, x, tekst, rigtigt) {
  return h('div.dom', { kl: ok ? 'ja' : 'nej', role: 'status' }, h('div.hd', ikon(ok ? 'ja' : 'luk', 22), ok ? 'Rigtigt' : 'Ikke helt'), !ok && rigtigt ? h('p', rigtigt) : null, tekst ? h('p' + arab(tekst), tx(tekst, kildeArk)) : null, h('div.rad', x.r ? kildeChip(x.r) : null, x.id && (D.kort[x.id] || D.opg[x.id]) ? null : null))
}
async function visDom(krop, d) { krop.append(d); flyt(d, { transform: 'translate3d(0,24px,0)', opacity: 0 }, { transform: 'none', opacity: 1 }, { k: 320, d: 28 }); await vent(60); d.scrollIntoView({ block: 'nearest', behavior: RO.matches ? 'auto' : 'smooth' }) }
const omrSt = (x) => `--omr:var(--${x.omr || x.spor || (x.id && D.kort[x.id]?.o) || 'ord'})`

export function mcOp(x, kt) {
  const op = bland(x.o), rig = x.o[0], arabisk = /[\u0621-\u064a]/.test(rig) && !/[a-zæøå]{3}/i.test(rig)
  const krop = h('div.krop'), bund = h('div.bund'); let svaret = false
  const fl = x.a || x.q2 || x.hoer ? h('div.flade', x.q2 ? h('div', { st: 'font-size:24px;line-height:30px;font-weight:700;text-wrap:balance' }, tx(x.q2)) : null, x.hoer ? h('div', { st: 'display:grid;place-items:center;padding:12px' }, h('button.lydknap.tryk', { 'aria-label': 'Hør igen', st: 'width:84px;height:84px', onclick: (e) => laesOp(x.hoer, e.currentTarget) }, ikon('lyd', 42))) : null, x.a ? ar(x.a, { blok: !x.hul, hul: x.hul, s: x.a.length > 90 ? 28 : x.a.length < 18 ? 44 : null }) : null, x.under ? h('div.under', { st: 'font-size:16px;line-height:22px;padding-top:6px' }, x.under) : null) : null
  const kn = op.map((o) => { const b = h('button', { onclick: () => vaelg(o, b) }, /[\u0621-\u064a]/.test(o) && !/[a-zæøå]{3}/i.test(o) ? ar(o) : h('span.tx', tx(o))); return b })
  krop.append(h('div.q', tx(x.q)), fl || '', h('div.valg', { role: 'group' }, kn))
  if (x.hoer) setTimeout(() => laesOp(x.hoer), 420)
  async function vaelg(o, b) {
    if (svaret) return; svaret = true; const ok = o === rig; tik(ok ? 1 : 2); kt.svar(x, ok, x.id ? (ok ? 3 : 1) : null)
    kn.forEach((k, i) => { k.disabled = true; if (op[i] === rig) { k.classList.add('ja'); k.append(ikon('ja', 22)) } else if (k === b) { k.classList.add('nej'); k.append(ikon('luk', 21)) } else k.classList.add('blegn') })
    if (!ok && !RO.matches) b.animate([0, -7, 6, -4, 2, 0].map((d) => ({ transform: `translateX(${d}px)` })), { duration: 340, easing: 'ease-out' })
    if (x.hul) { const m = fl.querySelector('.ar'); m.replaceWith(ar(x.a, { s: x.a.length > 90 ? 28 : null })) }
    if (x.facit) fl.querySelector('.ar').replaceWith(ar(x.facit, { blok: true, s: x.a.length > 90 ? 28 : null }))
    const f = x.f ?? (x.kort ? (x.hul ? x.kort.n : `${''}${x.kort.n || ''}`) : ''), extra = x.kort && !x.hul ? h('div', { st: 'padding-top:8px' }, ar(x.kort.x, { s: 26 }), h('div.under', x.kort.y)) : null
    const d = dom(ok, x, f); if (extra) d.querySelector('.hd').after(extra); if (x.id) d.querySelector('.rad').append(flagLille(x.id))
    visDom(krop, d); bund.append(bundknap('Fortsæt', () => { tik(); kt.naeste() })); flyt(bund.firstChild, { transform: 'translate3d(0,40px,0)', opacity: 0 }, { transform: 'none', opacity: 1 })
  }
  return h('div.op', { st: omrSt(x) }, krop, bund)
}
const flagLille = (id) => { const b = h('button.kilde.tryk', { onclick: async () => { const { flag, erFlag } = await import('./lager.js'); flag(id); const p = erFlag(id); tik(); b.replaceChildren(ikon(p ? 'flagf' : 'flag', 15), p ? 'Står på listen' : 'Spørg sheikhen'); b.style.color = p ? 'var(--snak)' : '' } }, ikon('flag', 15), 'Spørg sheikhen'); return b }

export function tapOp(x, kt) {
  const ord = x.a.split(' ').filter(Boolean), maal = ord.map((o) => o.includes('[')), n = maal.filter(Boolean).length
  const krop = h('div.krop'), bund = h('div.bund'), valgt = new Set(); let svaret = false
  const kn = ord.map((o, i) => h('button.ar', { lang: 'ar', 'aria-pressed': 'false', onclick: () => tryk(i) }, Z(rens(o))))
  krop.append(h('div.q', tx(x.q)), h('div.flade', { st: 'padding:22px 10px' }, h('div.tapord', kn), x.d ? h('div.under', { st: 'font-size:16px;line-height:22px;padding-top:8px' }, x.d) : null), n > 1 ? h('p.fod', `${n} ord skal findes`) : '')
  function tryk(i) {
    if (svaret) return; tik(); valgt.has(i) ? valgt.delete(i) : valgt.add(i); kn[i].setAttribute('aria-pressed', String(valgt.has(i))); if (valgt.size === n) setTimeout(tjek, n > 1 ? 260 : 120)
  }
  function tjek() {
    if (svaret || valgt.size !== n) return; svaret = true; const ok = [...valgt].every((i) => maal[i]); tik(ok ? 1 : 2); kt.svar(x, ok, x.id ? (ok ? 3 : 1) : null)
    kn.forEach((k, i) => { k.disabled = true; if (maal[i]) k.classList.add('ja'); else if (valgt.has(i)) k.classList.add('nej') })
    const d = dom(ok, x, x.f); if (x.id) d.querySelector('.rad').append(flagLille(x.id)); visDom(krop, d)
    bund.append(bundknap('Fortsæt', () => { tik(); kt.naeste() })); flyt(bund.firstChild, { transform: 'translate3d(0,40px,0)', opacity: 0 }, { transform: 'none', opacity: 1 })
  }
  return h('div.op', { st: omrSt(x) }, krop, bund)
}
export function bygOp(x, kt) {
  const ord = rens(x.a).split(' ').filter(Boolean), krop = h('div.krop'), bund = h('div.bund'), felt = h('div.felt', { 'aria-label': 'Din sætning' }), bakke = h('div.bakke'); let svaret = false
  const br = bland(ord.map((o, i) => ({ o, i }))).map((o) => { const tom = h('span.brik.ar.tom', Z(o.o)), b = h('button.brik.ar', { lang: 'ar', onclick: () => ryk(b) }, Z(o.o)); b.hjem = tom; b.o = o.o; return b })
  br.forEach((b) => bakke.append(b))
  krop.append(h('div.q', 'Byg sætningen'), h('p', { st: 'font-size:18px;line-height:24px;padding:0 4px 14px' }, tx(x.q)), felt, bakke)
  const knap = bundknap('Tjek', () => tjek()); knap.disabled = true; bund.append(knap)
  function ryk(b) {
    if (svaret) return; tik(); const alle = [...felt.children, ...bakke.querySelectorAll('button')], foer = new Map(alle.map((e) => [e, e.getBoundingClientRect()]))
    if (b.parentNode === felt) b.hjem.replaceWith(b); else { b.replaceWith(b.hjem); felt.append(b) }
    alle.forEach((e) => { const a = foer.get(e), c = e.getBoundingClientRect(), dx = a.left - c.left, dy = a.top - c.top; if (dx || dy) flyt(e, { transform: `translate3d(${dx}px,${dy}px,0)` }, { transform: 'none' }, { k: 380, d: 30 }) })
    knap.disabled = felt.children.length !== ord.length
  }
  function tjek() {
    if (svaret) return; svaret = true; const mit = [...felt.children].map((b) => b.o).join(' '), ok = mit === ord.join(' '); tik(ok ? 1 : 2); felt.classList.add(ok ? 'ja' : 'nej'); kt.svar(x, ok, x.id ? (ok ? 3 : 2) : null)
    if (!ok) felt.animate([0, -7, 6, -4, 2, 0].map((d) => ({ transform: `translateX(${d}px)` })), { duration: 340 })
    bakke.remove(); const d = dom(ok, x, x.f); if (!ok) d.querySelector('.hd').after(h('div', { st: 'padding-top:8px' }, h('div.lille', 'Kilden siger'), ar(x.a, { s: 28 }), h('p.lille', { st: 'font-size:13px' }, 'En anden rækkefølge kan også være korrekt arabisk. Er du i tvivl, så spørg din sheikh.'))); if (x.id) d.querySelector('.rad').append(flagLille(x.id)); visDom(krop, d)
    knap.replaceWith(bundknap('Fortsæt', () => { tik(); kt.naeste() }))
  }
  return h('div.op', { st: omrSt(x) }, krop, bund)
}
function nyOp(x, kt) {
  const k = D.kort[x.id], krop = h('div.krop'), hk = h('div.hk.vist', { st: omrSt(x) + ';flex:none;min-height:100%' }, h('div', { st: 'display:flex;justify-content:space-between;align-items:center' }, h('span.chip.omr', 'Nyt: ' + OMR[k.o][0].toLowerCase()), h('span', { st: 'display:flex;gap:8px' }, flagKnap(x.id))),
    h('div.for', { st: 'padding:18px 0 4px' }, ar(k.a, { kl: k.a.length > 34 ? 'lang' : k.a.length > 20 ? 'mel' : '' }), h('div.da1', tx(k.d)), h('div', { st: 'padding-top:8px' }, lydKnap(k.a))),
    h('div.eks', ar(k.x), h('div.da', k.y)), k.n ? h('p.no' + arab(k.n), tx(k.n, kildeArk)) : null, h('div.foden', kildeChip(k.r), maerker(k)))
  krop.append(hk)
  return h('div.op', krop, h('div.bund', { st: 'display:grid;grid-template-columns:1fr 1.35fr;gap:10px' }, bundknap('Kender jeg', () => { tik(); kender(x.id); taelDag(true, false); kt.naeste() }, 'graa'), bundknap('Lær det', () => { tik(); kt.laer(x); kt.naeste() })))
}
function kortOp(x, kt) {
  const k = D.kort[x.id], daF = x.m === 'da', krop = h('div.krop', { st: 'overflow:hidden' }), bund = h('div.bund'); let vist = false, ude = false
  const kl = k.a.length > 34 ? 'lang' : k.a.length > 20 ? 'mel' : '', forside = daF ? h('div.da1', tx(k.d)) : ar(k.a, { kl }), bagside = daF ? ar(k.a, { kl }) : h('div.da1', tx(k.d))
  const fo = h('div.for', forside), hk = h('div.hk', { st: omrSt(x), role: 'group' }, h('span.maerke.h', 'Kunne det'), h('span.maerke.v', 'Igen'), h('div.lille', { st: 'text-align:center;font-size:15px' }, daF ? 'Sig det på arabisk' : 'Hvad betyder det?'), fo)
  krop.append(h('div.stak', hk))
  const vis = bundknap('Vis svar', () => aabn()); bund.append(vis); hk.addEventListener('click', () => aabn())
  function aabn() {
    if (vist) return; vist = true; tik(); hk.classList.add('vist'); const y0 = forside.getBoundingClientRect().top
    const bag = h('div', { st: 'display:contents' }, bagside), nye = [bagside, h('div', { st: 'padding-top:6px' }, lydKnap(k.a)), h('div.eks', ar(k.x), h('div.da', k.y)), k.n ? h('p.no' + arab(k.n), tx(k.n, kildeArk)) : null, h('div.foden', kildeChip(k.r), maerker(k), flagLille(x.id))].filter(Boolean)
    hk.style.overflowY = 'auto'; fo.style.justifyContent = 'flex-start'; fo.style.paddingTop = '14px'; fo.append(...nye)
    const y1 = forside.getBoundingClientRect().top; flyt(forside, { transform: `translate3d(0,${y0 - y1}px,0)` }, { transform: 'none' }, { k: 280, d: 30 })
    nye.forEach((e, i) => flyt(e, { opacity: 0, transform: 'translate3d(0,18px,0)' }, { opacity: 1, transform: 'none' }, { k: 260, d: 30, vent: 40 + i * 35 }))
    const t = [1, 2, 3, 4].map((g) => forhaandsvis(x.id, g)), n = (d) => d === 0 ? 'om lidt' : d === 1 ? '1 dag' : d < 60 ? d + ' dage' : Math.round(d / 30) + ' mdr.'
    const kar = h('div.kar', [['Igen', 1], ['Svært', 2], ['Godt', 3], ['Let', 4]].map(([a, g]) => h('button', { kl: 'k' + g, onclick: () => giv(g) }, a, h('span', n(t[g - 1]))))); vis.replaceWith(kar); flyt(kar, { transform: 'translate3d(0,26px,0)', opacity: 0 }, { transform: 'none', opacity: 1 }); traek()
  }
  function giv(g, fra = 0, fart = 0) {
    if (ude) return; ude = true; tik(); kt.svar(x, g > 1, g); const ret = g === 1 ? -1 : 1
    kt.naeste(() => flyt(hk, { transform: `translate3d(${fra}px,0,0) rotate(${fra / 28}deg)`, opacity: 1 }, { transform: `translate3d(${ret * 130}%,0,0) rotate(${ret * 11}deg)`, opacity: .4 }, { varighed: Math.max(170, 330 - Math.abs(fart) / 12), kurve: fra ? 'cubic-bezier(.2,.6,.4,1)' : 'cubic-bezier(.45,.05,.55,.95)' }).then(() => { hk.style.visibility = 'hidden' }))
  }
  function traek() {
    let x0 = 0, y0 = 0, i = 0, fm; const [mh, mv] = hk.querySelectorAll('.maerke')
    hk.addEventListener('touchstart', (e) => { if (e.touches.length > 1) return; x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; i = x0 > 24 ? 1 : 0; fm = fartmaaler() }, { passive: true })
    hk.addEventListener('touchmove', (e) => {
      if (!i || ude) return; const dx = e.touches[0].clientX - x0, dy = e.touches[0].clientY - y0
      if (i === 1) { if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { i = 0; return } if (Math.abs(dx) < 9) return; i = 2 }
      e.preventDefault(); fm.ind(e.touches[0].clientX); hk.style.transform = `translate3d(${dx}px,0,0) rotate(${dx / 28}deg)`; mh.style.opacity = Math.max(0, Math.min(1, (dx - 24) / 70)); mv.style.opacity = Math.max(0, Math.min(1, (-dx - 24) / 70))
    }, { passive: false })
    const s = (e) => { if (i !== 2) { i = 0; return } i = 0; const dx = e.changedTouches[0].clientX - x0, v = fm.fart(); if (dx > 110 || (dx > 30 && v > 600)) giv(3, dx, v); else if (dx < -110 || (dx < -30 && v < -600)) giv(1, dx, v); else { flyt(hk, { transform: `translate3d(${dx}px,0,0) rotate(${dx / 28}deg)` }, { transform: 'none' }, { k: 380, d: 26 }); mh.style.opacity = mv.style.opacity = 0 } }
    hk.addEventListener('touchend', s); hk.addEventListener('touchcancel', s)
  }
  return h('div.op', krop, bund)
}
/** læs uden vokaler: først selv, så ser man dem */
export function laesUdenOp(x, kt) {
  const krop = h('div.krop'), bund = h('div.bund'), v = vokal(x.a, { s: 36, skjult: true, raa: true })
  krop.append(h('div.q', 'Læs højt med alle endelser'), h('div.flade', { st: 'padding:26px 16px' }, v, h('div.under', { st: 'padding-top:10px;font-size:16px' }, x.d)))
  bund.append(bundknap('Vis vokalerne', () => {
    tik(); v.classList.remove('skjult'); krop.append(h('div', { st: 'padding-top:14px;display:flex;gap:8px;flex-wrap:wrap;justify-content:center' }, kildeChip(x.r), !erKoran(x.r) && harStemme() ? h('button.kilde.tryk', { onclick: (e) => laesOp(x.a, e.currentTarget) }, ikon('lyd', 15), 'Hør telefonen læse') : null))
    bund.replaceChildren(h('div', { st: 'display:grid;grid-template-columns:1fr 1fr;gap:10px' }, bundknap('Jeg tog fejl', () => { tik(); kt.svar(x, false, null); kt.naeste() }, 'graa'), bundknap('Jeg læste rigtigt', () => { tik(); kt.svar(x, true, null); kt.naeste() })))
  }))
  return h('div.op', krop, bund)
}
