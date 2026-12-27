// Dars Yawmi: de fire faner og det, der ligger under dem.
import { $, h, ar, tx, arab, Z, ikon, side, Stak, ark, lukOeverste, fuld, flyt, fjeder, vent, tik, toast, segment, kontakt, bjaelke, ring, moenster, FARVER, rens, skelet, bland, vokal, laesOp, harStemme, RO } from './ui.js'
import { L, M, gem, gemM, dagNr, iso, stribe, indstil, lektionKlar, sync, paaSync, syncTilstand, brugKode, visKode, medKode, arv, hentNyt, kald, krog, GRAENSE, flag, erFlag } from './lager.js'
import { D, OMR, bog, indlaes, refNavn, kildeChip, kildeArk, kortIndhold, ordArk, lydKnap, flagKnap, status as ordStatus, hentFil, erKoran, maerker, navn } from './data.js'
import { dagensTraening, koer, status, plan, naesteNye, maalOpg, svagKoe, drillOp } from './traening.js'
import { NIV, niveau, modul, resultat, niveauBestaaet, niveauAaben, bestaaet, aaben, lekAaben, mitNiveau, emner, emneTal, laas, mest, MESTRET, fremgang, mestrede, point, proeve, skalOeves, oevet, naesteLek, sporTal, naesteTrin, iGang } from './vej.js'
import { uddybArk, maalLinje } from './uddyb.js'
import { kildeAdr } from './kilde.js'
import { husk } from './fsrs.js'
import { oevelser, tabel } from './sarf.js'

const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
const INST = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true
const app = $('#app'), DAGE = ['Søndag', 'Mandag', 'Tirsdag', 'Onsdag', 'Torsdag', 'Fredag', 'Lørdag'], MDR = ['januar', 'februar', 'marts', 'april', 'maj', 'juni', 'juli', 'august', 'september', 'oktober', 'november', 'december']
const HIJ = ['muḥarram', 'ṣafar', 'rabīʿ al-awwal', 'rabīʿ ath-thānī', 'jumādā al-ūlā', 'jumādā ath-thāniya', 'rajab', 'shaʿbān', 'ramaḍān', 'shawwāl', 'dhū al-qaʿda', 'dhū al-ḥijja']
const datoTekst = () => { const d = new Date(); let hj = ''; try { const p = Object.fromEntries(new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { day: 'numeric', month: 'numeric', year: 'numeric' }).formatToParts(d).map((x) => [x.type, x.value])); hj = `, ${p.day}. ${HIJ[p.month - 1]}` } catch { } return `${DAGE[d.getDay()]} ${d.getDate()}. ${MDR[d.getMonth()]}${hj}` }

// ---------- faner
const FANER = [['idag', 'I dag', 'sol'], ['laer', 'Lær', 'bog'], ['traen', 'Træn', 'maal'], ['mig', 'Mig', 'mig']]
const bar = h('nav', { id: 'bar', role: 'tablist', 'aria-label': 'Faner' }), linse = h('i', { id: 'linse' }); let nu = 0
const stakke = FANER.map(([id]) => { const e = h('div.fane', { id: 'f-' + id, role: 'tabpanel' }); app.append(e); return new Stak(e, (g) => bar.classList.toggle('vaek', g)) })
bar.append(linse, ...FANER.map(([, t, i], n) => h('button', { role: 'tab', 'aria-selected': String(n === 0), onclick: () => fane(n) }, ikon(i, 27), t))); app.append(bar)
function fane(n) {
  const s = stakke[n]; tik()
  if (n === nu) { if (s.s.length > 1) s.hjem(); else s.oeverst?.rul.scrollTo({ top: 0, behavior: 'smooth' }); return }
  const b = bar.querySelectorAll('button'), fra = nu; nu = n; b.forEach((x, i) => x.setAttribute('aria-selected', String(i === n)))
  const w = b[0].offsetWidth; if (!RO.matches) linse.animate([{ transform: `translateX(${fra * w}px)` }, { transform: `translateX(${(fra + n) / 2 * w}px) scaleX(${1.12 + Math.abs(n - fra) * .06}) scaleY(.9)`, offset: .3 }, { transform: `translateX(${n * w}px)` }], { duration: 430, easing: 'cubic-bezier(.3,.8,.3,1)' }); linse.style.transform = `translateX(${n * w}px)`
  vis(n); stakke[fra].rod.classList.remove('til'); s.rod.classList.add('til'); flyt(s.rod, { opacity: .2, transform: 'scale(.992)' }, { opacity: 1, transform: 'none' }, { varighed: 190, kurve: 'ease-out' }); bar.classList.toggle('vaek', !!s.oeverst.gemBar)
}
const SIDER = [idag, laer, traen, mig]
function vis(n, beholdt) { const s = stakke[n]; if (!s.s.length) s.saet(SIDER[n]()); else if (s.s.length === 1) { const y = s.oeverst.rul.scrollTop, p = SIDER[n](); s.oeverst.replaceWith(p); s.s = [p]; p.rul.scrollTop = y } else { s.s[0].foraeldet = true } }
/** efter en træning skal tallene passe overalt */
function opdater() { stakke.forEach((s, n) => { if (s.s.length === 1) vis(n); else if (s.s.length > 1) { const p = SIDER[n](), g = s.s[0], y = g.rul.scrollTop; g.sl && 0; if (s.s[1].sl) p.append(s.s[1].sl); p.style.cssText += g.style.cssText.includes('transform') ? `;transform:${g.style.transform}` : ''; if (g.classList.contains('skjul')) p.classList.add('skjul'); g.replaceWith(p); s.s[0] = p; p.rul.scrollTop = y; const t = s.oeverst; if (t.byg && s.s.length > 1) { const ny = t.byg(), yy = t.rul.scrollTop; ny.gemBar = t.gemBar; ny.sl = t.sl; t.replaceWith(ny); s.s[s.s.length - 1] = ny; ny.rul.scrollTop = yy } } }) }
const pust = (byg, o) => { const p = byg(); p.byg = byg; tik(); return stakke[nu].push(p, o) }
const tilbage = () => stakke[nu].pop()

// ---------- i dag
/** Hvert ord i et område kommer én gang, før noget kommer igen. Widgetten på hjemmeskærmen regner på samme måde, så de to altid viser det samme ord. */
const UGE = ['ord', 'fiqh', 'snak', 'bro', 'ord', 'fiqh', 'ord'], START = { ord: 51, fiqh: 40, snak: 49, bro: 24 }, sfd = (a, b) => b ? sfd(b, a % b) : a
const egnet = (a) => a.length <= 26 && !/(^| )ج( |$)|[↔·+a-zA-Z]/.test(a)
export function dagensOrd(n = dagNr()) {
  const r = ((n % 7) + 7) % 7, o = UGE[r], l = Object.keys(D.kort).filter((i) => D.kort[i].o === o && !/^h\d/.test(D.kort[i].s) && egnet(D.kort[i].a)), m = l.length, tal = (u) => u.filter((x) => x === o).length
  let trin = Math.round(m * .618); while (sfd(trin, m) > 1) trin++
  return l[(((n - r) / 7 * tal(UGE) + tal(UGE.slice(0, r))) * trin + START[o]) % m]
}
const naesteLaes = () => D.laes.find((t) => !L.l[t.id] && lekAaben(t.id))
const tal = (n) => n.toLocaleString('da-DK')
const pointChip = () => h('span.poi', { 'aria-label': `${tal(point())} point`, st: 'margin-bottom:3px' }, ikon('stjerne', 17), h('b.rund', tal(point())))
const NIVFARVE = { a: 'ord', b: 'bro', c: 'laes' }
function idag() {
  const id = dagensOrd(), k = D.kort[id], s = status(), p = plan(L.i.min), n = stribe(), gjort = s.svar >= GRAENSE
  const hero = h('button.helt.tryk.guld', { 'aria-label': `Dagens ord: ${k.d}`, st: `--grund:${FARVER[k.o][1]}`, onclick: () => udfold(hero, id) }, moenster(h('canvas'), k.o), h('div.ov', h('span', 'Dagens ord'), h('span', OMR[k.o][0])), h('div.stort', ar(k.a, { s: k.a.length > 20 ? 40 : k.a.length > 13 ? 48 : 58, kl: 'guld' })), h('div.bet', k.d))
  const kortT = h('div.under', { st: 'padding:3px 2px 14px;font-size:16px' }), tekst = (m) => { const q = plan(m), a = []; if (q.gen.length) a.push(`${q.gen.length} at genopfriske`); if (q.nye.length) a.push(q.nye.length === 1 ? '1 nyt ord' : `${q.nye.length} nye ord`); kortT.replaceChildren(a.join(' og ') || (q.maal.length ? 'Alt er genopfrisket.' : 'Alt er genopfrisket. Tag en lektion i stedet.'), q.maal.length ? h('div', { st: 'padding-top:4px' }, 'Vi øver også: ', h('span', { st: 'color:var(--tekst);font-weight:600' }, navn(q.maal[0]))) : '') }; tekst(L.i.min)
  const u = dagNr(), man = u - ((new Date().getDay() + 6) % 7), nv = mitNiveau(), vej = iGang().sort((x, y) => (L.l[modul(y).lek[0]] || fremgang(y) ? 1 : 0) - (L.l[modul(x).lek[0]] || fremgang(x) ? 1 : 0)).slice(0, 3)
  return side({ titel: 'I dag', dato: datoTekst(), ekstra: h('span', { st: 'display:flex;gap:8px;align-items:center' }, n ? h('span.chip', { st: 'color:var(--snak);font-weight:700;margin-bottom:3px', 'aria-label': `${n} dage i træk` }, ikon('ild', 19), h('span.rund', String(n))) : null, pointChip()) },
    !INST && IOS ? h('button.kort.tryk', { st: 'display:flex;gap:14px;align-items:center;width:100%;margin-bottom:14px', onclick: installer }, h('span.bog', { st: '--omr:var(--tint);width:42px;height:42px;border-radius:12px' }, ikon('plus', 26)), h('span', { st: 'flex:1' }, h('h3', 'Læg den på hjemmeskærmen'), h('span.under', 'Så åbner den som en rigtig app')), h('span.pil', ikon('frem', 20))) : null,
    hero,
    h('div.kort', { st: 'margin-top:14px' }, h('div', { st: 'display:flex;justify-content:space-between;align-items:baseline;padding:0 2px' }, h('div', { st: 'font-size:22px;font-weight:700;letter-spacing:-.018em' }, 'Dagens træning'), gjort ? h('span', { st: 'color:var(--ja);font-weight:600;font-size:15px;display:flex;gap:4px;align-items:center' }, ikon('ja', 18), `${s.svar} svar`) : null), kortT,
      segment([[5, '5 min'], [10, '10 min'], [20, '20 min']], L.i.min, (v) => { indstil({ min: v }); tekst(v) }, 'Hvor længe'), h('button.stor.tryk', { st: 'margin-top:14px', onclick: () => { tik(); dagensTraening(L.i.min, { efter: efterDag, lukket: opdater }) } }, gjort ? 'Tag en omgang til' : s.svar ? 'Fortsæt' : 'Begynd'))
    , h('h2', 'Din vej'), h('div.liste', h('button.rk.ik', { onclick: () => { M.niv = nv; fane(1); if (stakke[1].s.length > 1) stakke[1].hjem(); else vis(1) } }, h('span.bog', { st: `--omr:var(--${NIVFARVE[nv]})` }, ikon('pokal', 21)), h('span.bred', h('div', { st: 'font-weight:600' }, niveau(nv).n), h('div.lille', { st: 'font-size:15px' }, niveauBestaaet(nv) ? 'Alle niveauer er bestået' : `${emneTal(nv)[0]} af ${emneTal(nv)[1]} emner bestået`)), h('span', { st: `--omr:var(--${NIVFARVE[nv]})` }, ring(emneTal(nv)[0] / emneTal(nv)[1], 28)), h('span.pil', ikon('frem', 19))), vej.map(trinRaekke)),
    h('h2', 'Ugen'), h('div.kort', h('div.uge', ['M', 'T', 'O', 'T', 'F', 'L', 'S'].map((d, i) => { const m = L.d[iso(man + i)]?.[0] || 0, kl = (m >= GRAENSE ? 'gjort ' : '') + (man + i === u ? 'idag' : ''); return h('div', { kl, 'aria-label': `${DAGE[(i + 1) % 7]}: ${m} svar` }, d, h('i', m >= GRAENSE ? ikon('ja', 19) : m ? String(m) : '')) })))
  )
}
/** et emne på vejen med det næste skridt i det */
const trinRaekke = (id) => { const m = modul(id), [art, x] = naesteTrin(id), t = art === 'proeve' ? 'Klar til prøven' : navn(x); return h('button.rk.ik', { onclick: () => pust(() => emneSide(id), { gemBar: true }) }, bog(m.spor), h('span.bred', h('div', { st: 'font-weight:600;line-height:21px;text-wrap:balance' }, m.n), h('div.lille', { st: 'font-size:15px;line-height:19px' }, art === 'proeve' ? t : `Næste: ${t}`)), h('span', { st: `--omr:var(--${m.spor})` }, ring(fremgang(id), 28)), h('span.pil', ikon('frem', 19))) }
/** efter dagens træning foreslås en lektion eller et læsestykke, skiftevis */
const efterDag = ({ luk }) => { const m = [...['nahw', 'sarf', 'balagha', 'fiqh'].map(naesteLek), naesteLaes()].filter(Boolean), l = m[dagNr() % m.length]; return l ? h('button.stor.tryk', { onclick: async () => { tik(); luk(); if (nu !== 0) fane(0); await vent(120); pust(() => (l.spor === 'laes' ? laesSide : lektionSide)(l.id), { gemBar: true }) } }, `Næste: ${l.t}`) : null }
/** dagens ord folder sig ud fra kortet, som et kort i App Store */
function udfold(kilde, id) {
  tik(); const k = D.kort[id], r = kilde.getBoundingClientRect(), W = innerWidth, H = innerHeight, sk = r.width / W
  const krop = h('div.rul', { st: 'padding-top:0;padding-bottom:calc(var(--sab) + 40px)' }), top = h('div.helt.guld', { st: `--grund:${FARVER[k.o][1]};border-radius:0;height:${r.height / sk}px` }, moenster(h('canvas'), k.o), h('div.ov', { st: 'top:calc(var(--sat) + 18px)' }, h('span', 'Dagens ord')), h('div.stort', ar(k.a, { s: (k.a.length > 20 ? 40 : k.a.length > 13 ? 48 : 58) / sk, kl: 'guld' })), h('div.bet', { st: `font-size:${19 / sk}px;line-height:${25 / sk}px` }, k.d))
  const resten = h('div.ind', { st: `padding-top:4px;--omr:var(--${k.o})` }, h('div.matn', { st: 'margin-top:14px' }, ar(k.x, { s: 30 }), h('div.da', k.y), k.n ? h('p', { st: 'font-size:17px;line-height:1.5;padding-top:12px' }, tx(k.n, kildeArk)) : null, h('div', { st: 'display:flex;flex-wrap:wrap;gap:8px;margin-top:14px' }, h('span', { st: 'display:contents' }, kildeChip(k.r, k.x)), maerker(k))), h('div', { st: 'display:flex;justify-content:center;gap:12px;padding:18px' }, lydKnap(k.a), flagKnap(id)), h('p.fod', { st: 'text-align:center' }, 'Prøv at bruge det i en sætning i dag.'))
  krop.append(top, resten); const kryds = h('button.rundknap.tryk', { 'aria-label': 'Luk', st: 'position:absolute;top:calc(var(--sat) + 10px);right:14px;color:#fff;background:rgba(0,0,0,.22);box-shadow:none;z-index:3', onclick: () => { tik(); f.luk() } }, ikon('luk', 22))
  const e = h('div.fuld', { 'aria-label': 'Dagens ord', st: 'transform-origin:0 0' }, krop, kryds), lille = () => { const q = kilde.getBoundingClientRect(); return { transform: `translate3d(${q.left}px,${q.top}px,0) scale(${q.width / W})`, clipPath: `inset(0 0 ${Math.max(0, H - q.height / (q.width / W))}px 0 round ${34 / sk}px)` } }, stor = { transform: 'none', clipPath: 'inset(0 0 0px 0 round 0px)' }
  const f = fuld(e, { ind: (x) => { kilde.style.visibility = 'hidden'; flyt(resten, { opacity: 0 }, { opacity: 1 }, { varighed: 260, vent: 120 }); flyt(kryds, { opacity: 0 }, { opacity: 1 }, { varighed: 200, vent: 160 }); return flyt(x, lille(), stor, { k: 210, d: 25 }) }, ud: async (x) => { krop.scrollTo({ top: 0 }); flyt(resten, { opacity: 1 }, { opacity: 0 }, { varighed: 140 }); kryds.remove(); await flyt(x, stor, lille(), { k: 260, d: 31 }) }, lukket: () => { kilde.style.visibility = '' } })
  let y0 = 0, i = 0; e.addEventListener('touchstart', (v) => { y0 = v.touches[0].clientY; i = krop.scrollTop <= 0 ? 1 : 0 }, { passive: true })
  e.addEventListener('touchmove', (v) => { if (!i) return; const d = v.touches[0].clientY - y0; if (i === 1) { if (d < -4) { i = 0; return } if (d < 10) return; i = 2 } v.preventDefault(); const q = Math.min(1, d / 420), z = 1 - q * .22; e.style.transform = `translate3d(${(1 - z) * W / 2}px,${d * .32}px,0) scale(${z})`; e.style.clipPath = `inset(0 round ${q * 60}px)`; if (d > 170) { i = 0; tik(); const s = getComputedStyle(e).transform; f.luk() } }, { passive: false })
  const slip = () => { if (i === 2) flyt(e, { transform: e.style.transform, clipPath: e.style.clipPath }, { transform: 'none', clipPath: 'inset(0 round 0px)' }); i = 0 }; e.addEventListener('touchend', slip); e.addEventListener('touchcancel', slip)
}

// ---------- lær
function laer() {
  const res = h('div'), hoved = h('div'), felt = h('input', { type: 'search', enterkeyhint: 'search', placeholder: 'Søg på dansk eller arabisk', 'aria-label': 'Søg', autocapitalize: 'off', autocomplete: 'off', oninput: () => soeg(felt.value) })
  const soeg = (q) => { q = q.trim(); hoved.hidden = !!q; res.replaceChildren(); if (!q) return; const a = skelet(q), d = q.toLowerCase(), f = Object.entries(D.kort).filter(([, k]) => (a && (skelet(k.a).includes(a) || skelet(k.x).includes(a))) || (!a && (k.d.toLowerCase().includes(d) || k.y.toLowerCase().includes(d)))).sort(([, x], [, y]) => (x.d.length - y.d.length)).slice(0, 40), l = D.lek.filter((x) => x.t.toLowerCase().includes(d) || (a && skelet(x.ar).includes(a))), t = D.laes.filter((x) => x.t.toLowerCase().includes(d) || x.u.toLowerCase().includes(d) || (a.length > 2 && x.s.some((y) => skelet(y.a).includes(a)))); res.append(l.length || t.length ? h('div.liste', { st: 'margin-top:14px' }, l.map((x) => lekRaekke(x)), t.map((x) => laesRaekke(x))) : '', f.length ? h('div.liste', { st: 'margin-top:14px' }, f.map(([i]) => ordRaekke(i))) : '', !f.length && !l.length && !t.length ? h('div.tom', 'Det fandt jeg ikke. Prøv et kortere ord.') : '') }
  const krop = h('div'), vis = (n, blidt) => {
    M.niv = n; gemM(); const m = emner(n), gr = [['Grammatik', ['nahw', 'sarf', 'balagha']], ['Ord og udtryk', ['ord', 'bro', 'fiqh', 'snak']], ['Læsning', ['laes']]].map(([t, o]) => [t, m.filter((i) => o.includes(modul(i).spor))]).filter((x) => x[1].length)
    krop.replaceChildren(nivKort(n), ...gr.flatMap(([t, l]) => [h('h2', t), h('div.liste', l.map(emneRaekke))])); if (blidt) flyt(krop, { opacity: 0, transform: 'translate3d(0,10px,0)' }, { opacity: 1, transform: 'none' }, { k: 300, d: 32 })
  }
  const nu0 = NIV.includes(M.niv) ? M.niv : mitNiveau(); hoved.append(h('div', { st: 'padding:16px 0 14px' }, segment(NIV.map((n) => [n, niveauAaben(n) ? niveau(n).n : [ikon('laas', 15), niveau(n).n]]), nu0, (n) => vis(n, true), 'Niveau')), krop); vis(nu0)
  return side({ titel: 'Lær', ekstra: pointChip() }, h('label.soeg', ikon('soeg', 20), felt), res, hoved)
}
/** niveauets kort: hvor langt, og vejen videre */
function nivKort(n) {
  const v = niveau(n), [a, b] = emneTal(n), ab = niveauAaben(n), ok = niveauBestaaet(n), F = n.toUpperCase(), r = resultat(F), foer = NIV[NIV.indexOf(n) - 1]
  const knap = !ab ? h('button.stor.hvid.tryk', { onclick: () => startProeve(foer.toUpperCase()) }, ikon('laasop', 20), 'Lås op med en prøve') : h('button.stor.hvid.tryk', { onclick: () => startProeve(F) }, ok ? 'Tag niveauprøven igen' : skalOeves(F) ? 'Øv det, du manglede' : 'Tag niveauprøven')
  return h('div.nivkort', { st: `--grund:${FARVER[NIVFARVE[n]][1]}` }, moenster(h('canvas'), NIVFARVE[n]),
    h('div.nt', h('div', { st: 'flex:1;min-width:0' }, h('div.nn', v.n), h('div.nu', v.u)), h('div.nr', ab ? [ring(a / b, 66, 6.5, '#fff'), h('b.rund', { st: `${a}/${b}`.length > 4 ? 'font-size:15px;letter-spacing:-.02em' : '' }, `${a}/${b}`)] : [ring(0, 66, 6.5), ikon('laas', 27)])),
    h('div.ns', !ab ? `Låst. Åbner, når du har bestået niveauprøven i ${niveau(foer).n}.` : ok ? `Bestået med ${r.s} %.` : skalOeves(F) ? `Sidste prøve gav ${r.s} %. Du skal bruge 80.` : `${a} af ${b} emner bestået. Niveauprøven åbner for ${n === 'c' ? 'mestertitlen' : niveau(NIV[NIV.indexOf(n) + 1]).n}.`), knap)
}
const emneRaekke = (id) => {
  const m = modul(id), ab = aaben(id), ok = bestaaet(id), r = resultat(id), p = fremgang(id), dele = [m.lek.length ? `${m.lek.length} lektioner` : '', m.saet.length ? `${m.saet.reduce((a, s) => a + D.saetMap[s].k.length, 0)} ord` : '', m.laes.length ? `${m.laes.length} tekster` : ''].filter(Boolean).join(' og ')
  return h('button.rk.ik', { kl: ab ? '' : 'laast', 'aria-label': ab ? null : `${m.n}, låst`, onclick: () => ab ? pust(() => emneSide(id), { gemBar: true }) : laasArk(id) }, !ab ? h('span.bog', { st: '--omr:var(--fyld2);color:var(--t2)' }, ikon('laas', 19)) : ok ? h('span.bog', { st: `--omr:var(--${m.spor})` }, ikon('ja', 21)) : bog(m.spor), h('span.bred', h('div', { st: 'font-weight:600;white-space:normal;line-height:21px;text-wrap:balance' }, m.n), h('div.lille', { st: 'font-size:15px;line-height:19px' }, ok ? `Bestået${r?.ok ? ` med ${r.s} %` : ' i niveauprøven'}` : dele)), ab && !ok ? h('span', { st: `--omr:var(--${m.spor})` }, ring(p, 28)) : null, ab ? h('span.pil', ikon('frem', 19)) : null)
}
function laasArk(id) {
  tik(); const [t, maal] = laas(id), stor = maal.length === 1
  const a = ark(modul(id).n, h('div', { st: 'display:grid;justify-items:center;text-align:center;gap:12px;padding:6px 6px 4px' }, h('span.laasikon', ikon('laas', 34)), h('p', { st: 'font-size:18px;line-height:25px;text-wrap:balance' }, t), h('p.under', { st: 'font-size:16px;line-height:22px;text-wrap:balance;padding-bottom:8px' }, 'Kan du det allerede, så tag prøven med det samme.'),
    h('button.stor.tryk', { onclick: () => { a.luk(); stor ? startProeve(maal) : aaben(maal) ? startProeve(maal) : laasArk(maal) } }, stor ? 'Tag niveauprøven' : aaben(maal) ? 'Tag prøven' : `Se »${modul(maal).n}«`), !stor && aaben(maal) ? h('button.stor.graa.tryk', { onclick: () => { a.luk(); pust(() => emneSide(maal), { gemBar: true }) } }, 'Gå til emnet') : null))
}
/** ét emne: læringsmålene, det, der hører til, og prøven */
function emneSide(id) {
  const m = modul(id), ok = bestaaet(id), r = resultat(id), oev = skalOeves(id), [art, x] = naesteTrin(id), antal = proeve(id), S = { lek: () => lektionSide(x), saet: () => saetSide(x), laes: () => laesSide(x) }
  const pr = h('div.proevekort', { kl: ok ? 'ok' : '' }, h('span.bog', { st: `--omr:var(--${ok ? 'ja' : m.spor});width:44px;height:44px;border-radius:13px` }, ikon(ok ? 'ja' : 'pokal', 25)), h('div', { st: 'flex:1;min-width:0' }, h('div', { st: 'font-weight:700;font-size:18px' }, ok ? 'Prøven er bestået' : oev ? `Sidste prøve: ${r.s} %` : 'Prøven'), h('div.under', { st: 'font-size:15px;line-height:20px;text-wrap:pretty' }, ok ? (r?.ok ? `Bedste resultat er ${r.s} %.` : 'Den blev klaret i niveauprøven.') : oev ? 'Øv det, du manglede. Så åbner prøven igen.' : `${antal.k.length} spørgsmål. Du består med ${antal.krav} rigtige.`)), h('button.chip.tryk', { st: ok ? null : 'background:var(--omr);color:#fff;font-weight:600', onclick: () => startProeve(id) }, ok ? 'Igen' : oev ? 'Øv' : 'Tag den'))
  const s = side({ titel: m.n, dato: `${niveau(m.niv).n}, ${OMR[m.spor][0].toLowerCase()}`, tilbage, omr: m.spor }, h('p.under', { st: 'font-size:17px;line-height:24px;padding:0 4px 14px' }, m.u), pr,
    m.lek.length ? [h('h2', 'Læringsmål'), h('div.liste', m.lek.map((l, i) => maalRaekke(D.lek.find((y) => y.id === l), i + 1)))] : null,
    m.saet.length ? [h('h2', 'Ord og udtryk'), h('div.liste', m.saet.map(saetRaekke))] : null,
    m.laes.length ? [h('h2', 'Tekster'), h('div.liste', m.laes.map((l, i) => laesRaekke(D.laes.find((y) => y.id === l), i + 1)))] : null)
  return art === 'proeve' ? dok(s, ok ? 'Tag prøven igen' : oev ? 'Øv det, du manglede' : 'Tag prøven', () => startProeve(id)) : dok(s, `${fremgang(id) ? 'Fortsæt' : 'Begynd'}: ${navn(x)}`, () => pust(S[art], { gemBar: true }))
}
const maalRaekke = (l, n) => h('button.rk.ik', { st: 'align-items:flex-start;padding:13px 16px', onclick: () => pust(() => lektionSide(l.id), { gemBar: true }) }, mest(l.id) >= MESTRET ? h('span.bog', { st: `--omr:var(--${l.spor})` }, ikon('ja', 21)) : h('span.bog.rund', { st: 'background:var(--fyld);color:var(--tekst);font:600 16px/1 ui-rounded,-apple-system,system-ui' }, String(n)), h('span.bred', h('div', { st: 'font-weight:600;white-space:normal;line-height:21px' }, l.t), h('div.lille', { st: 'font-size:15px;line-height:20px;white-space:normal;padding-top:2px;text-wrap:pretty' }, l.maal)), h('span', { st: `--omr:var(--${l.spor});padding-top:3px` }, ring(mest(l.id) / 100, 28)))
/** prøven begynder med et ærligt kort: hvor mange, hvad kræver det, og hvad sker der bagefter */
function startProeve(id) {
  tik(); const stor = id.length === 1, nv = stor && id.toLowerCase(); if (!stor && !aaben(id)) return laasArk(id)
  if (skalOeves(id)) return oevMangler(id)
  const { k, krav } = proeve(id), navnet = stor ? `Niveauprøven i ${niveau(nv).n}` : modul(id).n, spor = stor ? NIVFARVE[nv] : modul(id).spor, naeste = stor && NIV[NIV.indexOf(nv) + 1]
  const a = ark(stor ? 'Niveauprøve' : 'Prøve', h('div', { st: `--omr:var(--${spor})` }, h('div', { st: 'text-align:center;padding:2px 6px 16px;font-size:24px;line-height:30px;font-weight:700;letter-spacing:-.018em;text-wrap:balance' }, navnet),
    h('div.liste', [['maal', `${k.length} spørgsmål`, `Du består med ${krav} rigtige.`], ['oeje', 'Ingen hjælp undervejs', 'Svarene og forklaringerne kommer til sidst.'], ['laasop', stor ? (naeste ? `Åbner ${niveau(naeste).n}` : 'Den sidste prøve') : 'Åbner det næste emne', stor ? 'Alle emner på niveauet tæller som bestået.' : 'Går det ikke, øver du det, der manglede, og prøver igen.']].map(([i, t, u]) => h('div.rk.ik', { st: 'min-height:66px' }, h('span.bog', ikon(i, 21)), h('span.bred', { st: 'white-space:normal' }, h('div', { st: 'font-weight:600' }, t), h('div.lille', { st: 'font-size:15px;line-height:19px' }, u))))),
    h('button.stor.tryk', { st: 'margin-top:16px;background:var(--omr)', onclick: () => { tik(); a.luk(); koer(k, { titel: navnet, omr: spor, proeve: { id, krav, navn: navnet }, lukket: opdater, efter: efterProeve }) } }, 'Begynd prøven')))
}
const efterProeve = ({ ok, luk, id }) => ok
  ? h('button.stor.tryk', { onclick: async () => { tik(); luk(); await vent(80); if (nu !== 1) fane(1); await vent(60); const s = stakke[1]; if (id.length === 1) { const nv = NIV[NIV.indexOf(id.toLowerCase()) + 1]; if (nv) M.niv = nv; if (s.s.length > 1) await s.hjem(); vis(1) } else { if (s.s.length > 1) await s.hjem(); vis(1) } } }, 'Videre på vejen')
  : h('button.stor.tryk', { onclick: async () => { luk(); await vent(80); oevMangler(id) } }, 'Øv det, du manglede')
function oevMangler(id) {
  tik(); const stor = id.length === 1, k = svagKoe(id), faerdig = () => { oevet(id) }
  if (!k.length) { faerdig(); return startProeve(id) }
  koer(k, { titel: 'Øv det, du manglede', omr: stor ? null : modul(id).spor, slutTitel: 'Så er du klar igen', lukket: opdater, faerdig, efter: ({ luk }) => h('button.stor.tryk', { onclick: async () => { luk(); await vent(80); startProeve(id) } }, 'Tag prøven igen') })
}
const laesRaekke = (t, n) => lekAaben(t.id) ? h('button.rk.ik', { onclick: () => pust(() => laesSide(t.id), { gemBar: true }) }, L.l[t.id] ? h('span.bog', { st: '--omr:var(--laes)' }, ikon('ja', 21)) : n ? h('span.bog.rund', { st: 'background:var(--fyld);color:var(--tekst);font:600 16px/1 ui-rounded,-apple-system,system-ui' }, String(n)) : bog('laes'), h('span.bred', h('div', { st: 'font-weight:600;white-space:normal;line-height:21px' }, t.t), h('div.en.lille', { st: 'font-size:15px' }, t.u)), h('span.pil', ikon('frem', 19))) : laastRaekke(t.t, t.u, D.hjem[t.id])
const laastRaekke = (t, u, m) => h('button.rk.ik.laast', { 'aria-label': `${t}, låst`, onclick: () => laasArk(m) }, h('span.bog', { st: '--omr:var(--fyld2);color:var(--t2)' }, ikon('laas', 19)), h('span.bred', h('div', { st: 'font-weight:600;white-space:normal;line-height:21px' }, t), h('div.en.lille', { st: 'font-size:15px' }, u)))
const lekRaekke = (l, n) => lekAaben(l.id) ? h('button.rk', { kl: 'ik', onclick: () => pust(() => lektionSide(l.id), { gemBar: true }) }, L.l[l.id] ? h('span.bog', { st: `--omr:var(--${l.spor})` }, ikon('ja', 21)) : n ? h('span.bog.rund', { st: 'background:var(--fyld);color:var(--tekst);font:600 16px/1 ui-rounded,-apple-system,system-ui' }, String(n)) : bog(l.spor), h('span.bred', h('div', { st: 'font-weight:600;white-space:normal;line-height:21px' }, l.t), h('div', ar(l.ar, { s: 19 }))), h('span.pil', ikon('frem', 19))) : laastRaekke(l.t, OMR[l.spor][0], D.hjem[l.id])
function ordRaekke(id) { const k = D.kort[id], [, p] = ordStatus(id); return h('button.rk', { st: 'min-height:62px', onclick: () => { tik(); ordArk(id) } }, h('span', { st: `--omr:var(--${k.o});width:9px;height:9px;border-radius:50%;flex:none;background:${p ? `color-mix(in srgb,var(--omr) ${Math.round(30 + p * 70)}%,var(--fyld))` : 'var(--fyld2)'}` }), h('span.bred', { st: 'font-size:16px;line-height:21px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden' }, k.d), ar(k.a.length > 34 ? k.a.slice(0, 33) + '…' : k.a, { s: 23, kl: 'en' })) }
const saetRaekke = (id) => { const x = D.saetMap[id], n = x.k.filter((i) => L.k[i]).length; return h('button.rk', { onclick: () => pust(() => saetSide(id)) }, h('span.bred', h('div', { st: 'font-weight:600' }, x.n), h('div.lille', { st: 'font-size:15px' }, `${x.k.length} ord${n ? `, ${n} i gang` : ''}`)), h('span', { st: `--omr:var(--${x.o})` }, ring(n / x.k.length, 28)), h('span.pil', ikon('frem', 19))) }
function saetSide(id) {
  const s = D.saet.find((x) => x.id === id), t = dagNr()
  const oev = () => { const nye = s.k.filter((i) => !L.k[i]).slice(0, 7).map((i) => ({ id: i, m: 'ny' })), g = bland(s.k.filter((i) => L.k[i])).sort((a, b) => husk(t - L.k[a][2], L.k[a][0]) - husk(t - L.k[b][2], L.k[b][0])).slice(0, nye.length ? 6 : 14).map((i) => ({ id: i, m: ['ar', 'da', 'hul', 'mc'][Math.floor(Math.random() * 4)] })), k = []; while (g.length || nye.length) { if (g.length) k.push(g.shift()); if (nye.length) k.push(nye.shift()) } koer(k, { titel: s.n, omr: s.o, lukket: opdater }) }
  return side({ titel: s.n, tilbage, omr: s.o }, h('button.stor.tryk', { st: 'background:var(--omr);margin-bottom:16px', onclick: () => { tik(); oev() } }, 'Øv sættet'), h('div.liste', s.k.map(ordRaekke)))
}
function blokke(l) {
  return l.b.map((b) => {
    if (b.k === 'p') return h('div.blok', h('p', tx(b.t, kildeArk)))
    if (b.k === 'h') return h('h2', { st: 'padding:18px 4px 2px' }, b.t)
    if (b.k === 'matn') return h('div', { st: 'padding:8px 0' }, h('div.matn', ar(b.a), h('div.da', tx(b.d)), kildeChip(b.r, b.a)))
    if (b.k === 'ex') return h('div', { st: 'padding:8px 0' }, h('div.kort.eks', ar(b.a), h('div.da', b.d), b.n ? h('div.no' + arab(b.n), tx(b.n, kildeArk)) : null, kildeChip(b.r, b.a)))
    if (b.k === 'tab') return h('div', { st: 'padding:8px 0' }, h('div.tabel', h('table', h('thead', h('tr', b.h.map((x) => h('th', tx(x))))), h('tbody', b.r.map((r) => h('tr', r.map((c) => h('td', /[\u0621-\u064a\u064b-\u0652]/.test(c) && !/[a-zæøå]{3}/i.test(c) ? ar(c) : tx(c)))))))))
    if (b.k === 'irab') return irabBlok(b)
  })
}
/** tryk på et ord, og se dets iʿrāb */
function irabBlok(b) {
  const svar = h('div.svar', h('span.under', 'Tryk på et ord')), kn = b.l.map(([w, i]) => h('button.o.ar', { lang: 'ar', 'aria-pressed': 'false', onclick: (e) => { tik(); kn.forEach((k) => k.setAttribute('aria-pressed', String(k === e.currentTarget))); const n = ar(i); svar.replaceChildren(n); flyt(n, { opacity: 0, transform: 'translate3d(0,8px,0)' }, { opacity: 1, transform: 'none' }, { k: 380, d: 30 }) } }, Z(w)))
  return h('div', { st: 'padding:8px 0' }, h('div.kort.irab', h('div.lille', { st: 'text-align:center;font-size:15px;padding-bottom:8px' }, 'Iʿrāb ord for ord'), h('div.saet', kn), h('div.under', { st: 'text-align:center;font-size:16px;padding-top:4px' }, b.d), svar, h('div', { st: 'text-align:center' }, kildeChip(b.r, b.a))))
}
function lektionSide(id) {
  const l = D.lek.find((x) => x.id === id), a = D.lek.filter((x) => x.spor === l.spor), n = a.indexOf(l) + 1
  const oev = () => { const k = L.l[l.id] ? maalOpg(l.id, 8) : l.o.filter((o) => (o.s || 1) < 3).map((o) => ({ id: o.id, m: 'opg' })); l.k.filter((i) => !L.k[i]).forEach((i, j) => k.splice(Math.min(k.length, 2 + j * 3), 0, { id: i, m: 'ny' })); koer(k, { titel: l.t, omr: l.spor, slutTitel: 'Lektionen er klaret', faerdig: ({ p }) => lektionKlar(l.id, p), lukket: opdater, efter: ({ luk }) => { const m = naesteLek(l.spor); return m && m !== l ? h('button.stor.tryk', { onclick: async () => { tik(); luk(); await vent(60); const s = stakke[nu]; const p = lektionSide(m.id); p.byg = () => lektionSide(m.id); s.push(p, { gemBar: true }) } }, `Næste: ${m.t}`) : null } }) }
  const s = side({ titel: l.t, dato: `${OMR[l.spor][0]}, lektion ${n} af ${a.length}`, tilbage, omr: l.spor, hoejre: flagKnap(l.id) }, ar(l.ar, { s: 30, st: '' }), h('div', { st: 'padding:8px 4px 10px' }, maalLinje(l.id)), blokke(l), D.dyb[l.id] ? h('button.uddyb.som', { onclick: () => { tik(); uddybArk(l.id) } }, h('span.uh', ikon('paere', 21), h('span', 'Forklar det på en anden måde'), h('span.pil', ikon('frem', 19)))) : null, h('div', { st: 'height:12px' }))
  s.krop.children[1].style.cssText += ';display:block;padding:0 4px'
  return dok(s, L.l[l.id] ? 'Øv dig igen' : `Øv dig: ${l.o.filter((o) => (o.s || 1) < 3).length} opgaver`, oev)
}
/** den faste knap i bunden af en lektion og et læsestykke */
function dok(s, t, paa) {
  s.rul.style.paddingBottom = 'calc(var(--sab) + 110px)'
  s.append(h('div', { st: 'position:absolute;z-index:4;left:0;right:0;bottom:0;padding:26px 16px calc(max(var(--sab),12px) + 6px);background:linear-gradient(transparent,var(--bg) 46%)' }, h('button.stor.tryk', { st: 'background:var(--omr);max-width:648px;margin:0 auto', onclick: () => { tik(); paa() } }, t)))
  return s
}
function laesSide(id) {
  const t = D.laes.find((x) => x.id === id), glose = (w, g) => ark('Ordet', [h('div', { st: 'text-align:center;padding:4px 0 14px;--omr:var(--laes)' }, ar(w.replace(/[،.؛:!؟?«»()"]/g, ''), { s: 44 }), h('div', { st: 'font-size:20px;line-height:26px;font-weight:600;text-wrap:balance' }, tx(g[0])), g[1] ? h('p.under', { st: 'font-size:17px;line-height:1.5;padding-top:8px;text-wrap:pretty' }, tx(g[1], kildeArk)) : null)])
  const led = (x) => {
    const da = h('div.da', { hidden: true }, x.d), vis = h('button.kilde.tryk', { 'aria-expanded': 'false', onclick: () => { tik(); da.hidden = !da.hidden; vis.textContent = da.hidden ? 'Vis dansk' : 'Skjul dansk'; vis.setAttribute('aria-expanded', String(!da.hidden)); if (!da.hidden) flyt(da, { opacity: 0 }, { opacity: 1 }, { varighed: 220 }) } }, 'Vis dansk')
    const hoer = harStemme() && !erKoran(x.r) ? h('button.kilde.tryk', { onclick: (e) => { tik(); laesOp(x.a, e.currentTarget) } }, ikon('lyd', 16), 'Hør') : null
    return h('div', { st: 'padding:8px 0' }, h('div.matn.laest', h('span.ar', { lang: 'ar', dir: 'rtl' }, x.a.split(' ').flatMap((w, i) => [x.g[i] ? h('button.glose', { onclick: () => { tik(); glose(w, x.g[i]) } }, Z(w)) : Z(w), ' '])), da, h('div', { st: 'display:flex;gap:8px;flex-wrap:wrap' }, vis, hoer, kildeChip(x.r, x.a))))
  }
  const liste = h('div', t.s.map(led)), oev = () => koer(t.o.map((o) => ({ id: o.id, m: 'opg' })), { titel: t.t, omr: 'laes', slutTitel: 'Stykket er læst', faerdig: ({ p }) => lektionKlar(t.id, p), lukket: opdater, efter: ({ luk }) => { const m = naesteLaes(); return m && m !== t ? h('button.stor.tryk', { onclick: async () => { tik(); luk(); await vent(60); const p = laesSide(m.id); p.byg = () => laesSide(m.id); stakke[nu].push(p, { gemBar: true }) } }, `Næste: ${m.t}`) : null } })
  return dok(side({ titel: t.t, dato: t.u, tilbage, omr: 'laes', hoejre: flagKnap(t.id) }, h('p.under', { st: 'font-size:17px;line-height:24px;padding:0 4px 14px' }, tx(t.i)), segment([[0, 'Med vokaler'], [1, 'Uden vokaler']], 0, (v) => liste.classList.toggle('uden', !!v), 'Vokaler'), h('div', { st: 'height:6px' }), liste), L.l[t.id] ? 'Svar igen' : `Forstod du det? ${t.o.length} spørgsmål`, oev)
}

// ---------- træn
async function medData(n, navn) { if (D[n]) return true; try { D[n] = await hentFil(navn || n); return true } catch { toast('Kunne ikke hentes. Prøv igen med net.'); return false } }
const drille = () => Object.entries(L.k).filter(([i, k]) => D.kort[i] && (k[5] >= 2 || (k[5] >= 1 && k[0] < 6))).sort((a, b) => b[1][5] - a[1][5] || a[1][0] - b[1][0]).map((x) => x[0])
function traen() {
  const dr = drille(), start = (k, o) => { tik(); koer(k, { ...o, lukket: opdater }) }
  const r = (ik, omr, t, u, paa, fra) => h('button.rk.ik', { onclick: paa, disabled: fra, st: fra ? 'opacity:.45' : null }, h('span.bog', { st: `--omr:var(--${omr})` }, typeof ik === 'string' && ik.length < 3 ? h('span', ik) : ikon(ik, 21)), h('span.bred', h('div.en', { st: 'font-weight:600' }, t), h('div.lille', { st: 'font-size:15px;line-height:19px' }, u)), h('span.pil', ikon('frem', 19)))
  const nv = NIV.indexOf(mitNiveau()) + 1, drill = async (art, titel) => { if (!await medData('drill')) return; const l = D.drill[art].filter((x) => (x.v || 1) <= nv), sv = bland(l).sort((a, b) => (b.v || 1) - (a.v || 1)), k = bland([...sv.slice(0, 7), ...bland(l)].filter((x, i, a) => a.indexOf(x) === i).slice(0, 12)); start(k.map((x) => ({ ...drillOp(art, x), maerke: 'drill:' + art })), { titel, omr: art === 'endelse' || art === 'grund' ? 'nahw' : 'sarf' }) }
  /** øvelsen åbner, når emnet er bestået */
  const l = (krav, ...a) => krav && !bestaaet(krav) ? h('button.rk.ik.laast', { 'aria-label': `${a[2]}, låst`, onclick: () => { tik(); const x = ark(a[2], h('div', { st: 'display:grid;justify-items:center;text-align:center;gap:12px;padding:6px 6px 4px' }, h('span.laasikon', ikon('laas', 34)), h('p', { st: 'font-size:18px;line-height:25px;text-wrap:balance;padding-bottom:8px' }, `Åbner, når du har bestået prøven i »${modul(krav).n}«.`), h('button.stor.tryk', { onclick: () => { x.luk(); aaben(krav) ? pust(() => emneSide(krav), { gemBar: true }) : laasArk(krav) } }, 'Gå til emnet'))) } }, h('span.bog', { st: '--omr:var(--fyld2);color:var(--t2)' }, ikon('laas', 19)), h('span.bred', h('div.en', { st: 'font-weight:600' }, a[2]), h('div.lille', { st: 'font-size:15px;line-height:19px' }, `Åbner med »${modul(krav).n}«`))) : r(...a)
  return side({ titel: 'Træn', ekstra: pointChip() },
    dr.length ? h('button.kort.tryk', { st: 'display:flex;align-items:center;gap:14px;width:100%;margin-bottom:14px', onclick: () => start(dr.slice(0, 15).map((id) => ({ id, m: ['ar', 'da', 'mc', 'hul'][Math.floor(Math.random() * 4)] })), { titel: 'Drillepinde' }) }, h('span.bog', { st: '--omr:var(--snak);width:42px;height:42px;border-radius:12px' }, ikon('igen', 24)), h('span', { st: 'flex:1' }, h('h3', 'Drillepinde'), h('span.under', dr.length === 1 ? '1 ord, du bliver ved med at glemme' : `${dr.length} ord, du bliver ved med at glemme`)), h('span.pil', ikon('frem', 20))) : null,
    h('h2', { st: dr.length ? '' : 'padding-top:6px' }, 'Læs og byg'), h('div.liste',
      l('a2', 'oeje', 'ord', 'Læs uden vokaler', 'Sæt selv endelserne, og se så facit', () => start(udenVokaler(), { titel: 'Læs uden vokaler', udenGentag: true })),
      r('bogmaerke', 'snak', 'Byg sætningen', 'Fra dansk til arabisk, ord for ord', () => start(bygSaet(), { titel: 'Byg sætningen' })),
      harStemme() ? r('lyd', 'bro', 'Lyt', 'Hør ordet, og find betydningen', () => start(bland(kendte()).slice(0, 12).map((id) => ({ id, m: 'lyt' })), { titel: 'Lyt' })) : null),
    h('h2', 'Sarf'), h('div.liste', r('ج', 'sarf', 'Find roden', 'Ord fra Koranen', () => drill('rod', 'Find roden')), l('a3', 'ف', 'sarf', 'Hvilken form?', 'Form I til X i Koranen', () => drill('form', 'Hvilken form?')), l('a3', 'ي', 'sarf', 'Bøj verbet', 'Tabeller og øvelser', () => pust(verbSide))),
    h('h2', 'Nahw'), h('div.liste', l('a1', 'ـُ', 'nahw', 'Sæt endelsen', 'Hvilken vokal skal ordet have?', () => drill('endelse', 'Sæt endelsen')), l('a2', '؟', 'nahw', 'Hvorfor den endelse?', 'Find det, der styrer ordet', () => drill('grund', 'Hvorfor den endelse?'))))
}
const kendte = () => { const a = Object.keys(L.k).filter((i) => D.kort[i]); return a.length >= 12 ? a : [...a, ...naesteNye(14)] }
const udenVokaler = () => bland(Object.values(D.kort).filter((k) => !erKoran(k.r) && !/…/.test(k.x) && k.x.split(' ').length >= 4 && k.x.split(' ').length <= 14)).slice(0, 8).map((k) => ({ k: 'laes', a: k.x, d: k.y, r: k.r, maerke: 'laes' }))
const bygSaet = () => bland(Object.entries(D.kort).filter(([, k]) => !erKoran(k.r) && !/…/.test(k.x) && k.x.split(' ').length >= 3 && k.x.split(' ').length <= 7)).slice(0, 10).map(([, k]) => ({ k: 'ord', q: k.y, a: rens(k.x), f: k.n, r: k.r, maerke: 'byg' }))
function verbSide() {
  const krop = h('div', h('div.tom', 'Henter verberne …')), s = side({ titel: 'Bøj verbet', tilbage, omr: 'sarf' }, krop)
  medData('sarf').then((ok) => { if (!ok) { krop.replaceChildren(h('div.tom', 'Der er ingen forbindelse lige nu.')); return } krop.replaceChildren(h('button.stor.tryk', { st: 'background:var(--omr);margin-bottom:16px', onclick: () => { tik(); koer(oevelser(D.sarf), { titel: 'Bøj verbet', omr: 'sarf', lukket: opdater, udenGentag: false }) } }, 'Øv 12 former'), ...D.sarf.grupper.map((g) => [h('h2', g.n), h('div.liste', g.v.map((v) => h('button.rk', { onclick: () => pust(() => verbTabel(v)) }, h('span.bred', v.d), ar(v.a, { s: 24 }), h('span.pil', ikon('frem', 19)))))]).flat()) }); return s
}
function verbTabel(v) { return side({ midt: v.a, tilbage, omr: 'sarf', udenStor: true }, tabel(v), h('div', { st: 'height:16px' }), h('button.stor.tryk', { st: 'background:var(--omr)', onclick: () => { tik(); koer(oevelser(D.sarf, 8, v), { titel: v.d, omr: 'sarf', lukket: opdater }) } }, 'Øv dette verbum')) }

// ---------- mig
function mig() {
  const t = dagNr(), n = stribe(), k = Object.entries(L.k).filter(([i]) => D.kort[i] || D.opg[i]), fast = k.filter(([, x]) => x[0] >= 21).length, tid = Object.values(L.d).reduce((a, d) => a + d[2], 0), fl = Object.keys(L.f).filter(erFlag)
  const uger = 17, start = t - ((new Date().getDay() + 6) % 7) - (uger - 1) * 7, varme = h('div.varme', { role: 'img', 'aria-label': 'Dage, du har trænet' }, Array.from({ length: uger * 7 }, (_, i) => { const m = start + i > t ? -1 : L.d[iso(start + i)]?.[0] || 0; return h('i', { kl: m < 1 ? '' : m < 15 ? 'n1' : m < 45 ? 'n2' : 'n3', st: m < 0 ? 'opacity:.35' : null }) }))
  const omr = ['ord', 'bro', 'fiqh', 'snak'].map((o) => { const a = D.saet.filter((s) => s.o === o).flatMap((s) => s.k), g = a.filter((i) => L.k[i]).length, f = a.filter((i) => L.k[i]?.[0] >= 21).length; return [o, f, g, a.length] })
  const sy = h('span.lille', { st: 'font-size:15px' }), visSy = (x) => { sy.textContent = x.igang ? 'Gemmer …' : x.fejl || (x.sidst ? `Gemt i skyen ${tidSiden(x.sidst)}` : 'Gemmes i skyen efter første træning') }; visSy(syncTilstand)
  const s = side({ titel: 'Mig' },
    h('div.tal3', { st: 'margin:0' }, [[tal(point()), 'point'], [n, n === 1 ? 'dag i træk' : 'dage i træk'], [mestrede(), mestrede() === 1 ? 'mål mestret' : 'mål mestret']].map(([a, b]) => h('div', h('b.rund', String(a)), b))),
    h('div.kort', { st: 'margin-top:12px' }, varme),
    h('h2', 'Dit niveau'), h('div.liste', NIV.map((x) => { const [a, b] = emneTal(x), ab = niveauAaben(x), ok = niveauBestaaet(x); return h('button.rk.ik', { kl: ab ? '' : 'laast', onclick: () => { M.niv = x; fane(1); vis(1) } }, h('span.bog', { st: ab ? `--omr:var(--${NIVFARVE[x]})` : '--omr:var(--fyld2);color:var(--t2)' }, ikon(ab ? (ok ? 'ja' : 'pokal') : 'laas', 20)), h('span.bred', h('div', { st: 'font-weight:600' }, niveau(x).n), h('div.lille', { st: 'font-size:15px' }, ok ? `Bestået med ${resultat(x.toUpperCase()).s} %` : ab ? `${a} af ${b} emner bestået` : 'Låst')), h('span.pil', ikon('frem', 19))) })),
    h('h2', 'Sådan sidder ordene'), h('div.kort', { st: 'display:grid;gap:15px' }, omr.map(([o, f, g, a]) => h('div', { st: `--omr:var(--${o})` }, h('div', { st: 'display:flex;justify-content:space-between;padding-bottom:7px;font-size:16px' }, h('span', { st: 'font-weight:600' }, OMR[o][0]), h('span.under', `${f} fast, ${g - f} i gang`)), h('div.bj', { st: 'position:relative' }, h('i', { st: `position:absolute;inset:0;opacity:.35;transform:scaleX(${g / a})` }), h('i', { st: `position:absolute;inset:0;transform:scaleX(${f / a})` })))), h('p.lille', '»Fast« betyder, at du efter beregningen stadig kan det om tre uger.')),
    h('h2', 'Din mestring'), h('div.kort', { st: 'display:grid;gap:15px' }, ['nahw', 'sarf', 'balagha', 'fiqh', 'laes'].map((x) => { const a = x === 'laes' ? D.laes : D.lek.filter((l) => l.spor === x); if (!a.length) return null; const p = Math.round(a.reduce((q, l) => q + (x === 'laes' ? (L.l[l.id] ? L.l[l.id].s : 0) : mest(l.id)), 0) / a.length); return h('div', { st: `--omr:var(--${x})` }, h('div', { st: 'display:flex;justify-content:space-between;padding-bottom:7px;font-size:16px' }, h('span', { st: 'font-weight:600' }, x === 'fiqh' ? 'Partikler i fiqh' : OMR[x][0]), h('span.under.rund', `${p} af 100`)), bjaelke(p / 100, x)) }), h('p.lille', 'Hvert læringsmål går fra 0 til 100. Rigtige svar løfter det, svære opgaver løfter mest, og et forkert svar trækker ned. Fra 80 er målet mestret.')),
    h('h2', 'Til sheikhen'), h('div.liste', h('button.rk.ik', { onclick: () => pust(sheikhSide) }, h('span.bog', { st: '--omr:var(--snak)' }, ikon('flagf', 20)), h('span.bred', h('div', { st: 'font-weight:600' }, 'Min liste'), h('div.lille', { st: 'font-size:15px' }, fl.length ? `${fl.length} ting at spørge om` : 'Sæt flag på det, du er i tvivl om')), h('span.pil', ikon('frem', 19)))),
    h('h2', 'Daglig besked'), beskedKort(),
    h('h2', 'Udseende'), h('div.liste', h('div.rk', { st: 'display:grid;gap:10px;padding:14px 16px' }, h('div', { st: 'display:flex;justify-content:space-between;align-items:center' }, h('span', 'Arabisk tekst'), ar('الْعَرَبِيَّةُ', { s: 28 })), segment([[.88, 'Lille'], [1, 'Normal'], [1.14, 'Stor'], [1.3, 'Størst']], L.i.sk, (v) => { indstil({ sk: v }); udseende() }, 'Tekststørrelse')), kontakt(L.i.vok, (v) => { indstil({ vok: v }); udseende() }, h('span.bred', 'Farvede vokaler'))),
    h('h2', 'Din fremgang'), h('div.liste', h('button.rk', { onclick: () => { tik(); sync(true) } }, h('span.bred', h('div', 'Kopi i skyen'), sy), h('span', { st: 'color:var(--tint)' }, ikon('igen', 22))), h('button.rk', { onclick: () => { tik(); kodeArk() } }, h('span.bred', 'Din kode og andre enheder'), h('span.pil', ikon('frem', 19)))),
    h('h2', 'Om indholdet'), h('div.liste', h('button.rk', { onclick: () => pust(kilderSide) }, h('span.bred', 'Kilder'), h('span.v', String(Object.keys(D.kilder.bog).length + Object.keys(D.kilder.had).length + 1)), h('span.pil', ikon('frem', 19))), h('button.rk', { onclick: () => { tik(); omArk() } }, h('span.bred', 'Sådan er det kontrolleret'), h('span.pil', ikon('frem', 19)))), h('div', { st: 'height:20px' }))
  const af = paaSync((x) => { if (!s.isConnected && s.varVist) { af(); return } s.varVist = true; visSy(x) }); return s
}
const tidSiden = (t) => { const m = Math.round((Date.now() - t) / 6e4); return m < 1 ? 'lige nu' : m < 60 ? `for ${m} min siden` : m < 1440 ? `for ${Math.round(m / 60)} timer siden` : `for ${Math.round(m / 1440)} dage siden` }
function udseende() { document.documentElement.style.setProperty('--ar', L.i.sk); document.documentElement.classList.toggle('enfarvet', !L.i.vok) }
function sheikhSide() {
  const ids = Object.keys(L.f).filter(erFlag).sort((a, b) => L.f[b].t - L.f[a].t), tekst = () => 'Spørgsmål til næste time:\n\n' + ids.map((i, n) => { const k = D.kort[i], o = D.opg[i], l = [...D.lek, ...D.laes].find((x) => x.id === i); return `${n + 1}. ` + (k ? `${k.a} (${k.d})\n${rens(k.x)}\n${refNavn(k.r)}` : o ? `${o.q}\n${rens(o.a || '')}\n${o.r ? refNavn(o.r) : ''}` : l ? (l.ar ? `Lektion: ${l.t} (${l.ar})` : `Læsestykke: ${l.t} (${l.u})`) : i) }).join('\n\n')
  const rk = (i) => { const k = D.kort[i], o = D.opg[i], l = [...D.lek, ...D.laes].find((x) => x.id === i); return h('div.rk', { st: 'align-items:flex-start;padding:14px 16px' }, h('span.bred', { st: 'white-space:normal' }, k ? [ar(k.a, { s: 26 }), h('div.under', k.d)] : o ? [h('div', { st: 'font-weight:600' }, tx(o.q)), o.a ? ar(o.a, { s: 24 }) : null] : l ? [h('div', { st: 'font-weight:600' }, l.t), l.ar ? ar(l.ar, { s: 24 }) : h('div.under', l.u)] : i), h('button.rundknap', { 'aria-label': 'Fjern', st: 'box-shadow:none;background:var(--fyld);width:36px;height:36px', onclick: (e) => { flag(i); tik(); const r = e.currentTarget.closest('.rk'); flyt(r, { opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translate3d(-40%,0,0)' }, { varighed: 200 }).then(() => r.remove()) } }, ikon('luk', 18))) }
  return side({ titel: 'Til sheikhen', tilbage, omr: 'snak' }, ids.length ? [h('button.stor.tryk', { st: 'margin-bottom:16px', onclick: async () => { tik(); const t = tekst(); try { if (navigator.share) await navigator.share({ text: t }); else { await navigator.clipboard.writeText(t); toast('Listen er kopieret') } } catch { } } }, 'Del listen', ikon('del', 21)), h('div.liste', ids.map(rk))] : h('div.tom', 'Listen er tom. Tryk på flaget ved et ord eller en opgave, når du vil spørge din sheikh om det.'))
}
function kilderSide() {
  const b = Object.entries(D.kilder.bog), hd = Object.entries(D.kilder.had)
  const r = (a, t, u) => h('div.rk', { st: 'min-height:70px;padding:11px 16px' }, h('span.bred', { st: 'white-space:normal' }, h('div', { st: 'font-weight:600' }, t), h('div.lille', { st: 'font-size:14px' }, u)), ar(a, { s: 21 }))
  return side({ titel: 'Kilder', tilbage }, h('h2', { st: 'padding-top:4px' }, 'Koranen og hadith'), h('div.liste', r('الْقُرْآنُ الْكَرِيمُ', 'Koranen', 'Tanzils tekst. Rod og form efter Quranic Arabic Corpus.'), hd.map(([, x]) => r(x[1], x[0], `${x[2]}, d. ${x[3]} h.`))), h('h2', 'Bøger'), h('div.liste', b.map(([, x]) => r(x[1], x[0], `${x[2]}, d. ${x[3]} h. ${x[4][0].toUpperCase()}${x[4].slice(1)}`))), h('p.fod', 'Tryk på kilden ved et ord for at se sidetallet og slå det op.'))
}
function omArk() {
  const [q, hd, bg] = D.kilder.antal, tal = (n) => n.toLocaleString('da-DK'), egne = Object.values(D.kort).filter((x) => x.r === 'own').length
  ark('Sådan er det kontrolleret', h('div.blok', { st: 'display:grid;gap:12px' }, [`${tal(q + hd + bg)} citater i ord, lektioner og læsestykker er slået op i kilden af et program: ${tal(q)} steder i Koranen, ${tal(hd)} i hadith og ${tal(bg)} i de lærdes bøger. Ordlyden skal stå på det vers, det nummer eller den side, der er angivet. Ellers kommer det ikke med.`, `${egne} sætninger er øvesætninger, mest fra hverdagen. De er skrevet til appen og mærket »Øvesætning«. Små eksempler i forklaringerne er også skrevet til appen.`, 'Bøgerne ligger uden vokaltegn. Dem har Claude sat på. Hvor der findes en udgave med vokaler, er de sammenlignet med den.', 'Danske betydninger, forklaringer og opgaver er også skrevet af Claude, og ingen lærd har læst dem igennem. Siger din sheikh noget andet, så følg ham, og sæt flag på stedet.'].map((t) => h('p', { st: 'font-size:17px;line-height:1.5' }, t))))
}
function kodeArk() {
  const inp = h('input', { 'aria-label': 'Kode fra din anden enhed', placeholder: 'XXXX-XXXX-XXXX-XXXX', autocapitalize: 'characters', autocomplete: 'off', autocorrect: 'off', spellcheck: 'false', st: 'width:100%;height:52px;border-radius:18px;background:var(--kort);padding:0 16px;font:600 18px ui-monospace,Menlo,monospace;text-align:center' }), fejl = h('p.fod', { st: 'color:var(--nej);min-height:26px', role: 'alert' })
  const a = ark('Din kode', [h('p.under', { st: 'padding:0 4px 12px;font-size:16px;line-height:22px' }, 'Koden er nøglen til din fremgang. Gem den i dine noter. Skriv den på en ny telefon eller på computeren, så følges de ad.'), h('button.kort.tryk', { st: 'width:100%;text-align:center;font:700 21px ui-monospace,Menlo,monospace', onclick: async () => { tik(); try { await navigator.clipboard.writeText(visKode()); toast('Koden er kopieret') } catch { toast('Kunne ikke kopiere') } } }, visKode(), h('div.lille', { st: 'font-family:-apple-system,system-ui;font-weight:500;padding-top:6px' }, 'Tryk for at kopiere')), h('h2', { st: 'font-size:20px' }, 'Har du en kode i forvejen?'), inp, fejl, h('button.stor.tryk', { onclick: async (e) => { const b = e.currentTarget; tik(); b.disabled = true; fejl.textContent = ''; try { await brugKode(inp.value); adresse(); toast('Din fremgang er hentet'); a.luk(); udseende(); opdater() } catch (x) { fejl.textContent = /fetch|load/i.test(x.message) ? 'Der er ingen forbindelse.' : x.message } b.disabled = false } }, 'Hent min fremgang')])
}
// ---------- daglig besked
krog.koe = () => { const t = dagNr(); return Array.from({ length: 14 }, (_, i) => { const id = dagensOrd(t + i), k = D.kort[id], n = Object.values(L.k).filter((x) => x[3] <= t + i).length; return { d: iso(t + i), t: `Dagens ord: ${k.a}`, b: `${k.d}. ${n > 5 ? `${Math.min(n, 99)} ord venter på at blive genopfrisket.` : 'Ti minutter er nok i dag.'}` } }) }
const b64 = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0))
async function slaaTil() {
  if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) { if (IOS && !INST) installer(); else toast('Beskeder virker ikke i denne browser'); return false }
  const p = await Notification.requestPermission(); if (p !== 'granted') { toast('Tillad meddelelser i Indstillinger for at få beskeden'); return false }
  try {
    const reg = await navigator.serviceWorker.ready, { noegle } = await kald({ op: 'noegle' }); let s = await reg.pushManager.getSubscription(); if (!s) s = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64(noegle) })
    await kald({ op: 'push', kode: M.kode, sub: s.toJSON(), tid: L.i.tid, tz: Intl.DateTimeFormat().resolvedOptions().timeZone, koe: krog.koe() }); M.besked = s.endpoint; gemM(); return true
  } catch { toast('Det lykkedes ikke. Prøv igen med net.'); return false }
}
async function slaaFra() { try { const s = await (await navigator.serviceWorker.ready).pushManager.getSubscription(); if (M.besked) await kald({ op: 'pushfra', kode: M.kode, endpoint: M.besked }); await s?.unsubscribe() } catch { } M.besked = ''; gemM(); return true }
function beskedKort() {
  const tid = h('input', { type: 'time', value: L.i.tid, 'aria-label': 'Tidspunkt', st: 'font-size:17px;background:var(--fyld);border-radius:12px;padding:7px 12px;min-width:84px;text-align:center', onchange: async () => { if (!/^\d\d:\d\d$/.test(tid.value)) return; indstil({ tid: tid.value }); if (M.besked) { await slaaTil() && toast(`Beskeden kommer kl. ${tid.value}`) } } })
  const mere = h('div', { hidden: !M.besked }, h('button.rk', { onclick: async () => { tik(); try { const k = D.kort[dagensOrd()], r = await kald({ op: 'proev', kode: M.kode, endpoint: M.besked, t: `Dagens ord: ${k.a}`, b: k.d }); toast(r.sendt ? 'Beskeden er på vej' : 'Telefonen tog ikke imod beskeden') } catch { toast('Der er ingen forbindelse') } } }, h('span.bred', { st: 'color:var(--tint)' }, 'Send en prøve')))
  return [h('div.liste', kontakt(!!M.besked, async (v) => { const ok = v ? await slaaTil() : await slaaFra(); if (ok !== false) { mere.hidden = !v; if (v) toast(`Beskeden kommer kl. ${L.i.tid}`) } return ok }, h('span.bred', 'Mind mig om det hver dag')), h('div.rk', h('span.bred', 'Tidspunkt'), tid), mere), h('p.fod', 'Du får dagens ord på låseskærmen. Har du allerede trænet, er der stille.')]
}
/** koden i adressen skal altid være den, der er i brug (kun i Safari, se index.html) */
const adresse = () => { if (IOS && !INST) history.replaceState(null, '', '#k=' + M.kode) }
async function medbragt(k) {
  const hent = async () => { const ok = await arv(k); adresse(); udseende(); opdater(); if (ok) toast('Din fremgang er fulgt med') }
  if (INST) return hent()
  const a = ark('Har du brugt appen før?', [h('p.under', { st: 'padding:0 4px 18px;font-size:17px;line-height:24px' }, 'Linket har en fremgang med fra en anden browser. Er den din, fortsætter du, hvor du slap.'), h('div', { st: 'display:grid;gap:10px' }, h('button.stor.tryk', { onclick: () => { tik(); a.luk(); hent() } }, 'Ja, hent min fremgang'), h('button.stor.graa.tryk', { onclick: () => { tik(); a.luk() } }, 'Nej, begynd forfra'))])
}
function installer() {
  tik(); const trin = [['del', 'Åbn siden i Safari, og tryk på Del. På nyere iPhones ligger Del under de tre prikker.'], ['plus', 'Rul ned, og vælg »Føj til hjemmeskærm«.'], ['ja', 'Lad den åbne som webapp, og tryk »Tilføj«.']]
  ark('Læg den på hjemmeskærmen', [h('div.liste', trin.map(([i, t], n) => h('div.rk.ik', { st: 'min-height:74px' }, h('span.bog', { st: '--omr:var(--tint)' }, ikon(i, 22)), h('span.bred', { st: 'white-space:normal;line-height:22px' }, t)))), h('p.fod', { st: 'padding:12px 6px' }, 'Åbn den bagefter fra ikonet, og slå den daglige besked til under Mig. Din fremgang følger med. Gør den ikke det, henter du den med koden under Mig.')])
}

// ---------- start
udseende()
try { await indlaes() } catch (e) { app.append(h('div.tom', { st: 'position:absolute;inset:35% 20px auto' }, 'Indholdet kunne ikke hentes. Tjek forbindelsen, og åbn appen igen.')); throw e }
vis(0); stakke[0].rod.classList.add('til'); document.documentElement.classList.add('klar')
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { if (!lukOeverste() && !document.querySelector('.fuld')) tilbage() } })
document.addEventListener('touchstart', () => { }, { passive: true }); document.addEventListener('gesturestart', (e) => e.preventDefault())
let sidsteDag = dagNr(); document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { if (dagNr() !== sidsteDag) { sidsteDag = dagNr(); opdater() } navigator.clearAppBadge?.().catch(() => { }); friske() } })
const rolig = () => !document.querySelector('.fuld,.ark') && stakke[nu].s.length < 2, friske = () => hentNyt().then((ny) => { if (ny) { udseende(); if (rolig()) opdater() } })
if (medKode()) medbragt(medKode()); else sync().then(friske)
// et tryk på widgetten åbner det ord, den viser (#o=…, se index.html)
const fraWidget = (id) => { if (!D.kort[id] || document.querySelector('.fuld')) return; while (lukOeverste()); if (nu) fane(0); const e = stakke[0].s.length < 2 && id === dagensOrd() && stakke[0].oeverst.querySelector('.helt'); if (e) udfold(e, id); else ordArk(id) }
if (window.visOrd) fraWidget(window.visOrd)
addEventListener('hashchange', () => { const m = /[#&]o=([a-z]-[a-z0-9-]+)/.exec(location.hash); if (m) { history.replaceState(null, '', location.pathname); adresse(); fraWidget(m[1]) } })
 if (M.besked && Notification?.permission === 'granted') slaaTil().catch(() => { })
// en ny udgave hentes i baggrunden og tages i brug, når appen lægges væk eller åbnes igen, aldrig midt i en lektion
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  const haft = !!navigator.serviceWorker.controller, reg = await navigator.serviceWorker.register('sw.js', { scope: './' }).catch(() => null); let skift = false
  if (reg) {
    document.addEventListener('visibilitychange', () => { if (reg.waiting && rolig()) reg.waiting.postMessage('skift') }); setInterval(() => reg.update().catch(() => { }), 36e5)
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (haft && !skift && rolig()) { skift = true; location.reload() } })
  }
}
if (navigator.serviceWorker?.controller && !navigator.connection?.saveData) setTimeout(() => navigator.serviceWorker.controller?.postMessage({ varm: Object.keys(D.kilder.kf).map((n) => new URL(kildeAdr(n), location.href).href) }), 6000)
