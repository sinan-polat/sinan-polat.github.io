/* Sinan Polat – portfolio. Tema, menu, prikken, sidebladrer og film. */
(() => {
  'use strict';
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const root = document.documentElement, en = root.lang === 'en', t = (da, eng) => en ? eng : da;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, mouse = matchMedia('(pointer: fine)').matches;

  // Lyst og mørkt
  const theme = $('#theme');
  if (theme) theme.onclick = () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    try { localStorage.setItem('polat', next); } catch (e) {}
    $('meta[name="theme-color"]').content = next === 'dark' ? '#101114' : '#f5f2ec';
  };

  // Menu på mobil
  const menu = $('#menu'), nav = $('#nav'), top = $('.top');
  const setMenu = on => { nav.classList.toggle('open', on); document.body.classList.toggle('locked', on); menu.setAttribute('aria-expanded', String(on)); menu.textContent = on ? t('Luk', 'Close') : 'Menu'; };
  if (menu) {
    menu.onclick = () => setMenu(!nav.classList.contains('open'));
    nav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
    addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menu.focus(); } });
    matchMedia('(min-width:901px)').addEventListener('change', () => setMenu(false));
  }
  const stuck = () => top && top.classList.toggle('stuck', scrollY > 8);
  addEventListener('scroll', stuck, { passive: true }); stuck();

  // Bladr i sider: <button data-pages="3" data-dir="/work/x/" data-title="…" data-pdf="…">
  const openers = $$('[data-pages]');
  if (openers.length) {
    const v = document.createElement('dialog'); v.className = 'viewer';
    v.innerHTML = `<header><p><b></b><span></span></p><a target="_blank" rel="noopener">PDF</a><button type="button" class="x">${t('Luk', 'Close')}</button></header><div class="pg"><button type="button" class="p" aria-label="${t('Forrige side', 'Previous page')}">‹</button><figure><img alt=""></figure><button type="button" class="n" aria-label="${t('Næste side', 'Next page')}">›</button></div>`;
    document.body.append(v);
    let pages = [], i = 0, title = '';
    const show = n => {
      i = (n + pages.length) % pages.length;
      $('img', v).src = pages[i]; $('img', v).alt = `${title}, ${t('side', 'page')} ${i + 1}`;
      $('header span', v).textContent = pages.length > 1 ? `${i + 1} ${t('af', 'of')} ${pages.length}` : '';
    };
    openers.forEach(b => b.addEventListener('click', () => {
      pages = b.dataset.dir.split(',').flatMap(d => Array.from({ length: +b.dataset.pages }, (_, k) => `${d}${k + 1}.jpg`));
      title = b.dataset.title; $('header b', v).textContent = title;
      const a = $('header a', v); a.hidden = !b.dataset.pdf; if (b.dataset.pdf) a.href = b.dataset.pdf;
      $$('.pg button', v).forEach(k => { k.hidden = pages.length < 2; });
      show(+(b.dataset.start || 1) - 1); v.showModal(); $('.x', v).focus();
    }));
    $('.p', v).onclick = () => show(i - 1); $('.n', v).onclick = () => show(i + 1); $('.x', v).onclick = () => v.close();
    v.addEventListener('keydown', e => { if (e.key === 'ArrowRight') show(i + 1); if (e.key === 'ArrowLeft') show(i - 1); });
    let sx = null;
    v.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
    v.addEventListener('touchend', e => { const d = e.changedTouches[0].clientX - sx; if (Math.abs(d) > 50 && pages.length > 1) show(i + (d < 0 ? 1 : -1)); });
  }

  // Korte loops kører kun, når de kan ses. Ved reduceret bevægelse vises stillbilledet.
  const loops = $$('video[data-loop]');
  if (loops.length && !calm) {
    const io = new IntersectionObserver(es => es.forEach(e => { e.isIntersecting ? e.target.play().catch(() => {}) : e.target.pause(); }), { threshold: .25 });
    loops.forEach(l => io.observe(l));
  }
})();
