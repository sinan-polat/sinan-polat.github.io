/* Ret vinkel: bolden i billedet er afspilleren.
   Når man trykker, hopper den op og lander som punktummet i filmens titel. Derfra tager filmen over. */
(() => {
  'use strict';
  const boks = document.querySelector('#rv-film');
  if (!boks) return;
  const v = boks.querySelector('video'), start = boks.querySelector('.rv-start'), bold = start.querySelector('.rv-bold');
  const valg = [...document.querySelectorAll('[data-rv]')], info = document.querySelector('#rv-info');
  const rolig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const PRIK = { x: .9165, y: .2548, d: .02687 };      // punktummets plads og størrelse i filmens første billede
  let gaar = false, vaek = false;

  // Browserens egne knapper kommer først frem, når man rører ved filmen, så de hverken dækker titlen eller slutbilledet
  const styr = () => { v.controls = true; };
  const rent = () => { v.controls = false; ['pointermove', 'pointerdown'].forEach(n => v.addEventListener(n, styr, { once: true })); };
  const ryd = () => { vaek = true; start.hidden = true; };
  const spil = () => { const p = v.play(); if (p) p.catch(e => { if (e.name !== 'AbortError') { ryd(); styr(); } }); };
  const frem = () => boks.scrollIntoView({ block: 'nearest', behavior: rolig ? 'auto' : 'smooth' });

  v.controls = false;
  start.hidden = false;
  document.querySelector('.rv .picker').hidden = false;
  v.addEventListener('pause', () => { if (!v.ended) styr(); });
  v.addEventListener('ended', rent);
  v.addEventListener('error', () => { ryd(); styr(); });
  start.addEventListener('pointerenter', () => { v.preload = 'auto'; }, { once: true });

  // Boldens spring fra broen til titlen
  function hop() {
    const f = boks.getBoundingClientRect(), d = bold.offsetWidth, x0 = bold.offsetLeft, y0 = bold.offsetTop + d;
    const nu = getComputedStyle(bold).transform, r = PRIK.d * f.width / d, k = [], ialt = 800;
    const ved = (px, py, sx, sy, ms) => k.push({ transform: `translate(${px - x0}px,${py - y0 + d / 2 * sy}px) scale(${sx},${sy})`, offset: ms / ialt });
    const x1 = PRIK.x * f.width, y1 = PRIK.y * f.height, hoejt = .17 * f.height;
    k.push({ transform: nu === 'none' ? 'translate(0px,0px) scale(1,1)' : nu, offset: 0 });
    ved(x0, y0 - d / 2 * .86, 1.1, .86, 110);
    for (let i = 1; i <= 20; i++) {
      const u = i / 20, s = 1 + (r - 1) * u * u * (3 - 2 * u), st = .1 * (1 - Math.abs(2 * u - 1)) + .03 * (1 - u);
      ved(x0 + (x1 - x0) * u, (y0 - d / 2) + (y1 - y0 + d / 2) * u - 4 * hoejt * u * (1 - u), s * (1 - st * .6), s * (1 + st), 110 + 530 * u);
    }
    ved(x1, y1 + PRIK.d * f.width / 2 * .2, r * 1.18, r * .8, 700);
    ved(x1, y1, r, r, ialt);
    start.classList.add('gaar');
    return bold.animate(k, { duration: ialt, fill: 'forwards' }).finished;
  }
  // Er nettet langsomt, trækker punktummet vejret, til filmen er klar
  const klar = () => new Promise(ok => {
    let pust;
    const t0 = performance.now(), se = () => {
      if (v.currentTime > .02 || v.error || vaek) { if (pust) pust.cancel(); return ok(); }
      if (!pust && !rolig && performance.now() - t0 > 350) {
        const i = bold.querySelector('i');
        pust = i.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.45)' }, { transform: 'scale(1)' }], { duration: 1000, iterations: Infinity, easing: 'ease-in-out' });
      }
      requestAnimationFrame(se);
    };
    se();
  });

  async function begynd(tastatur) {
    if (gaar) return;
    gaar = true;
    spil();                                            // inde i selve trykket, så lyden må starte
    if (!rolig && bold.animate) await hop();
    await klar();
    if (!vaek) {
      if (!rolig && start.animate) await start.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, fill: 'forwards' }).finished;
      ryd();
    }
    frem();                                            // når punktummet er landet, glider hele filmen på plads
    if (tastatur) { styr(); v.focus({ preventScroll: true }); } else setTimeout(rent, 900);
  }
  start.addEventListener('click', e => begynd(e.detail === 0));

  // Filmen eller "Sådan er den lavet"
  const vis = n => {
    valg.forEach((b, i) => b.setAttribute('aria-pressed', String(i === n)));
    info.textContent = valg[n].dataset.info;
    if (v.getAttribute('src') === valg[n].dataset.rv) return;
    v.removeAttribute('poster');
    v.src = valg[n].dataset.rv;
    v.setAttribute('aria-label', valg[n].dataset.navn);
  };
  valg.forEach((b, n) => b.addEventListener('click', e => {
    if (n === 0 && !vaek) return begynd(e.detail === 0);
    vis(n); ryd(); frem(); v.currentTime = 0;
    if (e.detail === 0) styr(); else rent();
    spil();
  }));

  // De tre vinkler hopper til deres sted i filmen
  document.querySelectorAll('.rv-trin [data-t]').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    const hen = () => { v.currentTime = +a.dataset.t; };
    vis(0); ryd(); frem();
    if (v.readyState) hen(); else v.addEventListener('loadedmetadata', hen, { once: true });
    if (e.detail === 0) styr(); else rent();
    spil();
  }));
})();
