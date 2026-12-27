// Selve træningen: hvad kommer nu, hvordan ser det ud, og hvad betyder svaret.
import { h, ar, tx, arab, Z, ikon, flyt, fjeder, vent, tik, fuld, ark, rens, bland, fartmaaler, laesOp, harStemme, ring, toast, vokal, RO } from './ui.js'
import { L, bedoem, forhaandsvis, kender, forfalden, dagNr, iso, taelTid, svag, taelDag, gem, sync, stribe, GRAENSE } from './lager.js'
import { D, OMR, kildeChip, regelChip, kildeArk, flagKnap, lydKnap, maerker, erKoran, ordArk, navn } from './data.js'
import { husk } from './fsrs.js'
import { saetAaben, lekAaben, bestaaet, svage, mest, maerkMaal, givPoint, vaerdi, stavord, kanStaves, resultat, afgoer, modul, aaben, MESTRET, niveau, NIV, mitNiveau } from './vej.js'
import { uddybKort, uddybLek, uddybOrd, hjaelp, kanHjaelpe, ordForOrd } from './uddyb.js'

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
  const kendt = (s) => D.hjem[s.id] && bestaaet(D.hjem[s.id]) ? 1 : 0, aabne = D.saet.filter((s) => saetAaben(s.id)).sort((a, b) => kendt(a) - kendt(b))
  const raekker = ['ord', 'fiqh', 'snak', 'bro'].filter((o) => !omr || o === omr).map((o) => aabne.filter((s) => s.o === o).flatMap((s) => s.k).filter((i) => !L.k[i])), v = omr ? [1] : [2, 1, 1, 1], ud = []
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
  const maal = svage(12).filter(lekAaben).slice(0, { 5: 1, 10: 2, 20: 4 }[min]), tag = due.slice(0, Math.max(6, plads - nye * 3 - maal.length * 2))
  return { gen: tag, nye: naesteNye(nye), venter: due.length, maal }
}
/** n opgaver til ét læringsmål: dem, han ikke har set i dag, først; de svære, når målet er ved at sidde */
export function maalOpg(lek, n, uden = new Set()) {
  const t = dagNr(), v = (o) => (uden.has(o) ? 9 : 0) + (L.k[o]?.[2] === t ? 3 : 0) + (mest(lek) >= 45 ? -(D.opg[o].s || 1) : (D.opg[o].s || 1)) * .7 + Math.random()
  return (D.lekOpg[lek] || []).map((o) => [v(o), o]).sort((a, b) => a[0] - b[0]).slice(0, n).map((x) => ({ id: x[1], m: 'opg' }))
}
function maade(id) {
  if (D.opg[id]) return 'opg'
  const k = L.k[id], S = k ? k[0] : 0, x = Math.random(), kan = D.kort[id]
  const byg = kan.x.split(' ').length <= 7 && !/…/.test(kan.x) && !erKoran(kan.r)
  const stav = kanStaves(id)
  if (S < 4) return x < .22 ? 'ar' : x < .42 ? 'mc' : x < .7 ? 'hul' : 'mcr'
  if (S < 15) return x < .16 ? 'ar' : x < .44 ? 'da' : x < .64 ? 'hul' : x < .74 && harStemme() ? 'lyt' : x < .88 && stav ? 'stav' : byg ? 'byg' : 'mcr'
  return x < .5 ? 'da' : x < .66 ? 'hul' : x < .84 && stav ? 'stav' : byg ? 'byg' : 'da'
}
export function dagensTraening(min, o) {
  const p = plan(min), gen = p.gen.map((id) => ({ id, m: maade(id) })), nye = p.nye.map((id) => ({ id, m: 'ny' })), koe = [], set = new Set(p.gen)
  p.maal.forEach((l, i) => maalOpg(l, 2, set).forEach((x, j) => { if (!set.has(x.id)) { set.add(x.id); gen.splice(Math.min(gen.length, 2 + i * 6 + j * 3), 0, x) } }))
  const trin = Math.max(2, Math.floor((gen.length + 1) / (nye.length + 1)))
  gen.forEach((g, i) => { koe.push(g); if (i % trin === trin - 1 && nye.length) koe.push(nye.shift()) }); koe.push(...nye)
  return koer(koe, { titel: 'Dagens træning', ...o })
}

// ---------- rammen
/** o.proeve = {id, krav, navn}: ingen hjælp og intet facit undervejs; dommen falder til sidst */
export function koer(koe, o = {}) {
  if (!koe.length) { toast('Der er ikke noget at øve lige nu'); return }
  const P = o.proeve || null, ialt = koe.length
  let gjort = 0, rig = 0, svar = 0, nyt = 0, tjent = 0, t0 = performance.now(), travl = false, nu = null, slut = false; const svaert = new Map(), log = [], maal = new Map(), start = Date.now()
  const bi = h('i', { st: 'transform:scaleX(0)' }), tal = h('span.n.rund'), poi = h('b.rund', '0'), chip = P ? null : h('span.poi', { 'aria-label': 'Point' }, ikon('stjerne', 17), poi), scene = h('div.scene')
  const e = h('div.fuld', { 'aria-label': o.titel || 'Træning', st: o.omr ? `--omr:var(--${o.omr})` : null }, h('div.linje', h('button.rundknap.tryk', { 'aria-label': P ? 'Afbryd prøven' : 'Luk træningen', st: 'box-shadow:none;background:var(--fyld)', onclick: () => { tik(); P && !slut && svar ? afbryd() : luk() } }, ikon('luk', 22)), h('div.bj', bi), chip || tal), scene)
  const f = fuld(e, { lukket: () => { sync(); o.lukket?.() } })
  const luk = () => { slut = true; try { speechSynthesis.cancel() } catch { } document.removeEventListener('keydown', tast); f.luk() }
  const afbryd = () => { const a = ark('Vil du stoppe prøven?', h('div', { st: 'display:grid;gap:10px;padding-top:4px' }, h('p.under', { st: 'font-size:17px;line-height:24px;padding:0 4px 8px' }, 'Den tæller ikke, før du har svaret på alt.'), h('button.stor.tryk', { onclick: () => { tik(); a.luk() } }, 'Bliv ved'), h('button.stor.graa.tryk', { onclick: () => { tik(); a.luk(); luk() } }, 'Stop prøven'))) }
  const tast = (ev) => { if (ev.key === 'Escape' && !document.querySelector('.ark')) luk(); else if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.tagName !== 'BUTTON' && ev.target.tagName !== 'TEXTAREA') { ev.preventDefault(); nu?.querySelector('.bund .stor:not(.graa)')?.click() } else if (/^[1-4]$/.test(ev.key)) nu?.querySelectorAll('.kar button,.valg button')[ev.key - 1]?.click() }
  document.addEventListener('keydown', tast)
  const maalt = () => { bi.style.transform = `scaleX(${gjort / Math.max(1, gjort + koe.length)})`; tal.textContent = P && gjort < ialt ? `${gjort + 1} af ${ialt}` : '' }
  const senere = (x, n) => koe.splice(Math.min(koe.length, n + Math.floor(Math.random() * 2)), 0, x)
  /** en anden opgave til samme læringsmål, som ikke har været fremme i denne omgang */
  const soesken = (x, lek) => {
    const set = new Set([...log.map((l) => l.x.id || l.x.a), ...koe.map((k) => k.id || k.a)])
    if (x.art) { const l = D.drill?.[x.art].filter((y) => y.l === lek && !set.has(y.a) && y.a !== x.a); return l?.length ? { ...drillOp(x.art, bland(l)[0]), maerke: x.maerke } : null }
    const l = (D.lekOpg[lek] || []).filter((i) => !set.has(i)); return l.length ? { id: bland(l)[0], m: 'opg' } : null
  }
  /** pointene stiger op fra bunden og lægger sig til tallet */
  function plus(p) {
    if (!p || !chip) return; const fra = tjent; tjent += p; if (RO.matches) { poi.textContent = tjent; return }
    const s = h('span.plus.rund', '+' + p); chip.append(s); s.animate([{ transform: 'translate3d(0,26px,0) scale(.8)', opacity: 0 }, { transform: 'translate3d(0,20px,0) scale(1)', opacity: 1, offset: .3 }, { transform: 'translate3d(0,18px,0) scale(1)', opacity: 1, offset: .65 }, { transform: 'translate3d(0,2px,0) scale(.7)', opacity: 0 }], { duration: 820, easing: 'cubic-bezier(.3,.7,.2,1)' }).finished.finally(() => s.remove())
    const a0 = performance.now() + 420; (function t(n) { const q = Math.max(0, Math.min(1, (n - a0) / 320)); poi.textContent = Math.round(fra + (tjent - fra) * q); if (q < 1) requestAnimationFrame(t) })(performance.now()); chip.firstChild.animate([{ transform: 'rotate(0) scale(1)' }, { transform: 'rotate(45deg) scale(1.25)' }, { transform: 'rotate(90deg) scale(1)' }], { duration: 520, delay: 400, easing: 'cubic-bezier(.3,.7,.2,1)' })
  }
  async function vis(ind, ud) {
    const g = nu; nu = ind; scene.append(ind)
    if (g) { g.style.pointerEvents = 'none'; (ud ? ud() : flyt(g, { transform: 'none', opacity: 1 }, { transform: 'translate3d(-46%,0,0)', opacity: 0 }, { varighed: 260 })).then(() => g.remove()); flyt(ind, { transform: ud ? 'scale(.93)' : 'translate3d(34%,0,0)', opacity: 0 }, { transform: 'none', opacity: 1 }, { k: 300, d: 32 }) }
    else flyt(ind, { transform: 'translate3d(0,26px,0)', opacity: 0 }, { transform: 'none', opacity: 1 }, { k: 260, d: 30, vent: 90 })
    t0 = performance.now(); maalt()
  }
  const kt = {
    f, luk, proeve: P, tid: () => (performance.now() - t0) / 1000,
    /** r: rigtigt? g: karakter 1-4 eller null (ingen repetition). valgt: det svar, han gav */
    svar(x, r, g, valgt) {
      const id = x.id, lek = x.lek || D.opg[id]?.lek; svar++; if (r) rig++; taelTid(kt.tid()); let m = null
      if (lek && D.lekOpg[lek] && lekAaben(lek)) { const s = x.s || D.opg[id]?.s || 1; m = maerkMaal(lek, r, (s === 3 ? 1.4 : s === 2 ? 1.2 : 1) * (r && (x.hjulpet || x.n) ? .5 : 1)); const q = maal.get(lek); maal.set(lek, [q ? q[0] : m[0], m[1]]) }
      const p = r && !P ? vaerdi(x) : 0; if (p) { givPoint(p); plus(p) }
      if (id && !L.k[id] && r && P) { kender(id, D.kort[id] ? 30 : 14); taelDag(true, false); gem() }   // kunne det uden at have øvet det her
      else if (id && g) { if (!L.k[id]) nyt++; bedoem(id, g, r) } else { taelDag(r, false); gem() }
      if (x.maerke) svag(x.maerke, r); else if (D.opg[id]) svag(D.opg[id].lek, r); else if (id) svag(D.kort[id].o, r)
      log.push({ x, ok: r, valgt }); x.svaret = r; if (P) return p
      if (!r) {
        svaert.set(id || x.q, x)
        if (!o.udenGentag && (x.n || 0) < (lek ? 2 : 3)) { senere({ ...x, n: (x.n || 0) + 1, hjulpet: false, m: id && D.kort[id] ? (x.m === 'ar' ? 'mc' : x.m === 'da' ? 'mcr' : x.m === 'stav' ? 'mcr' : 'ar') : x.m }, 4); const s = lek && !x.n && soesken(x, lek); if (s) senere(s, 1) }
        // huskekortet har ingen dom; dér kommer uddybningen som den næste side
        if (x.m === 'ar' || x.m === 'da') { if (!x.n && uddybOrd(id)) koe.unshift({ id, m: 'dybord' }) }
      }
      if (x.trin === 1 && r) senere({ id, m: Math.random() < .5 ? 'hul' : 'mcr', trin: 2 }, 4); return p
    },
    naeste(ud) { if (slut) return; gjort++; const x = koe.shift(); if (!x) return P ? faerdigProeve(ud) : faerdig(ud); vis(tegn(x), ud) },
    laer(x) { senere({ id: x.id, m: 'mc', trin: 1 }, 2) },
  }
  function tegn(x) {
    if (x.m === 'dyb') return dybOp(x, kt)
    if (x.id && D.opg[x.id]) { const p = D.opg[x.id], y = Object.assign(x, { ...p, id: x.id, n: x.n, m: 'opg' }); return (p.k === 'tap' ? tapOp : p.k === 'ord' ? bygOp : mcOp)(y, kt) }
    if (!x.id) return (x.k === 'tap' ? tapOp : x.k === 'ord' ? bygOp : x.k === 'laes' ? laesUdenOp : mcOp)(x, kt)
    const k = D.kort[x.id], A = (y) => ({ ...y, id: x.id, n: x.n, trin: x.trin, m: x.m, omr: k.o, r: k.r, kort: k })
    switch (x.m) {
      case 'ny': return nyOp(x, kt)
      case 'dybord': return dybordOp(x, kt)
      case 'mc': return mcOp(A({ q: 'Hvad betyder det?', a: k.a, o: [k.d, ...lignende(x.id, (y) => y.d)], dansk: 1, lyd: k.a }), kt)
      case 'mcr': return mcOp(A({ q: 'Hvad hedder det på arabisk?', q2: k.d, a: '', o: [k.a, ...lignende(x.id, (y) => y.a)] }), kt)
      case 'lyt': return mcOp(A({ q: 'Lyt, og vælg betydningen', a: '', hoer: k.a, o: [k.d, ...lignende(x.id, (y) => y.d)], dansk: 1 }), kt)
      case 'hul': return mcOp(A({ q: 'Hvad mangler?', a: k.x, hul: 1, under: k.y, o: [maalord(k.x), ...lignende(x.id, (y) => maalord(y.x))] }), kt)
      case 'byg': return bygOp(A({ q: k.y, a: rens(k.x), f: k.n }), kt)
      case 'stav': return stavOp(A({ q: k.d, a: stavord(k), f: k.n }), kt)
      default: return kortOp(x, kt)
    }
  }
  function ringen(p, farve) {
    const c = ring(0, 132, 11, farve), midt = h('div.rund', { st: 'position:absolute;inset:0;display:grid;place-items:center;font-size:32px;font-weight:700' }, '0 %'), O = Math.PI * 121, cirk = document.createElementNS('http://www.w3.org/2000/svg', 'circle')
    for (const [a, b] of Object.entries({ cx: 66, cy: 66, r: 60.5, 'stroke-width': 11 })) cirk.setAttribute(a, b); cirk.style.stroke = farve; cirk.style.strokeDasharray = O; cirk.style.strokeDashoffset = O; c.append(cirk)
    setTimeout(() => { cirk.animate([{ strokeDashoffset: O }, { strokeDashoffset: O * (1 - p / 100) }], { ...fjeder({ k: 40, d: 11 }), fill: 'forwards' }); const a0 = performance.now(); (function t(n) { const q = Math.min(1, (n - a0) / 900), z = 1 - Math.pow(1 - q, 3); midt.textContent = Math.round(p * z) + ' %'; if (q < 1) requestAnimationFrame(t) })(a0) }, 350)
    return h('div', { st: 'position:relative' }, c, midt)
  }
  /** læringsmålene, og hvor meget de har flyttet sig */
  const maalListe = () => maal.size ? h('div', { st: 'width:100%;text-align:left' }, h('h2', { st: 'font-size:20px' }, 'Dine læringsmål'), h('div.kort', { st: 'display:grid;gap:15px' }, [...maal].slice(0, 5).map(([l, [a, b]]) => { const y = D.lek.find((x) => x.id === l) || D.laes.find((x) => x.id === l), i = h('i', { st: `transform:scaleX(${a / 100})` }); setTimeout(() => { i.style.transform = `scaleX(${b / 100})` }, 700); return h('div', { st: `--omr:var(--${y.spor})` }, h('div', { st: 'display:flex;justify-content:space-between;gap:12px;padding-bottom:7px;font-size:16px;line-height:21px' }, h('span', { st: 'font-weight:600' }, y.t), h('span.under.rund', b >= MESTRET ? 'Mestret' : `${a} → ${b}`)), h('div.bj', i)) }))) : null
  function faerdig(ud) {
    const p = svar ? Math.round(rig / svar * 100) : 100, min = Math.max(1, Math.round((Date.now() - start) / 6e4)), s = stribe(), idag = L.d[iso()]?.[0] || 0
    const v = h('div.op', h('div.faerdig', ringen(p, 'var(--tint)'), h('h1', { st: 'padding-top:14px' }, o.slutTitel || (p >= 90 ? 'Det sad godt' : p >= 65 ? 'Godt arbejde' : 'Godt, du øvede det')), h('p.under', { st: 'font-size:17px;line-height:23px;max-width:310px' }, idag >= GRAENSE ? (s > 1 ? `${s} dage i træk. ` : 'Dagen tæller. ') + 'Alt er gemt.' : 'Alt er gemt.'),
      h('div.tal3', [[svar, 'svar'], [tjent, 'point'], [min, 'min']].map(([a, b]) => h('div', h('b.rund', String(a)), b))),
      maalListe(),
      [...svaert.keys()].filter((i) => D.kort[i]).length ? h('div', { st: 'width:100%;text-align:left' }, h('h2', { st: 'font-size:20px' }, 'Drillede i dag'), h('div.liste', [...svaert.keys()].filter((i) => D.kort[i]).slice(0, 5).map((i) => h('button.rk', { onclick: () => ordArk(i) }, h('span.bred.under', { st: 'color:var(--tekst)' }, D.kort[i].d), ar(D.kort[i].a, { s: 23 }))))) : null),
      h('div.bund', { st: 'display:grid;gap:10px' }, o.efter?.({ p, luk }) || null, h('button.stor.tryk', { kl: o.efter ? 'graa' : '', onclick: () => { tik(); luk() } }, 'Slut')))
    koe.length = 0; slut = true; vis(v, ud); maalt(); bi.style.transform = 'scaleX(1)'; tik(2); o.faerdig?.({ p, svar, rig })
  }
  function faerdigProeve(ud) {
    const foer = new Set(Object.keys(D.vej.modul).filter(aaben)), fejl = log.filter((l) => !l.ok), hvor = (x) => D.opg[x.id]?.lek || D.kort[x.id]?.s
    const stor = P.id.length === 1, d = afgoer(P.id, rig, svar, fejl.map((l) => hvor(l.x)), log.map((l) => l.x.id).filter(Boolean), fejl.map((l) => l.x.id).filter((i) => D.kort[i]))
    const bonus = d.foerste ? (stor ? { A: 300, B: 500, C: 800 }[P.id] : { a: 60, b: 90, c: 120 }[modul(P.id).niv]) : 0; tjent = log.filter((l) => l.ok).reduce((a, l) => a + vaerdi(l.x), 0) + bonus; givPoint(tjent); gem()
    const nye = Object.keys(D.vej.modul).filter((i) => aaben(i) && !foer.has(i)), nyNiv = stor && d.foerste ? NIV[NIV.indexOf(P.id.toLowerCase()) + 1] : null
    const antal = new Map(); for (const l of fejl) antal.set(hvor(l.x), (antal.get(hvor(l.x)) || 0) + 1)
    const poiV = h('b.rund', '0'); setTimeout(() => { const a0 = performance.now(); (function t(n) { const q = Math.min(1, (n - a0) / 900); poiV.textContent = '+' + Math.round(tjent * (1 - Math.pow(1 - q, 3))); if (q < 1) requestAnimationFrame(t) })(a0) }, 700)
    const v = h('div.op', h('div.faerdig', ringen(d.s, d.ok ? 'var(--ja)' : 'var(--snak)'),
      h('h1', { st: 'padding-top:14px;text-wrap:balance' }, d.ok ? (nyNiv ? `Velkommen til ${niveau(nyNiv).n}` : 'Bestået') : 'Ikke bestået endnu'),
      h('p.under', { st: 'font-size:17px;line-height:23px;max-width:320px;text-wrap:balance' }, d.ok ? `${rig} af ${svar} rigtige i »${P.navn}«.` : `${rig} af ${svar} rigtige. Du skal bruge ${P.krav}. Øv det, der manglede, og tag prøven igen.`),
      h('div.tal3', { st: 'grid-template-columns:1fr 1fr' }, h('div', poiV, 'point'), h('div', h('b.rund', `${rig}/${svar}`), 'rigtige')),
      nye.length ? h('div', { st: 'width:100%;text-align:left' }, h('h2', { st: 'font-size:20px' }, 'Nu er der åbnet for'), h('div.liste', nye.slice(0, 6).map((i, n) => { const m = modul(i), la = h('span.bog', { st: '--omr:var(--t3)' }, ikon('laas', 20)); setTimeout(() => { la.style.setProperty('--omr', `var(--${m.spor})`); la.replaceChildren(ikon('laasop', 20)); tik(); la.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.22)' }, { transform: 'scale(1)' }], { duration: 420, easing: 'cubic-bezier(.3,.7,.2,1)' }) }, 900 + n * 220); return h('div.rk.ik', la, h('span.bred', h('div', { st: 'font-weight:600;white-space:normal' }, m.n), h('div.lille', { st: 'font-size:15px' }, OMR[m.spor][0]))) }))) : null,
      antal.size ? h('div', { st: 'width:100%;text-align:left' }, h('h2', { st: 'font-size:20px' }, d.ok ? 'Se det igennem' : 'Det skal du øve'), h('div.liste', [...antal].map(([i, n]) => h('div.rk', h('span.bred', { st: 'white-space:normal;font-weight:600' }, navn(i)), h('span.v', n === 1 ? '1 fejl' : `${n} fejl`))))) : null,
      fejl.length ? h('div', { st: 'width:100%;text-align:left' }, h('h2', { st: 'font-size:20px' }, 'Dine fejl'), h('div', { st: 'display:grid;gap:12px' }, fejl.map(fejlKort))) : null, h('div', { st: 'height:8px' })),
      h('div.bund', { st: 'display:grid;gap:10px' }, o.efter?.({ ok: d.ok, luk, id: P.id }) || null, h('button.stor.tryk', { kl: 'graa', onclick: () => { tik(); luk() } }, 'Slut')))
    koe.length = 0; slut = true; vis(v, ud); maalt(); bi.style.transform = 'scaleX(1)'; tik(2)
  }
  /** én fejl fra prøven: spørgsmålet, hans svar, det rigtige og uddybningen */
  function fejlKort({ x, valgt }) {
    const k = D.kort[x.id], p = D.opg[x.id] || x, y = k ? { ...x, kort: k } : { ...p, id: x.id, lek: p.lek }, T = (t) => /[\u0621-\u064a]/.test(t) && !/[a-zæøå]{3}/i.test(t) ? ar(t, { s: 23 }) : h('span', tx(t))
    const rigt = k ? (x.m === 'mc' || x.m === 'lyt' ? k.d : x.m === 'hul' ? maalord(k.x) : k.a) : p.k === 'mc' ? p.o[0] : p.k === 'tap' ? p.a.split(' ').filter((w) => w.includes('[')).map(rens).join(' ، ') : p.a
    return h('div.kort', h('div', { st: 'font-weight:600;line-height:22px' }, k ? (x.m === 'mc' || x.m === 'lyt' ? 'Hvad betyder det?' : x.m === 'hul' ? 'Hvad mangler?' : 'Hvad hedder det på arabisk?') : tx(p.q)), k ? (x.m === 'mc' || x.m === 'lyt' ? ar(k.a, { s: 30 }) : h('div', { st: 'font-size:18px;padding-top:4px' }, x.m === 'hul' ? k.y : k.d)) : p.a && p.k !== 'ord' ? ar(p.a, { s: 27, blok: true }) : null,
      h('div.svarpar', valgt ? h('div.nej', ikon('luk', 18), T(valgt)) : null, h('div.ja', ikon('ja', 18), T(rigt))), p.w?.[valgt] ? h('p.under', { st: 'padding-top:8px;font-size:16px;line-height:22px' }, tx(p.w[valgt])) : null, (k ? k.n : p.f) ? h('p', { kl: arab(k ? k.n : p.f).slice(1), st: 'padding-top:8px;font-size:16px;line-height:1.48' }, tx(k ? k.n : p.f, kildeArk)) : null, uddybKort(y, { valgt }))
  }
  const x = koe.shift(); vis(tegn(x)); return kt
}
/** det, der skal øves efter en prøve, der ikke er bestået: forklaringen først, så nye opgaver */
export function svagKoe(id) {
  const r = resultat(id), k = [], ord = (r.f || []).filter((i) => D.kort[i])
  for (const l of r.v.filter((i) => D.lekOpg[i]).slice(0, 4)) { if (D.dyb[l]) k.push({ lek: l, m: 'dyb' }); k.push(...maalOpg(l, 3)) }
  ord.slice(0, 8).forEach((i) => k.push({ id: i, m: 'dybord' })); bland(ord.slice(0, 8)).forEach((i, n) => k.push({ id: i, m: ['mcr', 'hul'][n % 2] })); return k
}

// ---------- opgavetyper
const bundknap = (t, paa, kl) => h('button.stor.tryk', { kl, onclick: paa }, t)
/** før svaret: hjælp på vejen eller et ærligt »ved ikke« */
const hjaelpRad = (x, vedIkke) => { const hj = kanHjaelpe(x) ? bundknap('Hjælp', () => { tik(); x.hjulpet = true; hjaelp(x) }, 'graa') : null, r = h('div.hjrad', hj, bundknap('Ved ikke', () => { tik(); vedIkke() }, 'graa')); if (!hj) r.style.gridTemplateColumns = '1fr'; return r }
function dom(ok, x, tekst, { rigtigt, valgt } = {}) {
  const w = !ok && valgt && x.w?.[valgt]
  return h('div.dom', { kl: ok ? 'ja' : valgt === null ? 'svar' : 'nej', role: 'status' }, h('div.hd', ikon(ok ? 'ja' : valgt === null ? 'paere' : 'luk', 22), ok ? 'Rigtigt' : valgt === null ? 'Her er svaret' : 'Ikke helt'), !ok && rigtigt ? h('p', rigtigt) : null, w ? h('p.hvorfor', h('b', 'Dit svar: '), tx(w, kildeArk)) : null, tekst ? h('p' + arab(tekst), tx(tekst, kildeArk)) : null, h('div.rad', x.r ? kildeChip(x.r, x.kort ? x.kort.x : x.facit || x.a) : null, x.kort ? null : regelChip(x)))
}
async function visDom(krop, d) { krop.append(d); flyt(d, { transform: 'translate3d(0,24px,0)', opacity: 0 }, { transform: 'none', opacity: 1 }, { k: 320, d: 28 }); await vent(60); d.scrollIntoView({ block: 'nearest', behavior: RO.matches ? 'auto' : 'smooth' }) }
/** dommen og uddybningen under den; ved en fejl åbner uddybningen af sig selv */
function visSvar(krop, d, x, o) { visDom(krop, d); const u = uddybKort(x, o); if (u) { krop.append(u); flyt(u, { transform: 'translate3d(0,30px,0)', opacity: 0 }, { transform: 'none', opacity: 1 }, { k: 280, d: 30, vent: o.aaben ? 260 : 120 }) } }
const fortsaet = (bund, kt) => { bund.replaceChildren(bundknap('Fortsæt', () => { tik(); kt.naeste() })); flyt(bund.firstChild, { transform: 'translate3d(0,40px,0)', opacity: 0 }, { transform: 'none', opacity: 1 }) }
const omrSt = (x) => `--omr:var(--${x.omr || x.spor || (x.id && D.kort[x.id]?.o) || 'ord'})`

export function mcOp(x, kt) {
  const op = bland(x.o), rig = x.o[0], arabisk = /[\u0621-\u064a]/.test(rig) && !/[a-zæøå]{3}/i.test(rig)
  const krop = h('div.krop'), bund = h('div.bund'); let svaret = false, valgt = null
  const fl = x.a || x.q2 || x.hoer ? h('div.flade', x.q2 ? h('div', { st: 'font-size:24px;line-height:30px;font-weight:700;text-wrap:balance' }, tx(x.q2)) : null, x.hoer ? h('div', { st: 'display:grid;place-items:center;padding:12px' }, h('button.lydknap.tryk', { 'aria-label': 'Hør igen', st: 'width:84px;height:84px', onclick: (e) => laesOp(x.hoer, e.currentTarget) }, ikon('lyd', 42))) : null, x.a ? ar(x.a, { blok: !x.hul, hul: x.hul, s: x.a.length > 150 ? 25 : x.a.length > 90 ? 28 : x.a.length < 18 ? 44 : null }) : null, x.under ? h('div.under', { st: 'font-size:16px;line-height:22px;padding-top:6px' }, x.under) : null) : null
  const kn = op.map((o) => { const b = h('button', { onclick: () => kt.proeve ? vaelgP(o, b) : vaelg(o, b) }, /[\u0621-\u064a]/.test(o) && !/[a-zæøå]{3}/i.test(o) ? ar(o) : h('span.tx', tx(o))); return b })
  krop.append(h('div.q', tx(x.q)), fl || '', h('div.valg', { role: 'group' }, kn))
  if (x.hoer) setTimeout(() => laesOp(x.hoer), 420)
  if (kt.proeve) { const n = bundknap('Næste', () => { if (svaret) return; svaret = true; tik(); kt.svar(x, valgt === rig, x.id ? (valgt === rig ? 3 : 1) : null, valgt); kt.naeste() }); n.disabled = true; bund.append(n) } else bund.append(hjaelpRad(x, () => vaelg(null)))
  function vaelgP(o, b) { if (svaret) return; tik(); valgt = o; kn.forEach((k) => { k.classList.toggle('valgt', k === b); k.setAttribute('aria-pressed', String(k === b)) }); bund.firstChild.disabled = false }
  async function vaelg(o, b) {
    if (svaret) return; svaret = true; const ok = o === rig; tik(ok ? 1 : 2); kt.svar(x, ok, x.id ? (ok ? (x.hjulpet ? 2 : 3) : 1) : null, o)
    kn.forEach((k, i) => { k.disabled = true; if (op[i] === rig) { k.classList.add('ja'); k.append(ikon('ja', 22)) } else if (k === b) { k.classList.add('nej'); k.append(ikon('luk', 21)) } else k.classList.add('blegn') })
    if (!ok && b && !RO.matches) b.animate([0, -7, 6, -4, 2, 0].map((d) => ({ transform: `translateX(${d}px)` })), { duration: 340, easing: 'ease-out' })
    if (x.hul) { const m = fl.querySelector('.ar'); m.replaceWith(ar(x.a, { s: x.a.length > 90 ? 28 : null })) }
    if (x.facit) fl.querySelector('.ar').replaceWith(ar(x.facit, { blok: true, s: x.a.length > 90 ? 28 : null }))
    const f = x.f ?? (x.kort ? x.kort.n || '' : ''), extra = x.kort && !x.hul ? h('div', { st: 'padding-top:8px' }, ar(x.kort.x, { s: 26 }), h('div.under', x.kort.y)) : null
    const d = dom(ok, x, f, { valgt: o }); if (extra) d.querySelector('.hd').after(extra); if (x.id) d.querySelector('.rad').append(flagLille(x.id))
    visSvar(krop, d, x, { aaben: !ok, valgt: ok ? null : o }); fortsaet(bund, kt)
  }
  return h('div.op', { st: omrSt(x) }, krop, bund)
}
const flagLille = (id) => { const b = h('button.kilde.tryk', { onclick: async () => { const { flag, erFlag } = await import('./lager.js'); flag(id); const p = erFlag(id); tik(); b.replaceChildren(ikon(p ? 'flagf' : 'flag', 15), p ? 'Står på listen' : 'Spørg sheikhen'); b.style.color = p ? 'var(--snak)' : '' } }, ikon('flag', 15), 'Spørg sheikhen'); return b }

export function tapOp(x, kt) {
  const ord = x.a.split(' ').filter(Boolean), maal = ord.map((o) => o.includes('[')), n = maal.filter(Boolean).length
  const krop = h('div.krop'), bund = h('div.bund'), valgt = new Set(); let svaret = false
  const kn = ord.map((o, i) => h('button.ar', { lang: 'ar', 'aria-pressed': 'false', onclick: () => tryk(i) }, Z(rens(o))))
  krop.append(h('div.q', tx(x.q)), h('div.flade', { st: 'padding:22px 10px' }, h('div.tapord', kn), x.d && !kt.proeve ? h('div.under', { st: 'font-size:16px;line-height:22px;padding-top:8px' }, x.d) : null), n > 1 ? h('p.fod', `${n} ord skal findes`) : '')
  const mit = () => [...valgt].sort((a, b) => a - b).map((i) => rens(ord[i])).join(' ، ')
  if (kt.proeve) { const k = bundknap('Næste', () => { if (svaret) return; svaret = true; tik(); const ok = [...valgt].every((i) => maal[i]); kt.svar(x, ok, x.id ? (ok ? 3 : 1) : null, mit()); kt.naeste() }); k.disabled = true; bund.append(k) } else bund.append(hjaelpRad(x, () => tjek(true)))
  function tryk(i) {
    if (svaret) return; tik(); valgt.has(i) ? valgt.delete(i) : valgt.add(i); if (kt.proeve && valgt.size > n) { const f = valgt.values().next().value; valgt.delete(f); kn[f].setAttribute('aria-pressed', 'false') }
    kn[i].setAttribute('aria-pressed', String(valgt.has(i))); if (kt.proeve) { bund.firstChild.disabled = valgt.size !== n; return } if (valgt.size === n) setTimeout(tjek, n > 1 ? 260 : 120)
  }
  function tjek(ved) {
    if (svaret || (!ved && valgt.size !== n)) return; svaret = true; const ok = !ved && [...valgt].every((i) => maal[i]); tik(ok ? 1 : 2); kt.svar(x, ok, x.id ? (ok ? (x.hjulpet ? 2 : 3) : 1) : null, ved ? null : mit())
    kn.forEach((k, i) => { k.disabled = true; if (maal[i]) k.classList.add('ja'); else if (valgt.has(i)) k.classList.add('nej') })
    const d = dom(ok, x, x.f, { valgt: ved ? null : undefined }); if (x.id) d.querySelector('.rad').append(flagLille(x.id)); visSvar(krop, d, x, { aaben: !ok }); fortsaet(bund, kt)
  }
  return h('div.op', { st: omrSt(x) }, krop, bund)
}
export function bygOp(x, kt) {
  const ord = rens(x.a).split(' ').filter(Boolean), krop = h('div.krop'), bund = h('div.bund'), felt = h('div.felt', { 'aria-label': 'Din sætning' }), bakke = h('div.bakke'); let svaret = false
  const br = bland(ord.map((o, i) => ({ o, i }))).map((o) => { const tom = h('span.brik.ar.tom', Z(o.o)), b = h('button.brik.ar', { lang: 'ar', onclick: () => ryk(b) }, Z(o.o)); b.hjem = tom; b.o = o.o; return b })
  br.forEach((b) => bakke.append(b))
  krop.append(h('div.q', 'Byg sætningen'), h('p', { st: 'font-size:18px;line-height:24px;padding:0 4px 14px' }, tx(x.q)), felt, bakke)
  const knap = bundknap(kt.proeve ? 'Næste' : 'Tjek', () => tjek()); knap.disabled = true; bund.append(knap)
  function ryk(b) {
    if (svaret) return; tik(); const alle = [...felt.children, ...bakke.querySelectorAll('button')], foer = new Map(alle.map((e) => [e, e.getBoundingClientRect()]))
    if (b.parentNode === felt) b.hjem.replaceWith(b); else { b.replaceWith(b.hjem); felt.append(b) }
    alle.forEach((e) => { const a = foer.get(e), c = e.getBoundingClientRect(), dx = a.left - c.left, dy = a.top - c.top; if (dx || dy) flyt(e, { transform: `translate3d(${dx}px,${dy}px,0)` }, { transform: 'none' }, { k: 380, d: 30 }) })
    knap.disabled = felt.children.length !== ord.length
  }
  function tjek() {
    if (svaret) return; svaret = true; const mit = [...felt.children].map((b) => b.o).join(' '), ok = mit === ord.join(' ')
    if (kt.proeve) { tik(); kt.svar(x, ok, x.id ? (ok ? 3 : 2) : null, mit); return kt.naeste() }
    tik(ok ? 1 : 2); felt.classList.add(ok ? 'ja' : 'nej'); kt.svar(x, ok, x.id ? (ok ? 3 : 2) : null, mit)
    if (!ok) felt.animate([0, -7, 6, -4, 2, 0].map((d) => ({ transform: `translateX(${d}px)` })), { duration: 340 })
    bakke.remove(); const d = dom(ok, x, x.f); if (!ok) d.querySelector('.hd').after(h('div', { st: 'padding-top:8px' }, h('div.lille', x.r === 'own' ? 'Sådan' : 'Kilden siger'), ar(x.a, { s: 28 }), h('p.lille', { st: 'font-size:13px' }, 'En anden rækkefølge kan også være korrekt arabisk. Er du i tvivl, så spørg din sheikh.'))); if (x.id) d.querySelector('.rad').append(flagLille(x.id)); visSvar(krop, d, x, { aaben: !ok })
    fortsaet(bund, kt)
  }
  return h('div.op', { st: omrSt(x) }, krop, bund)
}
/** stav ordet med brikker: lyde, der ligner hinanden, ligger som falske venner i bakken */
const LIGN = { س: 'صث', ص: 'س', ث: 'س', ت: 'ط', ط: 'ت', د: 'ض', ض: 'دظ', ذ: 'زظ', ز: 'ذ', ظ: 'ذض', ه: 'ح', ح: 'هخ', خ: 'ح', ك: 'ق', ق: 'ك', ع: 'أغ', أ: 'ع', غ: 'خ', ى: 'ي', ي: 'و', و: 'ي' }
function stavOp(x, kt) {
  const bog = x.a.match(/[\u0621-\u064a][\u064b-\u0652\u0670]*/g), krop = h('div.krop'), bund = h('div.bund'), mit = []; let svaret = false
  const falske = []; for (const b of bland(bog)) for (const c of LIGN[b[0]] || '') { if (falske.length < 2 && !bog.some((y) => y[0] === c) && !falske.some((y) => y[0] === c)) falske.push(c + b.slice(1)) }
  const vist = h('div.stavfelt', { 'aria-live': 'polite', 'aria-label': 'Dit ord' }), slet = h('button.rundknap.tryk', { 'aria-label': 'Slet sidste bogstav', st: 'box-shadow:none;background:var(--fyld);position:absolute;left:12px;top:12px', onclick: () => { if (svaret || !mit.length) return; tik(); const b = mit.pop(); b.disabled = false; tegnord() } }, ikon('tilbage', 22))
  const br = bland([...bog, ...falske]).map((c) => { const b = h('button.brik.ar', { lang: 'ar', onclick: () => { if (svaret || mit.length >= bog.length) return; tik(); mit.push(b); b.disabled = true; tegnord() } }, Z(c)); b.c = c; return b })
  const knap = bundknap(kt.proeve ? 'Næste' : 'Tjek', () => tjek()); knap.disabled = true
  function tegnord() { const t = mit.map((b) => b.c).join(''); vist.replaceChildren(t ? ar(t, { s: 46 }) : h('span.under', `${bog.length} bogstaver`)); knap.disabled = mit.length !== bog.length; slet.style.visibility = mit.length ? '' : 'hidden' } tegnord()
  krop.append(h('div.q', 'Stav det på arabisk'), h('div.flade', { st: 'position:relative' }, slet, h('div', { st: 'font-size:22px;line-height:28px;font-weight:700;text-wrap:balance;padding:0 40px' }, tx(x.q)), vist), h('div.bakke', { st: 'padding-top:22px' }, br))
  if (kt.proeve) bund.append(knap); else { const r = hjaelpRad(x, () => tjek(true)); bund.append(h('div', { st: 'display:grid;gap:10px' }, knap, r)) }
  function tjek(ved) {
    if (svaret) return; svaret = true; const svar = mit.map((b) => b.c).join(''), ok = !ved && svar === bog.join('')
    if (kt.proeve) { tik(); kt.svar(x, ok, ok ? 3 : 1, svar); return kt.naeste() }
    tik(ok ? 1 : 2); kt.svar(x, ok, ok ? (x.hjulpet ? 2 : 3) : 1, ved ? null : svar); vist.classList.add(ok ? 'ja' : 'nej'); slet.remove(); krop.querySelector('.bakke').remove()
    const d = dom(ok, x, x.f, { valgt: ved ? null : undefined }); d.querySelector('.hd').after(h('div', { st: 'padding-top:8px;text-align:center' }, ar(x.kort.a, { s: 36 }))); d.querySelector('.rad').append(flagLille(x.id)); visSvar(krop, d, x, { aaben: !ok }); fortsaet(bund, kt)
  }
  return h('div.op', { st: omrSt(x) }, krop, bund)
}
/** et læringsmål forklaret forfra, før det øves igen */
function dybOp(x, kt) {
  const l = D.lek.find((y) => y.id === x.lek) || D.laes.find((y) => y.id === x.lek), krop = h('div.krop', h('div', { st: 'padding:4px 4px 10px' }, h('span.chip.omr', 'Læringsmål'), h('div.q', { st: 'padding:12px 0 0' }, l.t)), h('div.uddyb.til', h('div.uk', uddybLek(x.lek))))
  return h('div.op', { st: `--omr:var(--${l.spor})` }, krop, h('div.bund', bundknap('Nu øver jeg det', () => { tik(); kt.naeste() })))
}
function dybordOp(x, kt) {
  const k = D.kort[x.id], krop = h('div.krop', h('div.flade', h('span.chip.omr', 'Se det en gang til'), ar(k.a, { s: k.a.length > 22 ? 36 : 44 }), h('div', { st: 'font-size:21px;font-weight:700;text-wrap:balance' }, tx(k.d))), h('div.uddyb.til', { st: 'margin-top:14px' }, h('div.uk', uddybOrd(x.id) || '', k.n ? h('p' + arab(k.n), { st: 'padding-top:12px;font-size:16px;line-height:1.5' }, tx(k.n, kildeArk)) : null, kildeChip(k.r, k.x))))
  return h('div.op', { st: omrSt(x) }, krop, h('div.bund', bundknap('Videre', () => { tik(); kt.naeste() })))
}
const FORMN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'], FORMM = ['', 'فَعَلَ', 'فَعَّلَ', 'فَاعَلَ', 'أَفْعَلَ', 'تَفَعَّلَ', 'تَفَاعَلَ', 'انْفَعَلَ', 'افْتَعَلَ', 'افْعَلَّ', 'اسْتَفْعَلَ']
/** en øvelse fra Koranens morfologi; l er det læringsmål, den hører til */
export function drillOp(art, x) {
  const f = { art, lek: x.l, r: x.r, s: x.v || 1 }
  if (art === 'rod') return { ...f, k: 'mc', q: 'Hvad er roden?', a: x.a, o: [x.s, ...x.o], f: x.f, omr: 'sarf' }
  if (art === 'form') { const v = new Set([x.s]); while (v.size < 4) v.add(bland([1, 2, 3, 4, 5, 6, 7, 8, 10])[0]); return { ...f, k: 'mc', q: 'Hvilken form er verbet?', a: x.a, o: [...v].map((n) => `Form ${FORMN[n]}`), f: `Mønstret er ${FORMM[x.s]}. Roden er ${x.rod}. ${x.f || ''}`, omr: 'sarf' } }
  if (art === 'endelse') return { ...f, k: 'mc', q: 'Hvilken endelse skal ordet have?', a: x.a, hul: 0, o: [x.s, ...x.o], f: x.f, omr: 'nahw', facit: x.fa }
  return { ...f, k: 'mc', q: x.q, a: x.a, o: [x.s, ...x.o], f: x.f, omr: 'nahw' }
}
/** en knap, der folder eksemplet ud ord for ord */
export function ofChip(k, id) { const o = ordForOrd(k, id); if (!o) return null; o.hidden = true; const b = h('button.kilde.tryk', { 'aria-expanded': 'false', onclick: (e) => { e.stopPropagation(); tik(); o.hidden = !o.hidden; b.setAttribute('aria-expanded', String(!o.hidden)); if (!o.hidden) flyt(o, { opacity: 0, transform: 'translate3d(0,-6px,0)' }, { opacity: 1, transform: 'none' }, { k: 260, d: 30 }) } }, ikon('ord', 15), 'Ord for ord'); return [b, o] }
function nyOp(x, kt) {
  const k = D.kort[x.id], krop = h('div.krop'), hk = h('div.hk.vist', { st: omrSt(x) + ';flex:none;min-height:100%' }, h('div', { st: 'display:flex;justify-content:space-between;align-items:center' }, h('span.chip.omr', 'Nyt: ' + OMR[k.o][0].toLowerCase()), h('span', { st: 'display:flex;gap:8px' }, flagKnap(x.id))),
    h('div.for', { st: 'padding:18px 0 4px' }, ar(k.a, { kl: k.a.length > 34 ? 'lang' : k.a.length > 20 ? 'mel' : '' }), h('div.da1', tx(k.d)), h('div', { st: 'padding-top:8px' }, lydKnap(k.a))),
    h('div.eks', ar(k.x), h('div.da', k.y), ofChip(k, x.id)), k.n ? h('p.no' + arab(k.n), tx(k.n, kildeArk)) : null, h('div.foden', kildeChip(k.r, k.x), maerker(k)))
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
    const bag = h('div', { st: 'display:contents' }, bagside), nye = [bagside, h('div', { st: 'padding-top:6px' }, lydKnap(k.a)), h('div.eks', ar(k.x), h('div.da', k.y), ofChip(k, x.id)), k.n ? h('p.no' + arab(k.n), tx(k.n, kildeArk)) : null, h('div.foden', kildeChip(k.r, k.x), maerker(k), flagLille(x.id))].filter(Boolean)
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
    tik(); v.classList.remove('skjult'); krop.append(h('div', { st: 'padding-top:14px;display:flex;gap:8px;flex-wrap:wrap;justify-content:center' }, kildeChip(x.r, x.a), !erKoran(x.r) && harStemme() ? h('button.kilde.tryk', { onclick: (e) => laesOp(x.a, e.currentTarget) }, ikon('lyd', 15), 'Hør telefonen læse') : null))
    bund.replaceChildren(h('div', { st: 'display:grid;grid-template-columns:1fr 1fr;gap:10px' }, bundknap('Jeg tog fejl', () => { tik(); kt.svar(x, false, null); kt.naeste() }, 'graa'), bundknap('Jeg læste rigtigt', () => { tik(); kt.svar(x, true, null); kt.naeste() })))
  }))
  return h('div.op', krop, bund)
}
