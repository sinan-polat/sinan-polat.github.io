/* Når man åbner et projekt, følger kortets billede med over på siden – og tilbage igen.
   Kun i browsere, der kan det. Andre skifter side som normalt. */
(() => {
  if (!('onpagereveal' in window)) return;
  const kort = u => u && [...document.querySelectorAll('.gallery a.pj')].find(a => a.href === u);
  const motiv = u => { const k = kort(u); if (k) return k.querySelector('.st'); let s; try { s = location.hash && document.querySelector(location.hash + ' .scene'); } catch {} return s || document.querySelector('main .scenefig, main .fig'); };
  const synlig = e => { if (!e) return; const r = e.getBoundingClientRect(); return r.bottom > 120 && r.top < innerHeight - 60 ? e : 0; };
  const ryd = () => document.querySelectorAll('[style*="view-transition-name"]').forEach(e => e.style.removeProperty('view-transition-name'));
  const saet = (vt, u) => { ryd(); const e = synlig(motiv(u)); if (!e) return; e.style.viewTransitionName = 'motiv'; vt.finished.then(ryd, ryd); };
  addEventListener('pageswap', e => { if (e.viewTransition && e.activation) saet(e.viewTransition, e.activation.entry && e.activation.entry.url); });
  addEventListener('pagereveal', e => { const a = window.navigation && navigation.activation; if (e.viewTransition) saet(e.viewTransition, a && a.from && a.from.url); else ryd(); });
})();
