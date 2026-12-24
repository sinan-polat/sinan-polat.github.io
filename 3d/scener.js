/* Sætter liv i scenerne på siderne: scroll og finger drejer dem, prikken folder dem ud. Uden WebGL bliver billedet stående. */
import { rum } from './rum.js';
import { poser, aaben } from './pose.js';
const G = Math.PI / 180, klem = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, rolig = matchMedia('(prefers-reduced-motion: reduce)').matches, spar = !!(navigator.connection && navigator.connection.saveData), rod = new URL('.', import.meta.url).href, en = document.documentElement.lang === 'en', tal = n => n.toLocaleString(en ? 'en-GB' : 'da-DK');
const alle = [], telefon = matchMedia('(max-width:820px)').matches, MAKS = telefon ? 2 : 5;
const ryd = () => { const i = alle.filter(s => s.m).sort((a, b) => a.fra() - b.fra()); for (const s of i.slice(MAKS)) if (s.fra() > innerHeight) s.sluk(); };
for (const el of document.querySelectorAll('[data-3d]')) {
  const navn = el.dataset['3d'], pose = poser[navn], inp = el.querySelector('input[type=range]'), farve = (getComputedStyle(el).getPropertyValue('--g') || '#888888').trim(), oy = parseFloat(getComputedStyle(el).getPropertyValue('--oy')) || 50, top = el.dataset.top === undefined ? oy : +el.dataset.top;
  const S = { m: null, fra: () => { const r = el.getBoundingClientRect(); return r.bottom < 0 ? -r.bottom : r.top > innerHeight ? r.top - innerHeight : 0; } }; alle.push(S);
  let cv, henter = false, synlig = false, raf = 0, foer = 0, dpr = 1, langsom = 0, t = inp ? inp.value / 1000 : 1, maalT = t, tau = 62, roert = false, begyndt = !inp, gx = 0, gy = 0, vx = 0, mx = 0, my = 0, sx = 0, sy = 0, p = .5, maalP = .5, ude = 0, traek = null, valgt = -1, loeft = 0, fartL = 0, kom = null;
  // ---------- kamera: scenens eget udsnit, drejet af finger, mus og scroll ----------
  const kamera = () => {
    const as = cv.width / cv.height, mob = matchMedia('(max-width:820px)').matches, H = S.m.H; let c;
    if (pose) c = pose(t, { mob, as, H, valgt, loeft }); else { const q = (mob && H.cam.m) || H.cam.pc; c = { m: q.slice(0, 3), az: q[3] * G, el: q[4] * G, d: q[5], t: aaben(as, mob && H.cam.m ? 1 : 1.6, q[6]) }; }
    const as0 = mob ? 1 : 1.6; if (as > as0) { const helt = c.t * as / as0, ny = c.t + (helt - c.t) * (mob ? 0 : .85 * ude), o = top + (oy - top) * (inp ? t : 1); c.sy = -(o / 100 - .5) * 2 * (helt / ny - 1); c.t = ny; }   // brede skærme: billedet er beskåret, det levende glider ud, så hele motivet er med
    c.az += (gx + sx * 5 + (.5 - p) * 17) * G; c.el = klem(c.el + (gy - sy * 3 + (.5 - p) * 7) * G, 7 * G, 88.5 * G); c.d *= 1 + Math.abs(gx) * .0016; return c; };
  const tegn = () => S.m.tegn(kamera());
  const trin = nu => {
    raf = 0; if (!S.m || !synlig) { foer = 0; return; } const dt = Math.min(110, nu - (foer || nu - 16)); foer = nu; let igen = false; const naerm = (a, b, ta, e) => { const d = b - a; if (Math.abs(d) < e) return b; igen = true; return a + d * (1 - Math.exp(-dt / ta)); };
    t = naerm(t, maalT, tau, .0008); if (t === maalT) tau = 62; p = naerm(p, maalP, 110, .001); ude = naerm(ude, 1, 420, .002); sx = naerm(sx, mx, 140, .002); sy = naerm(sy, my, 140, .002);
    if (!traek && Math.abs(vx) > .002) { gx += vx * dt; vx *= Math.exp(-dt / 190); igen = true; } const g = klem(gx, -42, 42); if (!traek && g !== gx) gx = naerm(gx, g, 90, .01);
    if (valgt >= 0 || loeft) { const m = valgt >= 0 ? .34 : 0; fartL += (m - loeft) * dt * .00042 * dt / 2; fartL *= Math.exp(-dt / 95); loeft += fartL * 2; if (Math.abs(m - loeft) > .001 || Math.abs(fartL) > .0004) igen = true; else { loeft = m; fartL = 0; } }
    tegn(); maerk(); if (traek) igen = true;
    if (igen) { if (dt > 30 && dt < 100) { if (++langsom > 22 && dpr > 1.3) { dpr *= .82; langsom = 0; maalop(); } } else langsom = Math.max(0, langsom - 1); vaagn(); } else foer = 0; };
  const vaagn = () => { if (!raf && S.m) raf = requestAnimationFrame(trin); };
  const maalop = () => { const r = cv.getBoundingClientRect(), k = Math.min(dpr, Math.sqrt(4.4e6 / Math.max(1, r.width * r.height))), w = Math.max(2, Math.round(r.width * k)), h = Math.max(2, Math.round(r.height * k)); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } };
  // ---------- scroll ----------
  const rul = () => {
    const r = el.getBoundingClientRect(), h = innerHeight; if (!rolig) maalP = klem((h - r.top) / (h + r.height)); if (inp && !roert && !rolig) { const fra = Math.min(h * .80, h - r.height * .5, r.top + scrollY), til = Math.min(Math.max(h * .12, 100), fra - 60); maalT = klem((fra - r.top) / (fra - til)); inp.value = Math.round(maalT * 1000); }
    if (synlig) { if (!begyndt && S.m) { begyndt = true; if (!roert && !rolig && maalT > .8) { t = 0; tau = 330; } } vaagn(); } };
  if (inp) inp.addEventListener('input', () => { roert = true; maalT = inp.value / 1000; tau = 62; if (S.m) vaagn(); else taend(); });
  addEventListener('scroll', rul, { passive: true }); addEventListener('resize', rul);
  // ---------- finger og mus ----------
  const greb = () => {
    cv.addEventListener('pointerdown', e => { if (e.button) return; traek = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t0: e.timeStamp, h: [] }; vx = 0; try { cv.setPointerCapture(e.pointerId); } catch {} });
    cv.addEventListener('pointermove', e => { if (traek && e.pointerId === traek.id) { const k = 62 / Math.min(cv.clientWidth, 760); let d = (e.clientX - traek.x) * k; if (Math.abs(gx) > 42 && Math.sign(d) === -Math.sign(gx) * -1) d *= .3; gx -= d; if (e.pointerType === 'mouse') gy = klem(gy + (e.clientY - traek.y) * k * .6, -16, 20); traek.x = e.clientX; traek.y = e.clientY; traek.h.push([e.timeStamp, gx]); if (traek.h.length > 6) traek.h.shift(); if (Math.abs(e.clientX - traek.x0) > 7) { cv.classList.add('greb'); el.classList.add('brugt'); } vaagn(); } else if (e.pointerType === 'mouse') { const r = cv.getBoundingClientRect(); if (!rolig) { mx = (e.clientX - r.left) / r.width * 2 - 1; my = (e.clientY - r.top) / r.height * 2 - 1; } if (kom) peg(e); vaagn(); } });
    const slip = (e, afbrudt) => { if (!traek || e.pointerId !== traek.id) return; const T = traek, h = T.h; traek = null; cv.classList.remove('greb'); if (!afbrudt && Math.hypot(e.clientX - T.x0, e.clientY - T.y0) < 8 && kom) peg(e, true); else if (h.length > 1 && e.timeStamp - h[0][0] < 110) vx = klem((h[h.length - 1][1] - h[0][1]) / Math.max(10, h[h.length - 1][0] - h[0][0]), -.16, .16); vaagn(); };
    cv.addEventListener('pointerup', e => slip(e)); cv.addEventListener('pointercancel', e => slip(e, true)); cv.addEventListener('pointerleave', e => { mx = my = 0; if (e.pointerType === 'mouse' && kom) { valgt = -1; } vaagn(); }); };
  // ---------- Danmark: kommunen under fingeren loefter sig og siger sit navn ----------
  let mk; const maerk = () => { if (!mk) return; const ja = valgt >= 0 && t > .9; mk.classList.toggle('paa', ja); if (!ja) return; const [h, , cx, cy] = S.m.H.kom[valgt], q = S.m.paa([cx, cy, h + loeft + .1]), r = cv.getBoundingClientRect(), w = mk.offsetWidth; mk.style.transform = `translate(${klem(q[0] * r.width - w / 2, 8, r.width - w - 8)}px,${Math.max(8, q[1] * r.height - mk.offsetHeight - 14)}px)`; };
  const peg = (e, tryk) => { if (t < .9) return; const r = cv.getBoundingClientRect(), { o, d } = S.m.straale((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height), K = S.m.H.kom; let ny = -1; const s0 = (7 - o[2]) / d[2], s1 = -o[2] / d[2];
    for (let i = 0; i <= 700; i++) { const s = s0 + (s1 - s0) * i / 700, x = o[0] + d[0] * s, y = o[1] + d[1] * s, z = o[2] + d[2] * s, u = Math.floor((x / 17 + .5) * kom.width), v = Math.floor((.5 - y / 24) * kom.height); if (u < 0 || v < 0 || u >= kom.width || v >= kom.height) continue; const id = kom.data[(v * kom.width + u) * 4]; if (id && (z <= (id > 128 ? 0 : K[id - 1][0]) + .02 || i === 700)) { ny = (id > 128 ? id - 128 : id) - 1; break; } }
    if (tryk && ny === valgt && e.pointerType !== 'mouse') ny = -1; if (ny !== valgt) { valgt = ny; if (ny >= 0) { loeft *= .3; if (!mk) { mk = document.createElement('p'); mk.className = 'maerkat'; mk.setAttribute('aria-live', 'polite'); el.append(mk); } const k = S.navne[ny]; mk.innerHTML = `<b>${k[0]}</b>${tal(k[1])} ${en ? 'inhabitants' : 'borgere'}`; } } };
  // ---------- taend og sluk ----------
  const taend = async () => {
    if (S.m || henter) return; henter = true; cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true'); el.querySelector('picture').after(cv); dpr = Math.min(devicePixelRatio || 1, 3); maalop();
    try { S.m = await rum(cv, `${rod}${navn}/`, { env: rod + 'lys/', farve }); if (navn === 'dk' && !kom) { S.navne = await (await fetch(rod + '../data/folketal.json')).json(); const i = new Image(); i.src = `${rod}dk/kom.png`; await i.decode(); const c = document.createElement('canvas'); c.width = i.naturalWidth; c.height = i.naturalHeight; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(i, 0, 0); kom = g.getImageData(0, 0, c.width, c.height); } }
    catch (e) { console.info('3D er ikke tilgængelig her, billedet bliver stående.', e && e.message); cv.remove(); henter = false; S.doed = true; el.classList.add('fast'); return; }
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); S.sluk(true); }); greb(); henter = false; p = .5; ude = 0; t = 1; if (inp) { t = maalT = roert ? maalT : 1; } tegn(); await new Promise(r => requestAnimationFrame(r)); el.classList.add('levende'); rul(); vaagn(); ryd(); };
  S.sluk = tabt => { if (!S.m) return; const m = S.m; S.m = null; el.classList.remove('levende'); valgt = -1; if (mk) mk.classList.remove('paa'); if (!tabt) m.luk(); cv.remove(); if (tabt && synlig) setTimeout(taend, 400); };
  new IntersectionObserver(e => { if (e[e.length - 1].isIntersecting && !S.doed) (document.readyState === 'complete' ? taend : () => addEventListener('load', taend, { once: true }))(); }, { rootMargin: telefon ? '620px' : '900px' }).observe(spar ? document.createElement('i') : el);
  new IntersectionObserver(e => { synlig = e[e.length - 1].isIntersecting; if (synlig) { foer = 0; if (!S.m && !spar && !S.doed) taend(); rul(); vaagn(); } }, { rootMargin: '40px' }).observe(el);
  new ResizeObserver(() => { if (S.m) { maalop(); if (synlig) { tegn(); vaagn(); } } }).observe(el);
}
