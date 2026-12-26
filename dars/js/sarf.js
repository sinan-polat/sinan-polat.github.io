// Bøj verbet: tabeller og øvelser.
import { h, ar, tx, segment, flyt, bland } from './ui.js'
import { L } from './lager.js'
export const PRON = [['هُوَ', 'han'], ['هِيَ', 'hun'], ['هُمَا', 'de to'], ['هُمَا', 'de to kvinder'], ['هُمْ', 'de'], ['هُنَّ', 'de, kvinder'], ['أَنْتَ', 'du, mand'], ['أَنْتِ', 'du, kvinde'], ['أَنْتُمَا', 'I to'], ['أَنْتُمْ', 'I'], ['أَنْتُنَّ', 'I, kvinder'], ['أَنَا', 'jeg'], ['نَحْنُ', 'vi']]
const BYD = [6, 7, 8, 9, 10], TID = { m: 'i datid', r: 'i nutid', n: 'efter لَنْ', j: 'efter لَمْ', i: 'som befaling' }
const END = ['', 'ـَتْ', 'ـَا', 'ـَتَا', 'ـُوا', 'ـْنَ', 'ـْتَ', 'ـْتِ', 'ـْتُمَا', 'ـْتُمْ', 'ـْتُنَّ', 'ـْتُ', 'ـْنَا'], FEM = [2, 3, 4, 7, 8, 9]
function hvorfor(t, k, p, v) {
  const kort = (k === 'm' && p >= 5) || (k !== 'm' && (p === 5 || p === 10)) || ((k === 'j' || k === 'i') && ![2, 3, 4, 7, 8, 9].includes(p)), svag = /svag/.test(t)
  if (t === 'ajwaf' || (svag && /قَام|رَاد|تَار|طَاع/.test(v.a))) return kort ? 'Slutningen kræver sukūn, og to sukūn kan ikke mødes. Derfor falder det svage bogstav i midten ud.' : 'Der er ingen sukūn lige efter det svage bogstav, så det bliver stående.'
  if (t === 'naqis' || svag && /[ىي]$/.test(v.a)) { if ((k === 'j' || k === 'i') && ![2, 3, 4, 5, 7, 8, 9, 10].includes(p)) return 'Jazm og befaling tager det svage bogstav i slutningen. Vokalen foran bliver som spor.'; if (p === 4 || (k !== 'm' && [4, 7, 9].includes(p))) return 'Det svage bogstav falder ud foran wāw og yāʾ. Vokalen foran viser, hvad der stod.'; if (k === 'm' && (p === 1 || p === 3)) return 'I datid falder alif ud foran tāʾ, når verbet ender på alif.'; return 'Det svage bogstav vender tilbage til wāw eller yāʾ, når endelsen giver det plads.' }
  if (t === 'mudaaf') return kort ? 'Når endelsen kræver sukūn, skilles de to ens bogstaver ad.' : 'De to ens bogstaver er smeltet sammen med shadda.'
  if (t === 'mithal' && k !== 'm') return 'Wāw falder ud i nutid og befaling: يَوْجِدُ findes ikke, det hedder يَجِدُ.'
  if (k === 'm') return p ? `Endelsen for ${PRON[p][0]} i datid er ${END[p]}.` : 'Grundformen: han-form i datid, uden endelse.'
  if (k === 'i') return 'Befalingen dannes af formen efter لَمْ uden forbogstavet. Begynder den så med sukūn, får den alif foran.'
  if (FEM.includes(p)) return k === 'r' ? 'Et af de fem verber: nūn bliver stående i rafʿ.' : 'Et af de fem verber: nūn falder i både naṣb og jazm.'
  return k === 'r' ? 'Rafʿ med ḍamma, for der står hverken لَنْ eller لَمْ foran.' : k === 'n' ? 'لَنْ giver naṣb med fatḥa.' : 'لَمْ giver jazm med sukūn.'
}
function opgave(v, t, k, p) {
  const i = k === 'i' ? BYD.indexOf(p) : p, rig = v[k][i]; if (!rig) return null
  const set = new Set([rig]), kan = []; for (const kk of k === 'm' ? ['m'] : k === 'i' ? ['i', 'j', 'r'] : [k, 'r', 'n', 'j']) v[kk].forEach((x, j) => { const pp = kk === 'i' ? BYD[j] : j; if (x && !set.has(x)) { set.add(x); kan.push([x, (kk === k ? 0 : 1) + (pp === p ? 0 : Math.abs(pp - p) * .22) + Math.random() * .9]) } })
  const o = kan.sort((a, b) => a[1] - b[1]).slice(0, 3).map((x) => x[0]); if (o.length < 2) return null
  return { k: 'mc', q: `Hvad hedder det med ${PRON[p][0]} (${PRON[p][1]}) ${TID[k]}?`, a: `${v.a} – ${v.p}`, o: [rig, ...o], f: hvorfor(t, k, p, v), r: '', omr: 'sarf', maerke: 'bøj:' + t }
}
export function oevelser(s, n = 12, kun) {
  const ud = [], svaghed = (t) => (L.s['bøj:' + t]?.[0] || 0) + Math.random() * 1.6, alle = kun ? [[kun, s.grupper.find((g) => g.v.includes(kun)).t]] : bland(s.grupper.flatMap((g) => g.v.map((v) => [v, g.t]))).sort((a, b) => svaghed(b[1]) - svaghed(a[1]))
  let j = 0, sik = 0; const set = new Set()
  while (ud.length < n && sik++ < 200) { const [v, t] = alle[j++ % alle.length], k = ['m', 'm', 'r', 'j', 'j', 'n', 'i'][Math.floor(Math.random() * 7)], p = k === 'i' ? BYD[Math.floor(Math.random() * 5)] : [0, 1, 4, 4, 5, 6, 7, 9, 9, 11, 12, 2][Math.floor(Math.random() * 12)], x = opgave(v, t, k, p); if (x && !set.has(x.q + x.a)) { set.add(x.q + x.a); ud.push(x) } }
  return bland(ud)
}
const FORMN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X']
export function tabel(v) {
  const krop = h('div.liste', { st: 'margin-top:14px' }), rk = (p, x) => h('div.rk', { st: 'min-height:54px' }, h('span.bred', h('span', { st: 'font-weight:500' }, PRON[p][1])), h('span', { st: 'min-width:62px;text-align:right;color:var(--t2)' }, ar(PRON[p][0], { s: 21 })), h('span', { st: 'min-width:116px;text-align:right' }, ar(x, { s: 27 })))
  const vis = (k) => { krop.replaceChildren(...(k === 'i' ? BYD.map((p, i) => rk(p, v.i[i])) : v[k].map((x, p) => rk(p, x)))); flyt(krop, { opacity: 0 }, { opacity: 1 }, { varighed: 200 }) }; vis('m')
  const navn = (t, a) => a ? h('div', { st: 'text-align:center' }, ar(a, { s: 25 }), h('div.lille', t)) : null
  return [h('div', { st: 'text-align:center;padding-bottom:12px' }, ar(`${v.a} – ${v.p}`, { s: 38 }), h('div', { st: 'font-size:19px;font-weight:600' }, v.d), h('div.under', { st: 'padding-top:3px' }, `Form ${FORMN[v.f]}, rod `, h('span.ari', { lang: 'ar', dir: 'rtl' }, v.rod))),
  h('div.kort', { st: 'display:flex;justify-content:space-around;padding:10px 6px 13px;margin-bottom:14px' }, navn('masdar', v.ma), navn('den, der gør', v.fa), navn('det, der gøres', v.mf)),
  segment([['m', 'Datid'], ['r', 'Nutid'], ['n', h('span.ari', 'لَنْ')], ['j', h('span.ari', 'لَمْ')], ['i', 'Befal']], 'm', vis, 'Tid'), krop, v.pas.length ? h('p.fod', 'Passiv: ', h('span.ari', { lang: 'ar', dir: 'rtl', st: 'color:var(--tekst)' }, v.pas.join(' – '))) : null]
}
