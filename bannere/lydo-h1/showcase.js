/* Bannerside: vis annoncen i den rigtige størrelse og skalér den ned, så den passer */
(() => {
  const tabs = [...document.querySelectorAll('.bn-tabs [role="tab"]')];
  const view = document.querySelector('.bn-view'), device = document.getElementById('device'), frame = document.getElementById('ad');
  if (!view || !frame) return;
  let cur = tabs[0];
  const fit = () => {
    const w = +cur.dataset.w, h = +cur.dataset.h, kind = cur.dataset.kind;
    const pad = kind === 'phone' ? 28 : 0;
    const cs = getComputedStyle(view), availW = view.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const maxH = kind === 'phone' ? Math.min(innerHeight * .78, 760) : Math.max(260, innerHeight * .7);
    const s = Math.min(1, availW / (w + pad), maxH / (h + pad));
    frame.width = w; frame.height = h; frame.style.width = w + 'px'; frame.style.height = h + 'px';
    frame.style.transform = s < 1 ? `scale(${s})` : '';
    device.className = 'bn-device ' + kind;
    // rammen skal fylde den skalerede størrelse, så layoutet ikke får et hul
    device.style.width = (w * s + pad) + 'px'; device.style.height = (h * s + pad) + 'px';
    document.getElementById('fmt').textContent = cur.dataset.label;
    document.getElementById('tip').innerHTML = cur.dataset.tip;
    document.getElementById('dim').textContent = `${w} × ${h} px` + (s < 1 ? ` · vist i ${Math.round(s * 100)} %` : '');
  };
  const select = (t, focus) => {
    if (t === cur && !focus) return;
    tabs.forEach(b => { const on = b === t; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; });
    cur = t; fit(); if (focus) t.focus();
    frame.src = 'ad/?v=' + Date.now(); // start forfra, så introen kan ses i det nye format
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t));
    t.addEventListener('keydown', e => {
      const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (k) { e.preventDefault(); select(tabs[(i + k + tabs.length) % tabs.length], true); }
    });
  });
  document.getElementById('replay').addEventListener('click', () => { frame.src = 'ad/?v=' + Date.now(); });
  addEventListener('resize', fit);
  fit();
})();
