/* Forsidens drejeskive: træk, tryk, pile og scroll. Selve 3D'en ligger i drej.js. Uden WebGL bliver billedet stående. */
import { motor } from './drej.js';
for (const el of document.querySelectorAll('[data-skive]')) {
  const rolig = matchMedia('(prefers-reduced-motion: reduce)').matches, spar = navigator.connection && navigator.connection.saveData, $ = s => el.querySelector(s), nu = $('.nu'), steder = [...el.querySelectorAll('.steder a')], N = steder.length, G = Math.PI / 180;
  const cv = $('canvas'), klem = (x, a, b) => x < a ? a : x > b ? b : x, blid = x => x < .5 ? 4 * x * x * x : 1 - (2 - 2 * x) ** 3 / 2;
  let m, v = +el.dataset.start, maal = v, fart = 0, traek = null, mx = 0, my = 0, sx = 0, sy = 0, raf = 0, synlig = false, dis = 0, tur = null, sidst = -1, foer = 0, dpr = 1, langsom = 0, film = null, doed = false;
  const mod = i => ((i % N) + N) % N;
  // ---------- hvilket projekt står forrest ----------
  const skilt = () => { const i = mod(Math.round(v)); if (i === sidst) return; sidst = i; const a = steder[i]; nu.href = a.href; nu.style.setProperty('--c', a.style.getPropertyValue('--c')); nu.querySelector('b').textContent = a.textContent; nu.querySelector('.in > span').textContent = a.dataset.t; if (!rolig && nu.animate) nu.firstElementChild.animate([{ opacity: 0, transform: `translateX(${fart > 0 ? 14 : -14}px)` }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2,.8,.3,1)' }); };
  // ---------- kamera ----------
  const B = [[.8, 21, 77, 38.5, .35], [1.15, 20, 82, 33, 1.0], [1.7, 19.5, 90, 28, .5], [2.3, 19, 93, 25.5, .2]];
  const kamera = () => { const a = klem(cv.width / cv.height, .8, 2.3); let i = 0; while (i < B.length - 2 && a > B[i + 1][0]) i++; const p = B[i], q = B[i + 1], t = (a - p[0]) / (q[0] - p[0]), k = n => p[n] + (q[n] - p[n]) * t;
    const rul = rolig ? 0 : klem(scrollY / innerHeight, 0, 1.2); const lys = document.documentElement.dataset.theme !== 'dark';
    return { az: (-90 + v * 360 / N + sx * 4 + rul * 20) * G, el: (k(1) + sy * 2 + rul * 7) * G, d: k(2) - rul * 3, fov: k(3) * G, z: k(4), bag: lys ? [.96, .949, .925] : [.063, .067, .078], dis }; };
  // skyggen (eller genskinnet i det mørke tema) under skiven følger kameraet
  const gulv = document.createElement('i'); gulv.className = 'gulv'; cv.before(gulv);
  const tegn = () => { m.tegn(kamera()); let a = 9, b = -9, c = 9, d = -9; for (let i = 0; i < 32; i++) { const f = i * Math.PI / 16, q = m.paa([33 * Math.cos(f), 33 * Math.sin(f), -3]); a = Math.min(a, q[0]); b = Math.max(b, q[0]); c = Math.min(c, q[1]); d = Math.max(d, q[1]); } const w = (b - a) * 100, h = (d - c) * 100; gulv.style.cssText = `left:${(a * 100 - w * .06).toFixed(2)}%;top:${(c * 100 + h * .1).toFixed(2)}%;width:${(w * 1.12).toFixed(2)}%;height:${(h * 1.06).toFixed(2)}%`; };
  // ---------- løkken kører kun, når noget bevæger sig ----------
  const trin = t => {
    raf = 0; if (!m || doed || !synlig) return; const dt = Math.min(50, t - (foer || t - 16)); foer = t; let igen = false;
    if (tur) { const u = klem((t - tur.t0) / tur.ms, 0, 1); const ny = tur.a + (tur.b - tur.a) * blid(u); fart = ny - v; v = ny; if (u >= 1) { v = maal = tur.slut; tur = null; fart = 0; } igen = true; }
    else if (!traek) { const f = 1 - Math.exp(-dt / 105), d = maal - v; fart = d * f; v += fart; if (Math.abs(d) < .0006) v = maal; else igen = true; } else igen = true;
    const g = 1 - Math.exp(-dt / 140); sx += (mx - sx) * g; sy += (my - sy) * g; if (Math.abs(mx - sx) + Math.abs(my - sy) > .003) igen = true; if (dis < 1) { dis = Math.min(1, dis + dt / 700); igen = true; }
    skilt(); tegn(); if (igen) { if (dt > 30 && dt < 50) { if (++langsom > 24 && dpr > 1.4) { dpr *= .82; langsom = 0; maalop(); } } else langsom = Math.max(0, langsom - 1); vaagn(); } else foer = 0;
  };
  const vaagn = () => { if (!raf && m && !doed) raf = requestAnimationFrame(trin); };
  const maalop = () => { const r = cv.getBoundingClientRect(), k = Math.min(dpr, Math.sqrt(3.4e6 / Math.max(1, r.width * r.height))), w = Math.max(2, Math.round(r.width * k)), h = Math.max(2, Math.round(r.height * k)); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } };
  const drej = i => { tur = null; const k = Math.round(maal), d = ((i - k) % N + N + N / 2) % N - N / 2; maal = k + d; fart = d; brugt(); vaagn(); };
  const brugt = () => { el.classList.add('brugt'); };
  el.querySelectorAll('[data-pil]').forEach(b => b.onclick = () => { tur = null; maal = Math.round(maal) + +b.dataset.pil; fart = +b.dataset.pil; brugt(); if (m) vaagn(); else { v = maal; skilt(); } });
  el.addEventListener('keydown', e => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); tur = null; maal = Math.round(maal) + d; fart = d; brugt(); if (m) vaagn(); else { v = maal; skilt(); } } });
  // ---------- træk og tryk ----------
  cv.addEventListener('pointerdown', e => { if (!m || e.button) return; tur = null; maal = v; traek = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t0: e.timeStamp, h: [], id: e.pointerId }; try { cv.setPointerCapture(e.pointerId); } catch {} vaagn(); });
  cv.addEventListener('pointermove', e => { if (traek && e.pointerId === traek.id) { const br = Math.min(cv.clientWidth, 900) * (cv.clientWidth < 700 ? .78 : .5); v -= (e.clientX - traek.x) / br; maal = v; traek.x = e.clientX; traek.h.push([e.timeStamp, e.clientX]); if (traek.h.length > 6) traek.h.shift(); if (Math.abs(e.clientX - traek.x0) > 8) { brugt(); cv.classList.add('greb'); } vaagn(); } else if (e.pointerType === 'mouse' && !rolig) { const r = cv.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width * 2 - 1; my = (e.clientY - r.top) / r.height * 2 - 1; vaagn(); } });
  cv.addEventListener('pointerleave', () => { mx = my = 0; vaagn(); });
  const slip = (e, afbrudt) => { if (!traek || e.pointerId !== traek.id) return; const T = traek, h = T.h; traek = null; cv.classList.remove('greb'); const br = Math.min(cv.clientWidth, 900) * (cv.clientWidth < 700 ? .78 : .5);
    if (!afbrudt && Math.hypot(e.clientX - T.x0, e.clientY - T.y0) < 8 && e.timeStamp - T.t0 < 500) { const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; let bedst = null; for (let i = 0; i < N; i++) { const a = i * 2 * Math.PI / N, p = m.paa([21.6 * Math.sin(a), -21.6 * Math.cos(a), 5.5]), rb = 11 / p[2] * (cv.height / cv.width < 1 ? 1.35 : 1); const dx = (p[0] - x) * r.width / r.height, dy = p[1] - y, d = Math.hypot(dx, dy * .85) / (rb * 1.25); if (d < 1 && (!bedst || p[2] < bedst.w - 6)) bedst = { i, w: p[2] }; } if (bedst) { if (bedst.i === mod(Math.round(maal))) return nu.click(); return drej(bedst.i); } maal = Math.round(v); return vaagn(); }
    let f = 0; if (h.length > 1) { const a = h[0], b = h[h.length - 1]; if (e.timeStamp - b[0] < 90) f = -(b[1] - a[1]) / Math.max(8, b[0] - a[0]) / br; } maal = Math.round(v + klem(f * 210, -2.2, 2.2)); fart = f; vaagn(); };
  cv.addEventListener('pointerup', e => slip(e)); cv.addEventListener('pointercancel', e => slip(e, true));
  let hjul = 0; cv.addEventListener('wheel', e => { if (Math.abs(e.deltaX) < Math.abs(e.deltaY) * 1.2) return; e.preventDefault(); tur = null; v += e.deltaX / 620; maal = v; brugt(); clearTimeout(hjul); hjul = setTimeout(() => { maal = Math.round(v); vaagn(); }, 130); vaagn(); }, { passive: false });
  addEventListener('scroll', () => { if (synlig) vaagn(); }, { passive: true });
  new ResizeObserver(() => { if (m) { maalop(); if (synlig) { tegn(); vaagn(); } } }).observe(cv);
  new MutationObserver(() => vaagn()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  // ---------- filmen i telefonen spiller, når Hikayahuset er i nærheden ----------
  const spil = () => { if (!film) return; const d = Math.abs(((v - 3) % N + N + N / 2) % N - N / 2) , p = synlig && d < 1.35 && !rolig; if (p && film.paused) film.play().catch(() => {}); else if (!p && !film.paused) film.pause(); };
  const start = async () => {
    try { dpr = Math.min(devicePixelRatio || 1, 3); m = await motor(cv, el.dataset.sti, { navne: el.dataset.navne, dis: 1 }); } catch (e) { console.info('3D er ikke tilgængelig her, billedet bliver stående.', e && e.message); return; }
    doed = false; maalop(); tegn(); requestAnimationFrame(() => { el.classList.add('levende'); vaagn(); });
    let foerste = 1; try { foerste = !sessionStorage.getItem('skive'); sessionStorage.setItem('skive', '1'); } catch {}
    if (foerste && !rolig) setTimeout(() => { if (synlig && !el.classList.contains('brugt') && !traek && scrollY < innerHeight * .5) { tur = { t0: performance.now(), ms: 4600, a: v, b: v + N, slut: v + N }; vaagn(); } }, 900);
    if (el.dataset.film && !spar) { film = document.createElement('video'); film.muted = film.loop = film.playsInline = true; film.preload = 'auto'; film.crossOrigin = 'anonymous'; film.src = el.dataset.film; const ny = () => { if (doed) return; if (synlig && film.readyState > 1) { try { m.film(film); } catch {} vaagn(); } film.requestVideoFrameCallback ? film.requestVideoFrameCallback(ny) : setTimeout(ny, 66); }; film.requestVideoFrameCallback ? film.requestVideoFrameCallback(ny) : setTimeout(ny, 66); setInterval(spil, 300); }
  };
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); doed = true; m = null; el.classList.remove('levende'); }); cv.addEventListener('webglcontextrestored', start);
  new IntersectionObserver(e => { synlig = e[e.length - 1].isIntersecting; if (synlig) { foer = 0; vaagn(); } }, { rootMargin: '60px' }).observe(el);
  skilt(); if (!spar) (document.readyState === 'complete' ? start : () => addEventListener('load', start, { once: true }))();
}
