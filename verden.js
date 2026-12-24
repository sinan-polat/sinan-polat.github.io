/* Scenerne: prikken er skyder, kortspil, rute og »Find fejlen«. Ingen biblioteker. */
(() => {
  'use strict';
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const en = document.documentElement.lang === 'en', t = (da, eng) => en ? eng : da;
  const rolig = matchMedia('(prefers-reduced-motion: reduce)').matches || !!(navigator.connection && navigator.connection.saveData);   // også når telefonen sparer på data
  const rod = new URL('.', document.currentScript.src).href;
  const klem = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
  const naer = (el, fn, m = '700px') => { const io = new IntersectionObserver(e => { if (e.some(x => x.isIntersecting)) { io.disconnect(); fn(); } }, { rootMargin: m }); io.observe(el); };
  const tal = n => n.toLocaleString(en ? 'en-GB' : 'da-DK');

  // ---------- Scener, der kan rulles frem og tilbage med prikken ----------
  // <div class="scene" data-ruller="dk" data-antal="30" data-lille="1" data-start="0">
  for (const s of $$('[data-ruller]')) {
    const inp = $('input[type=range]', s), cv = document.createElement('canvas'), cx = cv.getContext('2d');
    const lille = s.dataset.lille && matchMedia('(max-width:820px)').matches, n = +s.dataset.antal;
    const mappe = `${rod}img/f/${s.dataset.ruller}${lille ? '-m' : ''}/`, bill = Array(n);
    $('picture', s).after(cv);
    let maal = +inp.value / 1000, nu = maal, roert = false, klar = 0, raf = 0, sidst = -1, fart = .24, begyndt = false; const oy = parseFloat(getComputedStyle(s).getPropertyValue('--oy')) || 50;
    const frem = () => {
      raf = 0; if (klar < Math.min(5, n)) return;
      // Kommer man lige til motivet, spiller det én gang fra begyndelsen. Ellers følger det scroll.
      if (!begyndt) { begyndt = true; if (!roert && !rolig && maal > .8) { nu = 0; fart = .055; } }
      nu += (maal - nu) * fart; if (Math.abs(maal - nu) < .0012) { nu = maal; fart = .24; }
      const slut = nu >= .999;
      let i = Math.round(nu * (n - 1)), k = 0; while (k < n && !bill[i]) { k++; i = Math.round(nu * (n - 1)) + (k % 2 ? 1 : -1) * Math.ceil(k / 2); i = klem(i, 0, n - 1); }
      if (bill[i] && i !== sidst) { if (cv.width !== bill[i].naturalWidth) { cv.width = bill[i].naturalWidth; cv.height = bill[i].naturalHeight; } cx.drawImage(bill[i], 0, 0); sidst = i; }
      if (s.dataset.top) cv.style.objectPosition = `50% ${+s.dataset.top + (oy - s.dataset.top) * nu}%`;   // flad plakat: overskriften med
      s.classList.toggle('ruller', !slut); s.classList.toggle('oppe', slut);
      if (nu !== maal) raf = requestAnimationFrame(frem);
    };
    const saet = v => { maal = klem(v); if (!raf) raf = requestAnimationFrame(frem); };
    const hent = () => {
      const raekke = [], set = new Set(); for (let sk = 8; sk >= 1; sk = sk >> 1) for (let i = 0; i < n; i += sk) if (!set.has(i)) { set.add(i); raekke.push(i); } if (!set.has(n - 1)) raekke.splice(1, 0, n - 1);
      let k = 0; const naeste = () => {
        if (k >= raekke.length) return; const i = raekke[k++], b = new Image(); b.decoding = 'async'; b.src = `${mappe}${String(i).padStart(2, '0')}.webp`;
        const faerdig = () => { sidst = -1; if (!raf) raf = requestAnimationFrame(frem); naeste(); };
        b.decode().then(() => { bill[i] = b; klar++; faerdig(); }).catch(naeste);
      }; naeste(); naeste(); naeste();
    };
    inp.addEventListener('input', () => { roert = true; saet(inp.value / 1000); });
    if (rolig) { inp.addEventListener('pointerdown', hent, { once: true }); inp.addEventListener('focus', hent, { once: true }); }
    else {
      naer(s, () => { nu = 1; hent(); rul(); }, '900px');
      const rul = () => {
        if (roert) return; const r = s.getBoundingClientRect(), h = innerHeight, fra = Math.min(h * .80, h - r.height * .5, r.top + scrollY), til = Math.min(Math.max(h * .12, 100), fra - 60);
        const p = klem((fra - r.top) / (fra - til)); inp.value = Math.round(p * 1000); saet(p);
      };
      addEventListener('scroll', rul, { passive: true }); addEventListener('resize', rul);
    }

    // Kommunen under fingeren
    if (s.dataset.maske) naer(s, async () => {
      const navne = await (await fetch(rod + 'data/folketal.json')).json(), m = new Image(); m.src = `${rod}img/f/${s.dataset.maske}${lille ? '-m' : ''}.png`; await m.decode();
      const c = document.createElement('canvas'); c.width = m.naturalWidth; c.height = m.naturalHeight; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(m, 0, 0);
      const mk = document.createElement('p'); mk.className = 'maerkat'; mk.setAttribute('aria-live', 'polite'); s.append(mk); let gemt = 0;
      const vis = e => {
        if (e.target === inp || !s.classList.contains('oppe')) return mk.classList.remove('paa');
        const r = s.getBoundingClientRect(), sk = Math.max(r.width / c.width, r.height / c.height), ya = (parseFloat(getComputedStyle(cv).objectPosition.split(' ')[1]) || 0) / 100, x = (e.clientX - r.left - r.width / 2) / sk + c.width / 2, y = (e.clientY - r.top - (r.height - c.height * sk) * ya) / sk;
        const d = g.getImageData(klem(x | 0, 0, c.width - 1), klem(y | 0, 0, c.height - 1), 1, 1).data; if (d[2] < 200) return mk.classList.remove('paa');
        const i = Math.round(d[1] / 24) * 11 + Math.round(d[0] / 24) - 1, k = navne[i]; if (!k) return;
        if (gemt !== i) { mk.innerHTML = `<b>${k[0]}</b>${tal(k[1])} ${t('borgere', 'inhabitants')}`; gemt = i; }
        const w = mk.offsetWidth, px = klem(e.clientX - r.left - w / 2, 8, r.width - w - 8), py = Math.max(8, e.clientY - r.top - mk.offsetHeight - (e.pointerType === 'touch' ? 34 : 18));
        mk.style.transform = `translate(${px}px,${py}px)`; mk.classList.add('paa');
      };
      s.addEventListener('pointermove', e => { if (e.pointerType !== 'touch') vis(e); }); s.addEventListener('click', vis); s.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch') mk.classList.remove('paa'); });
      addEventListener('scroll', () => mk.classList.remove('paa'), { passive: true });
    });
  }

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

  // ---------- Forsiden: punktummet i overskriften falder ned og bliver til scenen ----------
  const pod = $('.podie'), punkt = $('.aabning h1 .dot'), rodel = document.documentElement;
  if (pod && punkt && rodel.classList.contains('starter')) {
    const b = $('img', pod), vis = () => rodel.classList.remove('starter');
    const start = () => {
      const p = punkt.getBoundingClientRect(), s = pod.getBoundingClientRect(); if (!pod.animate || scrollY > 40 || s.top > innerHeight * .92) return vis();
      const E = innerWidth <= 900 ? { x: .507, y: .586, b: .954, h: .713 } : { x: .506, y: .637, b: .817, h: .708 };
      const d = document.createElement('i'); d.className = 'prik'; d.style.cssText = `--d:${p.width}px;left:0;top:0`; pod.append(d); punkt.style.opacity = 0;
      const x0 = p.left - s.left, y0 = p.top - s.top, cx = s.width * E.x - p.width / 2, cy = s.height * E.y - p.width / 2;
      d.animate([
        { transform: `translate(${x0}px,${y0}px) scale(1)`, backgroundColor: getComputedStyle(punkt).backgroundColor, easing: 'cubic-bezier(.55,0,.95,.6)' },
        { transform: `translate(${cx}px,${cy}px) scale(1.5,1)`, backgroundColor: '#f0653a', offset: .44, easing: 'cubic-bezier(.13,.9,.25,1)' },
        { transform: `translate(${cx}px,${cy}px) scale(${s.width * E.b / p.width},${s.height * E.h / p.width})`, backgroundColor: '#ee6235' }], { duration: 1100, fill: 'forwards' }).onfinish = () => {
        vis(); const pc = $('picture', pod); pc.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 340, easing: 'cubic-bezier(.2,.8,.3,1)' });
        d.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, delay: 160, fill: 'both' }).onfinish = () => d.remove();
        punkt.style.opacity = ''; punkt.animate([{ transform: 'scale(0)' }, { transform: 'scale(1)' }], { duration: 460, easing: 'cubic-bezier(.3,1.7,.5,1)' });
      };
    };
    Promise.race([b.decode().then(() => 1).catch(() => 0), new Promise(r => setTimeout(r, 2600))]).then(ok => ok ? requestAnimationFrame(start) : vis());
  }
})();
