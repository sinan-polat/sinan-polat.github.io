/* Den lille fyr: billedet er forsiden, og filmen begynder i samme ramme. På telefonen åbner den i fuld skærm. */
(() => {
  'use strict';
  const boks = document.querySelector('#lf-film');
  if (!boks) return;
  const v = boks.querySelector('video'), start = boks.querySelector('.lf-start'), tekst = start.querySelector('b');
  const valg = [...document.querySelectorAll('[data-lf]')], info = document.querySelector('#lf-info');
  const rolig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const telefon = matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 600;
  let ur, fokus = false;

  // Forsiden: plip, plip, lys. Kommer billederne ikke hurtigt, lyser han bare
  if (boks.classList.contains('moerk')) {
    const billeder = [...boks.querySelectorAll('.lf-bag img')];
    const hent = Promise.all(billeder.map(b => b.decode ? b.decode() : Promise.resolve())).then(() => true, () => false);
    Promise.race([hent, new Promise(ok => setTimeout(ok, 2500, false))]).then(klar => {
      boks.classList.remove('moerk');
      if (klar && !boks.classList.contains('spiller')) boks.classList.add('proever');
    });
    boks.addEventListener('animationend', () => boks.classList.remove('proever'));
  }

  const fil = b => telefon && b.dataset.lille || b.dataset.lf;
  const styr = () => { v.controls = true; };
  // Browserens knapper kommer først frem, når man rører ved filmen
  const rent = () => { v.controls = false; ['pointermove', 'pointerdown'].forEach(n => v.addEventListener(n, styr, { once: true })); };
  const venter = ja => { clearTimeout(ur); if (ja) ur = setTimeout(() => boks.classList.add('venter'), 350); else boks.classList.remove('venter'); };
  const vis = () => { venter(false); boks.classList.remove('proever', 'moerk'); boks.classList.add('spiller'); if (fokus) { fokus = false; v.tabIndex = 0; v.focus({ preventScroll: true }); } };
  const forside = () => {
    v.pause(); venter(false); boks.classList.remove('spiller');
    tekst.textContent = v.ended || v.currentTime < 1 ? 'Se filmen' : 'Se videre';
  };
  const vaelg = n => {
    valg.forEach((b, i) => b.setAttribute('aria-pressed', String(i === n)));
    info.textContent = valg[n].dataset.info;
    if (v.dataset.nu === String(n)) return;
    v.dataset.nu = n;
    boks.classList.toggle('lavet', n === 1);
    v.src = fil(valg[n]);
    v.setAttribute('aria-label', valg[n].dataset.navn);
  };

  function spil(n, tid, tastatur) {
    vaelg(n);
    if (tid !== null) {
      const hen = () => { v.currentTime = tid; };
      if (v.readyState) hen(); else v.addEventListener('loadedmetadata', hen, { once: true });
    }
    if (telefon) { v.removeAttribute('playsinline'); styr(); }        // iPhone åbner selv i fuld skærm
    if (!boks.classList.contains('spiller')) venter(true);
    const p = v.play();                                              // inde i selve trykket, så lyden må starte
    if (p) p.catch(e => { if (e.name !== 'AbortError') { vis(); styr(); } });
    if (telefon && !v.webkitEnterFullscreen && v.requestFullscreen) {
      v.requestFullscreen().then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape')).catch(() => {});
    } else if (!telefon) {
      boks.scrollIntoView({ block: 'nearest', behavior: rolig ? 'auto' : 'smooth' });
      if (tastatur) { fokus = true; styr(); } else rent();
    }
  }

  v.hidden = false;
  v.addEventListener('playing', vis);
  v.addEventListener('pause', () => { if (!v.ended) styr(); });
  v.addEventListener('ended', styr);
  v.addEventListener('error', () => { if (v.getAttribute('src')) { vis(); styr(); } });
  v.addEventListener('webkitendfullscreen', forside);
  document.addEventListener('fullscreenchange', () => { if (telefon && !document.fullscreenElement) forside(); });

  start.setAttribute('role', 'button');
  start.addEventListener('pointerenter', () => { if (!v.getAttribute('src')) { v.preload = 'auto'; vaelg(0); } }, { once: true });
  start.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    const videre = tekst.textContent === 'Se videre';
    spil(videre ? +v.dataset.nu : 0, videre ? null : 0, e.detail === 0);
  });
  start.addEventListener('keydown', e => { if (e.key === ' ') { e.preventDefault(); start.click(); } });
  document.querySelector('.lf-om .picker').hidden = false;
  valg.forEach((b, n) => b.addEventListener('click', e => spil(n, 0, e.detail === 0)));
  document.querySelectorAll('.lf-scener [data-t]').forEach(a => a.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    spil(0, +a.dataset.t, e.detail === 0);
  }));
})();
