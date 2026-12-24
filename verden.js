/* Kortspil, rute og »Find fejlen«. 3D-scenerne ligger i 3d/scener.js. Ingen biblioteker. */
(() => {
  'use strict';
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const en = document.documentElement.lang === 'en', t = (da, eng) => en ? eng : da;
  const rolig = matchMedia('(prefers-reduced-motion: reduce)').matches || !!(navigator.connection && navigator.connection.saveData);   // også når telefonen sparer på data
  const rod = new URL('.', document.currentScript.src).href;
  const klem = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
  const naer = (el, fn, m = '700px') => { const io = new IntersectionObserver(e => { if (e.some(x => x.isIntersecting)) { io.disconnect(); fn(); } }, { rootMargin: m }); io.observe(el); };
  const tal = n => n.toLocaleString(en ? 'en-GB' : 'da-DK');

  // ---------- 15 spørgsmål ----------
  const spil = $('.spil');
  if (spil) naer(spil, async () => {
    const D = await (await fetch(rod + 'data/kort.json')).json(), bunke = $('.bunke', spil), farver = $('.farver', spil), knap = $('.traek', spil), sig = $('.sig', spil);
    let farve = '', igen = [], kort = null, laast = false;
    const ik = k => { const v = D.ikoner[k]; return `<svg viewBox="${v.b}" aria-hidden="true">${v.d.map(d => `<path d="${d}"/>`).join('')}</svg>`; };
    const nyt = () => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'kk'; b.setAttribute('aria-label', 'Vend kortet');
      b.innerHTML = '<span class="bag"><i></i><i></i><i></i></span><span class="for"></span>'; b.onclick = traek; bunke.append(b); return b;
    };
    const naeste = () => { const m = D.kort.filter(k => !farve || k.s === farve); if (!igen.length || !igen.every(k => m.includes(k))) igen = m.filter(k => k !== (kort && kort.k)).sort(() => Math.random() - .5); return igen.pop() || m[0]; };
    const traek = () => {
      if (laast) return; laast = true; const k = naeste(), gl = kort && kort.el, c = k.s === 'boer' ? '#d63f49' : D.farver[k.s].c;
      const el = gl && gl.classList.contains('vendt') ? nyt() : gl || nyt();
      if (gl && gl !== el) { bunke.insertBefore(el, gl); gl.classList.add('ud'); setTimeout(() => gl.remove(), 300); }
      $('.for', el).style.setProperty('--c', c); $('.for', el).innerHTML = `<span class="hj"><b>${k.n}</b><span>${D.farver[k.s].t}</span></span>${ik(k.i)}<span class="sp">${k.q}</span><span class="pr">${k.p}</span>`;
      setTimeout(() => { el.classList.add('vendt'); el.setAttribute('aria-label', 'Træk et nyt kort'); sig.textContent = `${D.farver[k.s].t} ${k.q}`; laast = false; }, gl && gl !== el ? 150 : 20);
      kort = { el, k }; knap.textContent = 'Træk et nyt kort';
    };
    for (const b of $$('button', farver)) {
      const id = b.dataset.s;
      b.onclick = () => { farve = farve === id ? '' : id; $$('button', farver).forEach(x => x.setAttribute('aria-pressed', String(x === b && !!farve))); igen = []; traek(); };
    }
    kort = { el: nyt(), k: null }; knap.onclick = traek;
    // Det første kort vender sig selv, når bunken kan ses
    new IntersectionObserver((e, io) => { if (e.some(x => x.isIntersecting)) { io.disconnect(); if (!kort.k) setTimeout(() => { if (!kort.k) traek(); }, 500); } }, { threshold: .6 }).observe(bunke);
  });

  // ---------- Ruten ----------
  const rute = $('.rute');
  if (rute) naer(rute, async () => {
    const R = await (await fetch(rod + 'data/rute.json')).json(), cv = $('canvas', rute), g = cv.getContext('2d'), prik = $('b', rute), dk = $$('i', rute);
    const L = []; let sum = 0;
    for (const q of R) for (let i = 2; i < q.length; i += 2) { const l = Math.hypot(q[i] - q[i - 2], q[i + 1] - q[i - 1]); L.push([q[i - 2], q[i - 1], q[i], q[i + 1], sum, l]); sum += l; }
    let B, S, maal = 0, nu = 0, raf = 0;
    const maalop = () => { const r = rute.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2.5); B = r.width; cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d); S = cv.width / 4195.28; };
    const tegn = () => {
      const h = nu * sum; let e = L[0]; g.clearRect(0, 0, cv.width, cv.height); g.beginPath(); g.lineWidth = Math.max(1.1, cv.width / 760); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = '#111';
      for (const s of L) { if (s[4] > h) break; e = s; const u = Math.min(1, (h - s[4]) / (s[5] || 1)); g.moveTo(s[0] * S, s[1] * S); g.lineTo((s[0] + (s[2] - s[0]) * u) * S, (s[1] + (s[3] - s[1]) * u) * S); }
      g.stroke(); g.clearRect(355 * S, 4449 * S, 2046 * S, 769 * S); const u = Math.min(1, (h - e[4]) / (e[5] || 1)), k = B / 4195.28; prik.style.transform = `translate(${(e[0] + (e[2] - e[0]) * u) * k}px,${(e[1] + (e[3] - e[1]) * u) * k}px)`;
      dk.forEach(i => i.classList.toggle('vk', nu >= +i.dataset.t));
    };
    const loeb = () => { raf = 0; nu += (maal - nu) * .13; if (Math.abs(maal - nu) < .0006) nu = maal; tegn(); if (nu !== maal) raf = requestAnimationFrame(loeb); };
    const rul = () => { const r = rute.getBoundingClientRect(); maal = rolig ? 1 : klem((innerHeight * .86 - r.top) / (r.height * .92)); if (rolig) nu = 1; if (!raf) raf = requestAnimationFrame(loeb); };
    maalop(); rul(); addEventListener('scroll', rul, { passive: true }); addEventListener('resize', () => { maalop(); tegn(); rul(); });
  });

  // ---------- Find fejlen ----------
  const fejl = $('.fejl');
  if (fejl) {
    const gi = $('.gitter', fejl), ud = $('.fejltekst .svar'), igen = $('.fejltekst .igen'), giv = $('.fejltekst .giv'); let fra = 0, den;
    const nyt = () => {
      fejl.classList.remove('fundet'); fra = 0; const n = matchMedia('(max-width:820px)').matches ? 49 : 42; let f; do f = Math.floor(Math.random() * n); while (f === nyt.f || f < 7); nyt.f = f;
      $$('button', gi).forEach((b, i) => { b.className = ''; b.textContent = i === f ? '52' : '25'; if (i === f) den = b; b.onclick = () => proev(b); });
      ud.textContent = 'Ét af tallene er forkert. Kan du finde det?'; igen.hidden = true; giv.hidden = false;
    };
    const slut = tekst => { den.classList.add('den'); den.append(document.createElement('i')); requestAnimationFrame(() => fejl.classList.add('fundet')); ud.textContent = tekst; igen.hidden = false; giv.hidden = true; };
    const proev = b => {
      if (fejl.classList.contains('fundet')) return;
      if (b === den) { const s = Math.max(1, Math.round((performance.now() - fra) / 1000)); slut(`Fundet på ${s} ${s === 1 ? 'sekund' : 'sekunder'}. FLIS Momskontrol leder på samme måde efter posteringer, der stikker ud.`); }
      else { b.classList.remove('nej'); void b.offsetWidth; b.classList.add('nej'); }
    };
    igen.onclick = () => { nyt(); fra = performance.now(); }; giv.onclick = () => slut('Der var den. FLIS Momskontrol leder på samme måde efter posteringer, der stikker ud.');
    nyt(); new IntersectionObserver((e, io) => { if (e.some(x => x.isIntersecting)) { fra = performance.now(); io.disconnect(); } }, { threshold: .6 }).observe(fejl);
  }
})();
