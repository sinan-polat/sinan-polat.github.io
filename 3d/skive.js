/* Forsidens drejeskive. Linkene virker også med et stillbillede. */
import { motor } from './drej.js?v=3';
import { projekter } from './ram.js?v=3';

for (const el of document.querySelectorAll('[data-skive]')) {
  const $ = s => el.querySelector(s), cv = $('canvas'), nu = $('.nu');
  const links = [...el.querySelectorAll('.steder a')];
  const steder = [...links].sort((a, b) => a.dataset.id - b.dataset.id);
  const N = steder.length, G = Math.PI / 180, mod = i => ((i % N) + N) % N;
  const klem = (x, a, b) => Math.max(a, Math.min(b, x));
  const ro = matchMedia('(prefers-reduced-motion: reduce)');
  const spar = navigator.connection?.saveData;
  const lys = new Float32Array(N);
  let m, v = +el.dataset.start, maal = v, fart = 0, traek = null, hjul = 0;
  let valgt = -1, peger = -1, synlig = false, raf = 0, foer = 0, dpr = 1, langsom = 0;
  let film, filmRamme, spiller = false, oversigt = false;

  // Link og nummer skifter med det samme ved tryk på en pil.
  function skilt(i) {
    if (i === valgt) return;
    const a = steder[i], tekst = $('.in');
    nu.href = a.href;
    $('.nummer b').textContent = String(links.indexOf(a) + 1).padStart(2, '0');
    $('.in b').textContent = a.textContent;
    $('.in span').textContent = a.dataset.t;
    if (valgt >= 0 && !ro.matches && !traek && !hjul) {
      const dx = mod(i - valgt) <= N / 2 ? 8 : -8;
      tekst.getAnimations().forEach(x => x.cancel());
      tekst.animate([{ opacity: .4, transform: 'translateX(' + dx + 'px)' }, { opacity: 1, transform: 'none' }],
        { duration: 180, easing: 'cubic-bezier(.2,.8,.3,1)' });
    }
    valgt = i;
  }

  // Kameraets vandrette retning følger kun pladen, så skiltet altid passer.
  const B = [[.8, 21, 77, 38.5, .35], [1.15, 20, 82, 33, 1], [1.7, 19.5, 90, 28, .5], [2.3, 19, 93, 25.5, .2]];
  function kamera() {
    const a = klem(cv.width / cv.height, .8, 2.3);
    let i = 0;
    while (i < B.length - 2 && a > B[i + 1][0]) i++;
    const p = B[i], q = B[i + 1], t = (a - p[0]) / (q[0] - p[0]), k = n => p[n] + (q[n] - p[n]) * t;
    const rul = ro.matches ? 0 : klem(scrollY / innerHeight, 0, 1);
    const lysBag = document.documentElement.dataset.theme !== 'dark';
    return { az: (-90 + v * 360 / N) * G, el: (k(1) + rul * 4) * G, d: k(2) - rul * 2,
      fov: k(3) * G, z: k(4), bag: lysBag ? [.96, .949, .925] : [.063, .067, .078], lys };
  }
  const gulv = document.createElement('i');
  gulv.className = 'gulv';
  cv.before(gulv);
  function tegn() {
    const k = kamera();
    m.tegn(k);
    // Skyggens udstrækning er uafhængig af skivens rotation.
    const x = Math.cos(k.az), y = Math.sin(k.az);
    const kant = (s, t) => m.paa([33 * (s * x - t * y), 33 * (s * y + t * x), -3]);
    const a = kant(-1, 0)[1], b = kant(1, 0)[1];
    const bredde = 2.36 * (kant(0, 1)[0] - .5);
    gulv.style.cssText = `left:${(50 - 50 * bredde).toFixed(2)}%;top:${(90 * a + 10 * b).toFixed(2)}%;width:${(100 * bredde).toFixed(2)}%;height:${(106 * (b - a)).toFixed(2)}%`;
  }
  function maalop() {
    const r = cv.getBoundingClientRect(), k = Math.min(dpr, Math.sqrt(3.4e6 / Math.max(1, r.width * r.height)));
    const w = Math.max(2, Math.round(r.width * k)), h = Math.max(2, Math.round(r.height * k));
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  }

  // Film indlæses først ved Hikayahuset. Ingen løbende timer, når den er væk.
  function filmBillede() {
    if (!spiller || !m || film.paused) return;
    if (film.readyState >= 2) {
      m.film(film);
      vaagn();
    }
    filmRamme = film.requestVideoFrameCallback ? film.requestVideoFrameCallback(filmBillede) : setTimeout(filmBillede, 66);
  }
  function afspil() {
    const vis = !!m && synlig && !oversigt && !document.hidden && !ro.matches && !spar && valgt === 3 && !traek && !hjul && !!el.dataset.film;
    if (vis === spiller) return;
    spiller = vis;
    if (!vis) {
      film.pause();
      if (film.cancelVideoFrameCallback) film.cancelVideoFrameCallback(filmRamme);
      else clearTimeout(filmRamme);
      return;
    }
    if (!film) {
      film = document.createElement('video');
      film.muted = film.loop = film.playsInline = true;
      film.src = el.dataset.film;
    }
    film.play().then(filmBillede).catch(() => {});
  }

  function vaagn() {
    if (!raf && m && synlig && !document.hidden) raf = requestAnimationFrame(trin);
  }
  function trin(t) {
    raf = 0;
    if (!m || !synlig || document.hidden) return;
    const dt = foer ? klem(t - foer, 1, 64) : 16;
    let igen = false;
    if (!traek && !hjul && v !== maal) {
      // Kritisk dæmpning. Farten fra fingeren fortsætter, når man slipper.
      const k = 17, s = dt / 1000, d = v - maal, b = fart + k * d, f = Math.exp(-k * s);
      v = maal + (d + b * s) * f;
      fart = (fart - k * b * s) * f;
      if (ro.matches || (Math.abs(v - maal) < .001 && Math.abs(fart) < .02)) { v = maal; fart = 0; }
      else igen = true;
    }
    for (let i = 0; i < N; i++) {
      const ny = i === (peger < 0 ? valgt : peger) ? 1 : 0;
      if (Math.abs(ny - lys[i]) < .01 || ro.matches) lys[i] = ny;
      else { lys[i] += (ny - lys[i]) * (1 - Math.exp(-dt / 58)); igen = true; }
    }
    if (igen && dt > 30 && dpr > 1.4) {
      if (++langsom > 20) { dpr *= .82; langsom = 0; maalop(); }
    } else langsom = Math.max(0, langsom - 1);
    tegn();
    afspil();
    foer = igen ? t : 0;
    if (igen) vaagn();
  }

  // Skilt ved musen. Kun synlig geometri kan rammes, også når ting overlapper.
  const tip = document.createElement('span');
  tip.className = 'skive-tip';
  tip.setAttribute('aria-hidden', 'true');
  cv.after(tip);
  function peg(i = -1) {
    if (i === peger) return;
    peger = i;
    cv.classList.toggle('ramt', i >= 0);
    tip.classList.toggle('paa', i >= 0);
    if (i >= 0) tip.textContent = steder[i].textContent;
    vaagn();
  }
  function ram(e) {
    const r = cv.getBoundingClientRect();
    return m.ram((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
  }
  function stopHjul() { clearTimeout(hjul); hjul = 0; }
  function drej(ny, hastighed = 0) {
    stopHjul();
    peg();
    maal = ny;
    fart = hastighed;
    if (!m || ro.matches) { v = maal; fart = 0; }
    skilt(mod(Math.round(maal)));
    vaagn();
  }
  el.querySelectorAll('[data-pil]').forEach(b => b.onclick = () => {
    if (!traek) drej(Math.round(maal) + Number(b.dataset.pil));
  });
  $('.skive-nav').addEventListener('keydown', e => {
    if (traek || e.altKey || e.ctrlKey || e.metaKey) return;
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (d) { e.preventDefault(); drej(Math.round(maal) + d); }
  });

  // Bredden af ét trin er buelængden forrest på skiven målt i CSS-pixels.
  function trinBredde() {
    const k = kamera();
    const dybde = m.paa([21.6 * Math.cos(k.az), 21.6 * Math.sin(k.az), 5.5])[2];
    return 21.6 * Math.PI / N * cv.clientHeight / (Math.tan(k.fov / 2) * dybde);
  }
  cv.addEventListener('pointerdown', e => {
    if (!m || oversigt || e.button !== 0 || !e.isPrimary || traek) return;
    const tilbage = hjul ? Math.round(v) : maal;
    stopHjul();
    peg();
    traek = { id: e.pointerId, x: e.clientX, y: e.clientY, tid: e.timeStamp, fra: v, tilbage, bredde: trinBredde(),
      flyttet: false, spor: [[e.timeStamp, e.clientX]] };
    maal = v; fart = 0;
    cv.setPointerCapture(e.pointerId);
    afspil();
  });
  cv.addEventListener('pointermove', e => {
    if (!m) return;
    if (!traek) {
      if (e.pointerType !== 'mouse' || hjul || v !== maal) return;
      peg(ram(e));
      if (peger >= 0) {
        const x = klem(e.offsetX + 16, 8, cv.clientWidth - tip.offsetWidth - 8);
        tip.style.transform = `translate(${x}px,${Math.max(8, e.offsetY - 48)}px)`;
      }
      return;
    }
    if (e.pointerId !== traek.id) return;
    const dx = e.clientX - traek.x, dy = e.clientY - traek.y;
    if (Math.hypot(dx, dy) > 7) traek.flyttet = true;
    if (!traek.flyttet || (traek.spor.length === 1 && Math.abs(dx) < Math.abs(dy))) return;
    cv.classList.add('greb');
    const spor = traek.spor;
    spor.push([e.timeStamp, e.clientX]);
    while (spor.length > 2 && e.timeStamp - spor[0][0] > 85) spor.shift();
    v = maal = traek.fra - dx / traek.bredde;
    skilt(mod(Math.round(v)));
    vaagn();
  });
  cv.addEventListener('pointerleave', () => peg());
  function slip(e) {
    if (!traek || e.pointerId !== traek.id) return;
    const T = traek, afbrudt = e.type !== 'pointerup';
    traek = null;
    cv.classList.remove('greb');
    if (!afbrudt && !T.flyttet && Math.hypot(e.clientX - T.x, e.clientY - T.y) <= 7 && e.timeStamp - T.tid < 550) {
      const i = ram(e);
      if (i >= 0) {
        if (e.ctrlKey || e.metaKey) window.open(steder[i].href, '_blank', 'noopener');
        else steder[i].click();
      }
    }
    // Et lodret rul eller tryk i luften ændrer ikke den oprindelige vinkel.
    if (T.spor.length === 1) return drej(T.tilbage);
    const a = T.spor[0], b = T.spor.at(-1);
    let f = 0;
    if (!afbrudt && !ro.matches && e.timeStamp - b[0] < 85)
      f = klem((a[1] - b[1]) * 1000 / Math.max(12, b[0] - a[0]) / T.bredde, -10, 10);
    drej(Math.round(v + f * .15), f);
  }
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) cv.addEventListener(type, slip);
  cv.addEventListener('wheel', e => {
    if (!m || traek || e.ctrlKey || !e.deltaX || Math.abs(e.deltaX) < Math.abs(e.deltaY) * 1.2) return;
    e.preventDefault();
    peg();
    const px = e.deltaX * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? cv.clientWidth : 1);
    v += px / trinBredde();
    maal = v;
    skilt(mod(Math.round(v)));
    stopHjul();
    hjul = setTimeout(() => drej(Math.round(v)), 130);
    vaagn();
  }, { passive: false });

  // Når 3D ikke er tilgængelig, er billedet, pilene og alle links stadig brugbare.
  async function start() {
    try {
      dpr = Math.min(devicePixelRatio || 1, 3);
      m = await motor(cv, el.dataset.sti, { navne: el.dataset.navne, projekter });
      maalop();
      lys.fill(0); lys[valgt] = 1;
      tegn();
      el.classList.add('levende');
      vaagn();
    } catch (e) {
      m = null;
      console.info('3D er ikke tilgængelig her, billedet bliver stående.', e.message);
    }
  }
  cv.addEventListener('webglcontextlost', e => {
    e.preventDefault();
    m = null; traek = null; stopHjul(); peg(); afspil();
    cv.classList.remove('greb'); el.classList.remove('levende');
  });
  cv.addEventListener('webglcontextrestored', start);
  $('.steder').addEventListener('toggle', e => {
    oversigt = e.newState === 'open';
    peg(); afspil();
  });
  new IntersectionObserver(es => {
    synlig = es.at(-1).isIntersecting;
    foer = 0; afspil(); vaagn();
  }).observe(cv);
  new ResizeObserver(() => { if (m) { peg(); maalop(); vaagn(); } }).observe(cv);
  new MutationObserver(vaagn).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  addEventListener('scroll', () => { peg(); if (!ro.matches) vaagn(); }, { passive: true });
  document.addEventListener('visibilitychange', () => { afspil(); vaagn(); });
  ro.addEventListener('change', () => { afspil(); vaagn(); });
  skilt(mod(Math.round(v)));
  el.classList.add('klar');
  if (!spar) start();
}
