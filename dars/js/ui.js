// Byggeklodser: elementer, ikoner, fjedre, sider, ark og fingerbevægelser.
export const $ = (s, r = document) => r.querySelector(s)
const SVGNS = 'http://www.w3.org/2000/svg'
export function h(t, a, ...b) {
  const [navn, ...kl] = t.split('.'), e = document.createElement(navn || 'div')
  if (kl.length) e.className = kl.join(' ')
  if (a && (typeof a !== 'object' || a instanceof Node || Array.isArray(a))) { b.unshift(a); a = null }
  for (const k in a || {}) {
    const v = a[k]; if (v == null || v === false) continue
    if (k === 'kl') { if (v) e.className += (e.className ? ' ' : '') + v }
    else if (k === 'st') e.style.cssText += v
    else if (k === 'html') e.innerHTML = v
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v)
    else e.setAttribute(k, v === true ? '' : v)
  }
  for (const x of b.flat(9)) if (x != null && x !== false) e.append(x instanceof Node ? x : String(x))
  return e
}
const I = {
  sol: '<circle cx="12" cy="13.2" r="3.9"/><path d="M12 4.2v2M5.7 6.9l1.4 1.4M18.3 6.9l-1.4 1.4M3.4 13.2h1.9M18.7 13.2h1.9M4 19.6h16"/>',
  bog: '<path d="M12 6.6C10.2 5.2 7.4 4.8 4.4 5.2a1 1 0 0 0-.9 1v10.9a1 1 0 0 0 1.1 1c2.8-.3 5.5.1 7.4 1.6 1.9-1.5 4.6-1.9 7.4-1.6a1 1 0 0 0 1.1-1V6.2a1 1 0 0 0-.9-1c-3-.4-5.8 0-7.6 1.4ZM12 6.6v13"/>',
  maal: '<circle cx="12" cy="12" r="8.4"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1" fill="currentColor"/>',
  mig: '<circle cx="12" cy="8.3" r="3.8"/><path d="M4.6 19.4c.6-3.7 3.6-5.6 7.4-5.6s6.800 1.900 7.400 5.600"/>',
  tilbage: '<path d="M14.6 5.200 8 12l6.600 6.800" stroke-width="2.300"/>', frem: '<path d="m9.500 6 5.700 6-5.700 6" stroke-width="2.200"/>',
  luk: '<path d="m6.500 6.500 11 11m0-11-11 11" stroke-width="2.200"/>', ja: '<path d="m5.500 12.600 4.300 4.500 8.700-10" stroke-width="2.600"/>',
  lyd: '<path d="M4.200 9.700v4.600h3l4.300 3.600V6.100L7.200 9.700h-3Z" fill="currentColor"/><path d="M14.900 9.200c1.500 1.600 1.500 4 0 5.600M17.600 6.700c3 3 3 7.600 0 10.600"/>',
  flag: '<path d="M6.500 20.500v-16M6.500 5c3.500-2.200 6.500 2 11 .1v8.300c-4.500 1.900-7.500-2.300-11-.1"/>', flagf: '<path d="M6.500 20.500v-16"/><path d="M6.500 5c3.500-2.200 6.500 2 11 .1v8.300c-4.500 1.900-7.500-2.300-11-.1Z" fill="currentColor"/>',
  klokke: '<path d="M6.300 10.300c0-3.500 2.400-5.900 5.700-5.900s5.700 2.400 5.700 5.900c0 4 1.900 4.900 1.900 6.400H4.400c0-1.500 1.900-2.400 1.900-6.400ZM10 19.600c.9 1 3.100 1 4 0"/>',
  sky: '<path d="M7.500 18.400a4 4 0 0 1-.4-8 5.300 5.300 0 0 1 10.200-.6 4.300 4.300 0 0 1-.6 8.600H7.500Z"/>',
  soeg: '<circle cx="10.800" cy="10.800" r="5.800"/><path d="m15.200 15.200 4.300 4.300" stroke-width="2.200"/>',
  del: '<path d="M12 14.500V4M8.300 7.300 12 3.700l3.700 3.600M7.500 10.800H6.300a1.300 1.300 0 0 0-1.300 1.300v6.600A1.300 1.300 0 0 0 6.300 20h11.400a1.300 1.300 0 0 0 1.300-1.300v-6.600a1.300 1.300 0 0 0-1.300-1.300h-1.200"/>',
  skyd: '<path d="M4.500 7.500h8.200M17.300 7.500h2.200M4.500 16.500h2.200M11.300 16.500h8.200"/><circle cx="15" cy="7.500" r="2.300"/><circle cx="9" cy="16.500" r="2.300"/>',
  ild: '<path d="M12.300 3.500c.4 3-3.900 5.300-5.200 8.700-1.500 4 1.100 8.300 5 8.300 3.800 0 6.300-3.300 5.300-7-.6-2.100-1.900-3-2.300-4.700-.9.700-1.300 1.500-1.300 2.700-1.600-1.800-.3-5.100-1.500-8Z" fill="currentColor" stroke="none"/>',
  oeje: '<path d="M3.200 12c2-3.700 5-5.700 8.800-5.700s6.800 2 8.800 5.700c-2 3.700-5 5.700-8.800 5.700S5.200 15.700 3.200 12Z"/><circle cx="12" cy="12" r="2.700"/>',
  ud: '<path d="M8 16 16.300 7.700M9.300 7.300h7.400v7.400"/>', ur: '<circle cx="12" cy="12" r="8.200"/><path d="M12 7.300V12l3 2"/>',
  bogmaerke: '<path d="M7 4.500h10v15l-5-4-5 4v-15Z"/>', igen: '<path d="M18.700 12a6.700 6.700 0 1 1-2-4.800M17.300 3.700v3.800h-3.800"/>', stjerne: '<path d="M12 2.600l2.750 2.750h3.900v3.900L21.400 12l-2.750 2.750v3.900h-3.900L12 21.400l-2.750-2.750h-3.900v-3.900L2.600 12l2.750-2.750v-3.900h3.900Z" fill="currentColor" stroke="none"/>',
  laas: '<rect x="6" y="10.800" width="12" height="8.700" rx="2.400" fill="currentColor"/><path d="M8.600 10.800V8a3.400 3.400 0 0 1 6.800 0v2.800"/>', laasop: '<rect x="6" y="10.800" width="12" height="8.700" rx="2.400" fill="currentColor"/><path d="M8.600 10.800V7.200a3.400 3.400 0 0 1 6.500-1.400"/>',
  paere: '<path d="M9.300 17.300h5.400M10.200 20h3.600M12 3.800a5.900 5.900 0 0 0-3.600 10.600c.6.500.9 1.100.9 1.800v1.100h5.400v-1.100c0-.7.3-1.300.9-1.800A5.900 5.900 0 0 0 12 3.800Z"/>', pas: '<path d="M12 4.200 3.700 18.600h16.600L12 4.200ZM12 9.800v4"/><circle cx="12" cy="16.200" r=".6" fill="currentColor"/>',
  ned: '<path d="m6.500 9.500 5.500 5.500 5.500-5.500" stroke-width="2.200"/>', ord: '<path d="M4 7.500h5M11.500 7.500h8.500M4 12.500h8.500M15 12.500h5M4 17.500h6"/>', pokal: '<path d="M8 4.500h8v5.200a4 4 0 0 1-8 0V4.500ZM8 6H4.800c0 3 1.200 4.600 3.500 4.900M16 6h3.200c0 3-1.200 4.600-3.500 4.900M12 13.700v3.500M8.800 19.700h6.400M10 17.200h4"/>',
  plus: '<path d="M12 5.500v13M5.500 12h13" stroke-width="2.200"/>',
}
export function ikon(n, s = 24) {
  const e = document.createElementNS(SVGNS, 'svg'); e.setAttribute('viewBox', '0 0 24 24'); e.setAttribute('width', s); e.setAttribute('height', s); e.setAttribute('aria-hidden', 'true')
  e.innerHTML = `<g fill="none" stroke="currentColor" stroke-width="1.850" stroke-linecap="round" stroke-linejoin="round">${I[n] || ''}</g>`; return e
}

// ---------- tekst med arabisk i
const ARX = /[\u0600-\u06ff\u200d](?:[\u0600-\u06ff\u200d\s:…–!]*[\u0600-\u06ff\u200d])?/g
/** WebKit forskyder en linje, der slutter på et vokaltegn (eller på lām-alif, hvor vokalen tegnes til sidst); et usynligt tegn til sidst holder den på plads */
export const Z = (t) => /(?:[\u064b-\u0652\u0670]|\u0644[\u064b-\u0652\u0670]*[\u0622\u0623\u0625\u0627\u0671])$/.test(t) ? t + '\u200c' : t
/** dansk tekst, hvor arabiske stumper får den rigtige skrift; ⟦arabisk¦kilde⟧ bliver et klikbart citat */
// korte arabiske led (fx كَتَبَ – يَكْتُبُ) deles ikke over to linjer
const kortAr = (s) => s.replace(/[\u064b-\u0652\u0670]/g, '').length <= 27
export function tx(s, paaKilde) {
  const ud = []
  // navne som az-Zamakhsharī deles ikke ved bindestregen
  for (const del of String(s || '').replace(/(^|[^\p{L}])((?:wa-|bi-|li-)?[Aa][dhnrlstzṣṭḍẓ]{1,2}-)(?=[\p{L}ʿʾ])/gu, '$1$2\u2060').split(/(⟦[^⟧]*⟧)/)) {
    const m = /^⟦(.*)¦(.*)⟧$/.exec(del)
    if (m) { // et span og ikke en knap, så lange citater kan brydes over flere linjer
      const aabn = m[2] && m[2] !== 'own' && paaKilde ? (e) => { e.stopPropagation(); paaKilde(m[2], m[1]) } : null
      ud.push(h('span.ari' + (kortAr(m[1]) ? '.hel' : ''), { lang: 'ar', dir: 'rtl', st: 'color:var(--omr,var(--tint))', role: aabn && 'button', tabindex: aabn && '0', onclick: aabn, onkeydown: aabn && ((e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); aabn(e) } }) }, Z(m[1]))); continue
    }
    let i = 0
    for (const a of del.matchAll(ARX)) {
      ud.push(del.slice(i, a.index)); i = a.index + a[0].length
      // et kolon midt i leddet hører til den danske sætning, så læseretningen skifter dér
      for (const d of a[0].split(/(: )/)) ud.push(d === ': ' ? d : h(kortAr(d) ? 'span.ari.hel' : 'span.ari', { lang: 'ar', dir: 'rtl' }, Z(d)))
    }
    ud.push(del.slice(i))
  }
  return ud
}
/** en forklaring uden danske ord skal læses fra højre */
export const arab = (s) => /[a-zæøå]/i.test(s) ? '' : '.arab'
/** arabisk tekst; [ ] markerer målordet */
export function ar(s, o = {}) {
  const e = h('span.ar', { lang: 'ar', dir: 'rtl', kl: o.kl, st: o.s ? `--s:${o.s}px` : null })
  for (const d of String(s).split(/(\u200d?\[[^\]]*\]\u200d?)/)) {
    const m = /^(\u200d?)\[([^\]]*)\](\u200d?)$/.exec(d)
    if (!m) { if (d) e.append(Z(d)); continue }
    e.append(m[1])
    if (o.hul) e.append(h('span.m', { st: 'color:transparent;min-width:2.200em;display:inline-block;line-height:1.200' }, '\u00a0\u00a0\u00a0'))
    else e.append(o.raa ? m[2] : h(o.blok ? 'span.m' : 'mark', m[3] ? m[2] : Z(m[2])))
    e.append(m[3])
  }
  return e
}
export const rens = (s) => s.replace(/[\[\]\u200c\u200d]/g, '')
export const skelet = (s) => s.replace(/[\u064b-\u065f\u0670\u06d6-\u06ed\u0640\u200c-\u200f\[\]]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/[^\u0621-\u064a0-9 ]/g, ' ').replace(/\s+/g, ' ').trim()

// ---------- bevægelse
export const RO = matchMedia('(prefers-reduced-motion: reduce)')
const LIN = CSS.supports('transition-timing-function', 'linear(0, 1)')
/** en rigtig fjeder skrevet om til en CSS-kurve, så den kører på skærmens egen takt */
export function fjeder({ k = 330, d = 33, v = 0 } = {}) {
  const w = Math.sqrt(k), z = d / (2 * w), wd = w * Math.sqrt(Math.max(1e-6, 1 - z * z))
  const f = z < 1 ? (t) => 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + ((z * w - v) / wd) * Math.sin(wd * t)) : (t) => 1 - Math.exp(-w * t) * (1 + (w - v) * t)
  let T = .12; while (T < 1.6 && (Math.abs(1 - f(T)) > .001 || Math.abs(1 - f(T + .05)) > .001)) T += 1 / 60
  const n = Math.max(16, Math.ceil(T * 44)), p = []; for (let i = 0; i <= n; i++) p.push(+(i === n ? 1 : f(T * i / n)).toFixed(4))
  return { duration: T * 1000, easing: LIN ? `linear(${p.join(',')})` : 'cubic-bezier(.2,.9,.25,1)' }
}
export function flyt(e, fra, til, o = {}) {
  if (RO.matches) { Object.assign(e.style, til); return Promise.resolve() }
  const a = e.animate([fra, til], { ...(o.varighed ? { duration: o.varighed, easing: o.kurve || 'cubic-bezier(.32,.72,0,1)' } : fjeder(o)), fill: 'both', delay: o.vent || 0 })
  Object.assign(e.style, til)
  return a.finished.then(() => a.cancel()).catch(() => { })
}
export const vent = (ms) => new Promise((r) => setTimeout(r, ms))
let hap; export function tik(n = 1) {
  try {
    if (navigator.vibrate) { navigator.vibrate(n > 1 ? [12, 40, 12] : 8); return }
    if (!hap) { hap = h('label', { 'aria-hidden': 'true', st: 'position:fixed;left:-99px;top:0;opacity:0;pointer-events:none' }, h('input', { type: 'checkbox', switch: true, tabindex: '-1' })); document.body.append(hap) }
    hap.click(); if (n > 1) setTimeout(() => hap.click(), 90)
  } catch { }
}
/** fingerens fart (px/s) over de seneste 90 ms */
export function fartmaaler() { const p = []; return { ind(v) { p.push([performance.now(), v]); while (p.length > 2 && p[0][0] < performance.now() - 90) p.shift() }, fart() { const a = p[0], b = p[p.length - 1]; return a && b && b[0] > a[0] && performance.now() - b[0] < 80 ? (b[1] - a[1]) / (b[0] - a[0]) * 1000 : 0 } } }

// ---------- sider
export function side({ titel, dato, midt, hoejre, tilbage, omr, ekstra, udenStor }, ...ind) {
  const h1 = h('h1', { tabindex: '-1' }, titel || ''), stor = udenStor ? null : h('div.titel', h('div', { st: 'min-width:0' }, dato ? h('div.dato', { st: ekstra ? 'white-space:nowrap' : '' }, dato) : null, h1), ekstra || null)
  const rul = h('div.rul', h('div.ind', stor, ...ind))
  const hv = h('div.hoved', tilbage ? h('button.rundknap.tryk', { 'aria-label': 'Tilbage', onclick: () => { tik(); tilbage() } }, ikon('tilbage')) : h('span'), h('div.midt', midt ?? titel ?? ''), h('div.hoejre', hoejre || null))
  const e = h('div.side', { kl: tilbage ? 'med-hoved' : '', st: omr ? `--omr:var(--${omr})` : null }, rul, hv)
  let fast = false
  rul.addEventListener('scroll', () => {
    const y = rul.scrollTop, g = udenStor ? 8 : 40
    if (stor && y < 0) h1.style.transform = `scale(${1 + Math.min(.12, -y / 700)})`; else if (h1.style.transform) h1.style.transform = ''
    if ((y > g) !== fast) { fast = y > g; hv.classList.toggle('fast', fast) }
  }, { passive: true })
  e.rul = rul; e.krop = rul.firstChild; e.stor = stor; return e
}
export class Stak {
  constructor(rod, bar) { this.rod = rod; this.s = []; this.bar = bar; this.travl = false }
  get oeverst() { return this.s[this.s.length - 1] }
  saet(p) { this.rod.append(p); this.s = [p] }
  async push(p, o = {}) {
    if (this.travl) return; this.travl = true
    const u = this.oeverst; p.gemBar = o.gemBar ?? u.gemBar; p.sl = h('div.slorn'); u.append(p.sl)
    this.rod.append(p); this.s.push(p); this.bar?.(!!p.gemBar)
    flyt(p.sl, { opacity: 0 }, { opacity: .12 }, { k: 300, d: 36 }); flyt(u, { transform: 'none' }, { transform: 'translate3d(-28%,0,0)' }, { k: 300, d: 36 })
    await flyt(p, { transform: 'translate3d(100%,0,0)' }, { transform: 'none' }, { k: 300, d: 36 })
    u.classList.add('skjul'); this.travl = false; this.kant(p)
  }
  async pop(o = {}) {
    if (this.travl || this.s.length < 2) return; this.travl = true
    const p = this.s.pop(), u = this.oeverst, fra = o.fra || 0, b = this.rod.clientWidth || 390
    u.classList.remove('skjul'); this.bar?.(!!u.gemBar); u.vises?.()
    const f = { k: 300, d: 36, v: (o.fart || 0) / Math.max(60, b - fra) }
    flyt(p.sl, { opacity: .12 * (1 - fra / b) }, { opacity: 0 }, f); flyt(u, { transform: `translate3d(${-28 * (1 - fra / b)}%,0,0)` }, { transform: 'none' }, f)
    await flyt(p, { transform: `translate3d(${fra}px,0,0)` }, { transform: 'translate3d(100%,0,0)' }, f)
    p.sl.remove(); p.remove(); p.lukket?.(); this.travl = false
  }
  async hjem() { while (this.s.length > 2) { const p = this.s.splice(this.s.length - 2, 1)[0]; p.sl?.remove(); p.remove(); this.oeverst.sl && this.s[this.s.length - 2].append(this.oeverst.sl) } await this.pop() }
  kant(side) {
    let x0 = 0, y0 = 0, i = 0, fm, b; if (side.querySelector(':scope>.kant')) return; const k = h('div.kant'); side.append(k)
    k.addEventListener('touchstart', (e) => { const t = e.touches[0]; if (this.travl || this.s.length < 2 || this.oeverst !== side || e.touches.length > 1) return; x0 = t.clientX; y0 = t.clientY; i = 1; fm = fartmaaler(); b = this.rod.clientWidth }, { passive: true })
    k.addEventListener('touchmove', (e) => {
      if (!i) return; const t = e.touches[0], dx = t.clientX - x0, dy = t.clientY - y0
      if (i === 1) { if (Math.abs(dy) > 12 && Math.abs(dy) > dx) { i = 0; return } if (dx < 6) return; i = 2; this.s[this.s.length - 2].classList.remove('skjul') }
      e.preventDefault(); const d = Math.max(0, dx), p = this.oeverst, u = this.s[this.s.length - 2]; fm.ind(t.clientX)
      p.style.transform = `translate3d(${d}px,0,0)`; u.style.transform = `translate3d(${-28 * (1 - d / b)}%,0,0)`; p.sl.style.opacity = .12 * (1 - d / b)
    }, { passive: false })
    const slut = (e) => {
      if (i !== 2) { i = 0; return } i = 0
      const d = Math.max(0, (e.changedTouches?.[0]?.clientX ?? x0) - x0), v = fm.fart()
      if (v > 350 || (d > b * .42 && v > -200)) { tik(); this.pop({ fra: d, fart: v }) } else {
        const p = this.oeverst, u = this.s[this.s.length - 2], f = { k: 330, d: 36 }; this.travl = true
        flyt(p.sl, { opacity: .12 * (1 - d / b) }, { opacity: .12 }, f); flyt(u, { transform: `translate3d(${-28 * (1 - d / b)}%,0,0)` }, { transform: 'translate3d(-28%,0,0)' }, f)
        flyt(p, { transform: `translate3d(${d}px,0,0)` }, { transform: 'none' }, f).then(() => { u.classList.add('skjul'); this.travl = false })
      }
    }
    k.addEventListener('touchend', slut); k.addEventListener('touchcancel', slut)
  }
}

// ---------- ark
let aabne = []
export function ark(titel, indhold, o = {}) {
  const dim = h('div.dim'), indh = h('div.indh', indhold), foer = document.activeElement
  const e = h('section.ark', { role: 'dialog', 'aria-modal': 'true', 'aria-label': titel || 'Oplysninger', tabindex: '-1' }, h('div.greb'), titel ? h('div.ot', h('span', titel), h('button.rundknap.tryk', { 'aria-label': 'Luk', st: 'width:34px;height:34px;box-shadow:none;background:var(--fyld)', onclick: () => luk() }, ikon('luk', 19))) : null, indh)
  document.body.append(dim, e); e.focus({ preventScroll: true })
  const hoejde = () => e.offsetHeight + 40
  flyt(dim, { opacity: 0 }, { opacity: 1 }, { k: 260, d: 34 }); flyt(e, { transform: `translate3d(0,${hoejde()}px,0)` }, { transform: 'none' }, { k: 300, d: 31 })
  let ude = false
  async function luk(fra = 0, fart = 0) {
    if (ude) return; ude = true; aabne = aabne.filter((x) => x !== luk)
    const H = hoejde(), f = { k: 300, d: 36, v: fart / Math.max(60, H - fra) }
    flyt(dim, { opacity: 1 - fra / H }, { opacity: 0 }, f); await flyt(e, { transform: `translate3d(0,${fra}px,0)` }, { transform: `translate3d(0,${H}px,0)` }, f)
    dim.remove(); e.remove(); try { foer?.focus?.({ preventScroll: true }) } catch { } o.lukket?.()
  }
  aabne.push(luk); dim.addEventListener('click', () => luk())
  let y0 = 0, i = 0, fm
  e.addEventListener('touchstart', (ev) => { if (ev.touches.length > 1) return; y0 = ev.touches[0].clientY; i = !indh.contains(ev.target) || indh.scrollTop <= 0 ? 1 : 0; fm = fartmaaler() }, { passive: true })
  e.addEventListener('touchmove', (ev) => {
    if (!i || ude) return; const dy = ev.touches[0].clientY - y0
    if (i === 1) { if (dy < -4) { if (indh.contains(ev.target)) i = 0; return } if (dy < 7) return; i = 2; y0 += 7 }
    ev.preventDefault(); const d = Math.max(0, ev.touches[0].clientY - y0); fm.ind(ev.touches[0].clientY); e.style.transform = `translate3d(0,${d}px,0)`; dim.style.opacity = 1 - d / hoejde()
  }, { passive: false })
  const slut = (ev) => { if (i !== 2) { i = 0; return } i = 0; const d = Math.max(0, ev.changedTouches[0].clientY - y0), v = fm.fart(); if (v > 500 || d > hoejde() * .35) luk(d, v); else { flyt(e, { transform: `translate3d(0,${d}px,0)` }, { transform: 'none' }); flyt(dim, { opacity: 1 - d / hoejde() }, { opacity: 1 }) } }
  e.addEventListener('touchend', slut); e.addEventListener('touchcancel', slut)
  return { luk, e, indh }
}
export const lukOeverste = () => { const l = aabne[aabne.length - 1]; if (l) { l(); return true } return false }
/** fuldskærm, der glider op nedefra */
export function fuld(e, o = {}) {
  document.body.append(e); e.setAttribute('role', 'dialog'); e.setAttribute('aria-modal', 'true')
  const app = $('#app'); app.setAttribute('inert', '')
  const paa = o.ind ? o.ind(e) : flyt(e, { transform: 'translate3d(0,100%,0)' }, { transform: 'none' }, { k: 260, d: 32 })
  let ude = false
  return { e, paa, async luk() { if (ude) return; ude = true; app.removeAttribute('inert'); await (o.ud ? o.ud(e) : flyt(e, { transform: 'none' }, { transform: 'translate3d(0,100%,0)' }, { k: 260, d: 34 })); e.remove(); o.lukket?.() } }
}
let toastUr; export function toast(t) { let e = $('.toast'); if (!e) { e = h('div.toast', { role: 'status' }); document.body.append(e); e.offsetWidth } e.textContent = t; e.classList.add('til'); clearTimeout(toastUr); toastUr = setTimeout(() => e.classList.remove('til'), 2300) }

// ---------- småting
export function segment(valg, nu, paa, navn) {
  const i = h('i'), e = h('div.seg', { role: 'radiogroup', 'aria-label': navn }, i)
  const kn = valg.map(([v, t], n) => h('button', { role: 'radio', 'aria-checked': String(v === nu), onclick: () => { if (kn[n].getAttribute('aria-checked') === 'true') return; tik(); kn.forEach((k, m) => k.setAttribute('aria-checked', String(m === n))); i.style.transform = `translateX(${n * 100}%)`; paa(v) } }, t))
  i.style.width = `calc((100% - 6px)/${valg.length})`; i.style.transform = `translateX(${Math.max(0, valg.findIndex((x) => x[0] === nu)) * 100}%)`; e.append(...kn); return e
}
export function kontakt(paa, skift, ...ind) {
  const e = h('button.rk', { role: 'switch', 'aria-checked': String(!!paa), onclick: async () => { const n = e.getAttribute('aria-checked') !== 'true'; tik(); e.setAttribute('aria-checked', String(n)); const r = await skift(n); if (r === false) e.setAttribute('aria-checked', String(!n)) } }, ...ind, h('span.kontakt', h('i'))); return e
}
export const bjaelke = (p, omr) => h('div.bj', { st: omr ? `--omr:var(--${omr})` : null }, h('i', { st: `transform:scaleX(${Math.max(0, Math.min(1, p))})` }))
export function ring(p, s = 26, b = 3.5, farve = 'var(--omr,var(--tint))') {
  const r = (s - b) / 2, O = 2 * Math.PI * r, e = document.createElementNS(SVGNS, 'svg'); e.setAttribute('viewBox', `0 0 ${s} ${s}`); e.setAttribute('width', s); e.setAttribute('height', s); e.setAttribute('class', 'ring'); e.setAttribute('aria-hidden', 'true')
  e.innerHTML = `<circle cx="${s / 2}" cy="${s / 2}" r="${r}" stroke="var(--fyld2)" stroke-width="${b}"/>${p > 0 ? `<circle cx="${s / 2}" cy="${s / 2}" r="${r}" style="stroke:${farve}" stroke-width="${b}" stroke-dasharray="${O * Math.min(1, p)} ${O}"/>` : ''}`; return e
}
/** en arabisk linje, der kan læses uden vokaler: hold vokalerne skjult, til man trykker */
export function vokal(s, o = {}) {
  const t = ar(s, o), u = ar(rens(s), { ...o, kl: (o.kl || '') + ' uden' }); t.classList.add('top'); u.setAttribute('aria-hidden', 'true')
  const e = h('span.vokal', { kl: o.skjult ? 'skjult' : '' }, u, t); return e
}
let stemme; const findStemme = () => { try { const v = speechSynthesis.getVoices().filter((x) => /^ar/i.test(x.lang)); stemme = v.find((x) => /premium|enhanced|udvidet/i.test(x.name)) || v.find((x) => x.localService) || v[0] } catch { } }
if ('speechSynthesis' in window) { findStemme(); speechSynthesis.addEventListener?.('voiceschanged', findStemme) }
export const harStemme = () => { if (!stemme) findStemme(); return !!stemme }
export function laesOp(s, knap, fart = .82) {
  if (!harStemme()) { toast('Telefonen har ingen arabisk stemme'); return }
  speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(rens(s).replace(/[…–]/g, '، ')); u.voice = stemme; u.lang = stemme.lang; u.rate = fart
  if (knap) { knap.classList.add('igang'); u.onend = u.onerror = () => knap.classList.remove('igang') } speechSynthesis.speak(u)
}
/** mønster: ottetakkede stjerner, der mødes i spidserne, over en blød farve */
export const FARVER = { ord: ['#0D1F5E', '#2450CF', '#6C93FF'], fiqh: ['#04352A', '#0F7A55', '#54CF9C'], snak: ['#6E1430', '#C44F14', '#FFB46A'], bro: ['#2A1263', '#6D3FCB', '#B797FF'], nahw: ['#141B5C', '#3D4CC0', '#8B98FF'], sarf: ['#04363F', '#0C7C8C', '#5FD3E2'], balagha: ['#5A0E2E', '#B52C60', '#FF8FB4'], laes: ['#3D2806', '#94661A', '#EFC46B'] }
export function moenster(c, omr) {
  const tegn = () => {
    const b = c.clientWidth, H = c.clientHeight, d = Math.min(3, devicePixelRatio || 1); if (!b) return
    c.width = b * d; c.height = H * d; const x = c.getContext('2d'); x.scale(d, d); const [m, n, l] = FARVER[omr] || FARVER.ord
    let g = x.createLinearGradient(0, 0, b * .4, H); g.addColorStop(0, n); g.addColorStop(1, m); x.fillStyle = g; x.fillRect(0, 0, b, H)
    g = x.createRadialGradient(b * .88, -H * .05, 0, b * .88, -H * .05, b * .95); g.addColorStop(0, l + 'cc'); g.addColorStop(1, l + '00'); x.fillStyle = g; x.fillRect(0, 0, b, H)
    g = x.createRadialGradient(b * .05, H * 1.05, 0, b * .05, H * 1.05, b * .7); g.addColorStop(0, n + 'ee'); g.addColorStop(1, n + '00'); x.fillStyle = g; x.fillRect(0, 0, b, H)
    const a = 74, R = a / 2, r = R * .7654, lag = document.createElement('canvas'); lag.width = c.width; lag.height = c.height; const y = lag.getContext('2d'); y.scale(d, d); y.strokeStyle = '#fff'; y.lineWidth = 1; y.lineJoin = 'round'
    for (let i = -1; i <= b / a + 1; i++) for (let j = -1; j <= H / a + 1; j++) {
      const cx = b / 2 + (i - Math.round(b / a / 2)) * a, cy = H / 2 + (j - Math.round(H / a / 2)) * a
      for (const q of [1, .62]) { y.beginPath(); for (let t = 0; t < 16; t++) { const u = t * Math.PI / 8, s = (t % 2 ? r : R) * q; y.lineTo(cx + Math.cos(u) * s, cy + Math.sin(u) * s) } y.closePath(); y.stroke() }
    }
    y.globalCompositeOperation = 'destination-in'; g = y.createRadialGradient(b * .5, H * .5, H * .22, b * .5, H * .5, b * .72); g.addColorStop(0, 'rgba(0,0,0,.05)'); g.addColorStop(1, 'rgba(0,0,0,.34)'); y.fillStyle = g; y.fillRect(0, 0, b, H)
    x.drawImage(lag, 0, 0, b, H)
  }
  new ResizeObserver(tegn).observe(c); return c
}
export const bland = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[a[i], a[j]] = [a[j], a[i]] } return a }
