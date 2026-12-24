import { AY, DA } from './content.js';
import { act, readingStep, base, deck, duration, elapsed, info, stage, startAyah, themes, tokens, verse } from './model.js';
import { show } from './film.js';
import { display, rotating, sheet, search } from './views.js';
import { openLink, roomCode, shelf } from './link.js';
const $ = (q) => document.querySelector(q),
  app = $('#app'),
  modal = $('#sheet');
const remote = /^#fjernbetjening(?:\/|$)/.test(location.hash);
const hand = remote && (await import('./remote.js'));
function load(key, fallback, session = false) {
  try {
    return JSON.parse((session ? sessionStorage : localStorage).getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}
function save(key, v, session = false) {
  try {
    (session ? sessionStorage : localStorage).setItem(key, JSON.stringify(v));
  } catch {}
}
const fresh = (v) => v && Date.now() - v.time < 43200000;
const stored = load(shelf(remote), null, !remote);
const resumed = fresh(stored) ? stored.code : '';
const codeFromHash = location.hash.match(/^#fjernbetjening\/(\d{6})$/)?.[1];
let s = base();
const u = {
  remote,
  net: {},
  received: false,
  paired: false,
  code: remote ? codeFromHash || resumed : resumed || roomCode(),
  color: 1,
  mark: false,
  enlarge: false,
  clean: false,
  log: load('ys2-log', []),
  meanings: load('yasin-ord', {}),
  now: () => Date.now() + (remote ? u.net.offset || 0 : 0),
};
// Kun på telefonen: den tilstand, storskærmen sidst har bekræftet.
let truth,
  link,
  modalKey = '',
  arg,
  toastTimer,
  swipe,
  pressTimer,
  suppress = 0,
  wake,
  rotIndex = -1,
  lastKey = '',
  fitFrame;
const idState = 'ys2-state';
function restore() {
  const old = load(idState, null, true),
    hash = location.hash.match(/^#del-([1-5])$/);
  if (fresh(old) && old.s && (old.s.p === -1 || deck(old.s.p)[old.s.i])) {
    s = { ...s, ...old.s };
  }
  const light = load('ys2-tema', s.light);
  Object.assign(s, { light: themes.includes(light) ? light : 'andalus', night: true });
  if (hash && s.p !== Number(hash[1]) - 1) act(s, 'go:' + (+hash[1] - 1));
  const prev = load('yasin-rettelser', {}).v || {};
  s.edits = load(
    'ys2-edits',
    Object.fromEntries(
      Object.entries(prev).filter(
        ([k, v]) => /^a\d{1,2}$/.test(k) && typeof v === 'string' && v.trim(),
      ),
    ),
  );
  const hidden = load('ys2-archive', load('yasin-arkiv', {}).v);
  if (Array.isArray(hidden)) s.hidden = hidden.filter((n) => Number.isInteger(n) && n >= 0 && n < 5);
}
if (!remote) restore();
else {
  // Vis den seneste skærm med det samme, mens forbindelsen genoprettes.
  const old = load('ys2-phone-state', null);
  u.known = '';
  u.paired = !!resumed && resumed === u.code;
  u.tips = load('ys2-tips', 0) < 6;
  if (u.paired && fresh(old) && old.code === u.code) {
    s = truth = { ...s, ...old.s };
    u.known = old.revision;
    u.received = true;
  }
}
function persist() {
  save(idState, { s, time: Date.now() }, true);
  save('ys2-tema', s.light);
  save('ys2-edits', s.edits);
  save('ys2-archive', s.hidden);
  const hash = s.p >= 0 ? '#del-' + (s.p + 1) : '';
  if (location.hash !== hash)
    history.replaceState(null, '', location.pathname + location.search + hash);
}
function notice(msg) {
  clearTimeout(toastTimer);
  $('#notice').textContent = msg;
  toastTimer = setTimeout(() => ($('#notice').textContent = ''), 3200);
}
function record() {
  if (remote && !u.received) return;
  const label = info(s);
  if (label === u.last) return;
  u.last = label;
  u.log.push(new Date().toLocaleString('da-DK') + '   ' + label);
  u.log = u.log.slice(-400);
  save('ys2-log', u.log);
  $('#announce').textContent = label;
}
function fit() {
  // Bevar den første planlagte måling, også når skrifterne bliver klar.
  if (fitFrame != null) return;
  fitFrame = requestAnimationFrame(() => {
    fitFrame = null;
    const box = $('#stage'),
      el = $('#slide');
    if (!box || !el) return;
    el.style.removeProperty('font-size');
    if (!el.querySelector('.interlude') && !matchMedia('(min-width: 760px) and (min-height: 490px)').matches) return;
    const max = box.clientHeight - 12;
    const natural = parseFloat(getComputedStyle(el).fontSize);
    let lo = 15,
      hi = natural;
    if (el.scrollHeight <= max && el.scrollWidth <= el.clientWidth + 1) return;
    for (let j = 0; j < 8; j++) {
      const mid = (lo + hi) / 2;
      el.style.fontSize = mid + 'px';
      if (el.scrollHeight > max || el.scrollWidth > el.clientWidth + 1) hi = mid;
      else lo = mid;
    }
    el.style.fontSize = lo + 'px';
  });
}
function tick() {
  const now = u.now(),
    time = elapsed(s, now);
  document.querySelectorAll('.timer,.talk').forEach((el) => {
    const talk = el.classList.contains('talk');
    el.hidden = !talk && ((!remote && !s.clock.show) || (!time && !s.clock.start));
    const v =
      duration(Math.floor(time / 1000) * 1000) +
      (talk && s.clock.goal ? ' / ' + s.clock.goal + ' min' : '');
    if (el.textContent !== v) el.textContent = v;
    el.classList.toggle('over', !!s.clock.goal && time >= s.clock.goal * 60000);
  });
  const t = s.wait || s.pause;
  if (!t || s.dark) return;
  const left = (t.at ?? t.end) - now,
    el = $('#app .count');
  if (!el) return;
  const value = duration(left);
  if (el.textContent !== value) el.textContent = value;
  el.classList.toggle('long',value.length>5);
  const fraction = Math.min(1,Math.max(0,left / Math.max(1,(t.at ?? t.end)-t.begin)));
  const ring = $('.remaining'), meter = $('#app .meter i');
  if (ring) ring.style.strokeDashoffset = 1-fraction;
  if (meter) meter.style.width = (100*fraction)+'%';
  // Følg resttiden, også efter forlængelse, genindlæsning eller genforbindelse.
  const closing = Boolean(s.pause && left <= 90000);
  const surface = el.closest('.display, .phone');
  const changed = surface.classList.contains('closing') !== closing;
  if (changed) surface.classList.toggle('closing', closing);
  const final = left<=0 ? 2 : left<=60000 ? 1 : 0;
  const idx = final ? -10-final : readingStep(t,now);
  const caption = $('.timepiece .tag');
  if (caption && (changed || idx !== rotIndex)) {
    caption.textContent = s.wait ? (final === 2 ? 'Start' : 'Vi begynder om')
      : final === 2 ? 'Pausen er slut' : closing ? 'Snart tilbage' : 'Pause';
    // I "Film" er rummet selve uret. Én linje siger, hvad man skal holde øje med.
    const cue = $('.cue');
    if (cue) cue.textContent = final === 2 ? '' : s.wait
      ? final ? 'Den sidste lampe er ved at blive tændt.' : 'Når den sidste lampe er tændt, begynder vi.'
      : closing ? 'Sandet er næsten løbet ud.' : 'Når sandet er løbet ud, fortsætter vi.';
  }
  if ($('#rotating') && (changed || rotIndex !== idx)) {
    const newCard = rotIndex !== idx;
    rotIndex = idx;
    const message = final===2 ? (s.wait?'Vi begynder nu':'Vi fortsætter nu') :
      final ? 'Sæt gerne telefonen på lydløs.' : s.wait ? 'Find en plads, og gør dig klar til at lytte.' : closing ? 'Pausen slutter snart. Kom gerne tilbage til din plads.' : 'Tag et øjeblik til at tænke over spørgsmålet.';
    if ($('.message').textContent !== message) $('.message').textContent = message;
    if (newCard) {
      $('#rotating').innerHTML = rotating(s, idx, final);
      if (!remote) $('#stage').scrollTop = 0;
    }
    $('#rotating').classList.toggle('returning', !!final);
    document.querySelectorAll('.cycle').forEach(x=>x.hidden=!!final);
    fit();
  }
}
function draw(keep = false) {
  const scroll = $('#app main')?.scrollTop || 0;
  const focus = document.activeElement?.matches(':focus-visible')
    ? document.activeElement?.dataset.a
    : null;
  if (remote) {
    u.paired = u.net.paired ?? u.paired;
    if (!u.paired && modal.open) dismiss();
    hand.paint(s, u);
    if (u.received) record();
    if (!$('#rotating')?.childNodes.length) rotIndex = -1;
    tick();
    return;
  }
  if (stage(s) !== 'verse') u.mark = false;
  if (stage(s) === 'home') u.clean = false;
  // Indgangsanimationer kun ved nyt trin. Baggrundens bevægelse fortsætter uden hop.
  const key = [stage(s), s.p, s.i, s.rec, s.read, s.intro, s.word?.w].join('|');
  u.still = key === lastKey;
  lastKey = key;
  document.documentElement.style.setProperty('--clock', -(performance.now() / 1000).toFixed(2) + 's');
  app.innerHTML = display(s, u);
  show(s, s.light === 'film');
  if (keep && $('#app main')) $('#app main').scrollTop = scroll;
  if (focus) app.querySelector('[data-a="' + CSS.escape(focus) + '"]')?.focus({ preventScroll: true });
  record();
  fit();
  persist();
  if (u.net.online && $('.pairButton')) $('.pairButton').lastChild.textContent = 'Forbundet';
  rotIndex = -1;
  tick();
}
function dismiss() {
  const deny = modalKey === 'pair' && !remote && u.net.proof;
  modal.close();
  modalKey = '';
  arg = undefined;
  if (deny) link?.approve(false);
}
function open(k, value) {
  const keep = modalKey === k,
    scroll = modal.scrollTop;
  modalKey = k;
  arg = value;
  modal.innerHTML = (hand ? hand.panel : sheet)(k, arg, s, u);
  if (k === 'pair' && !link) connect();
  // Uden dette ville knappen bag arket få en fokusramme, når arket lukkes igen.
  if (remote && !modal.open) document.activeElement?.blur();
  if (!modal.open) modal.showModal();
  if (remote && !keep && !modal.querySelector('[autofocus]')) modal.focus();
  modal.scrollTop = keep ? scroll : 0;
  tick();
}
modal.addEventListener('cancel', (e) => {
  e.preventDefault();
  dismiss();
});
modal.addEventListener('click', (ev) => {
  const r = modal.getBoundingClientRect();
  if (
    Date.now() > suppress &&
    ev.target === modal &&
    (ev.clientX < r.left || ev.clientX > r.right || ev.clientY < r.top || ev.clientY > r.bottom)
  )
    dismiss();
});
function updateUI(before) {
  const keep = before === stage(s) + s.p + '.' + s.i;
  if (!keep) {
    u.mark = false;
    u.enlarge = false;
    if (['word', 'edit'].includes(modalKey)) dismiss();
  }
  draw(keep);
  if (['archive', 'clock', 'plan'].includes(modalKey)) open(modalKey, arg);
}
function apply(list) {
  const before = stage(s) + s.p + '.' + s.i;
  for (const [action, data] of list) act(s, action, data);
  updateUI(before);
}
// Telefonen viser straks det, storskærmen er på vej hen til: sidst bekræftede skærm plus de tryk, der er undervejs.
function foresee() {
  const before = stage(s) + s.p + '.' + s.i;
  s = structuredClone(truth);
  for (const c of link.waiting()) act(s, c.action, c.data, c.at);
  updateUI(before);
}
function dispatch(action, data = {}) {
  if (!['clock', 'archive'].includes(action.split(':')[0])) dismiss();
  if (!remote) {
    apply([[action, data]]);
    link?.push();
    return;
  }
  const now = u.now(),
    then = structuredClone(s);
  act(then, action, data, now);
  if (JSON.stringify(then) === JSON.stringify(s)) return;
  if (link?.command(action, data, now)) {
    navigator.vibrate?.(9);
    foresee();
  } else notice('Der er ikke forbindelse til storskærmen endnu.');
}
function connect() {
  const code = u.code;
  if (!code) return;
  if (!crypto.subtle) {
    notice('Telefonforbindelse kræver HTTPS eller localhost.');
    return;
  }
  link = openLink({
    remote,
    code,
    known: u.known,
    snapshot: () => s,
    change(net) {
      if (code !== u.code) return;
      const prev = u.net;
      u.net = net;
      const changed = ['proof', 'paired', 'online', 'weak', 'live', 'ready', 'denied'].some(
        (k) => net[k] !== prev[k],
      );
      if (remote && net.online) u.lone = true; // Tabes kontakten herefter, siges det lige ud.
      if (remote && changed) draw();
      if (!remote) {
        if (net.proof && net.proof !== prev.proof && modalKey !== 'pair') {
          link?.approve(false);
          return;
        }
        if (net.online && !prev.online && modalKey === 'pair') {
          dismiss();
          notice('Telefon forbundet');
        } else if (modalKey === 'pair' && changed) open('pair');
        if ($('.pairButton'))
          $('.pairButton').lastChild.textContent = net.online ? 'Forbundet' : 'Forbind telefon';
      }
      if (remote && modalKey === 'pair' && changed) open('pair');
    },
    receive(value, revision) {
      truth = value;
      u.received = true;
      save('ys2-phone-state', { s: truth, revision, code, time: Date.now() });
      foresee();
    },
    onCommand: apply,
    lost() {
      foresee();
      navigator.vibrate?.([30, 60, 30]);
      notice('Storskærmen svarede ikke. Prøv igen.');
    },
  });
  if (remote)
    setTimeout(() => {
      u.lone = true;
      draw();
    }, 8000);
}
function resetLink(code) {
  link?.close();
  link = null;
  u.code = code;
  u.net = {};
  u.known = '';
  u.received = u.paired = false;
  dismiss();
  draw(true);
  connect();
  if (!remote) open('pair');
}
function fullscreen() {
  try {
    const p = document.fullscreenElement
      ? document.exitFullscreen()
      : document.documentElement.requestFullscreen();
    p.catch(() => notice('Fuld skærm kræver en understøttet browser.'));
  } catch {
    notice('Fuld skærm er ikke tilgængelig her.');
  }
}
function choose(a) {
  const [k, v, w] = a.split(':');
  switch (k) {
    case 'open':
      open(v, w);
      return;
    case 'dismiss':
      dismiss();
      return;
    case 'approve':
    case 'deny':
      link.approve(k === 'approve');
      return;
    case 'leave':
      if (remote ? u.net.online : u.net.paired) open('leave');
      else resetLink(remote ? '' : roomCode());
      return;
    case 'disconnect':
      resetLink(remote ? '' : roomCode());
      return;
    case 'fullscreen':
      fullscreen();
      return;
    case 'markmode':
      u.mark = !u.mark;
      u.clean = false;
      draw(true);
      return;
    case 'color':
      u.color = +v;
      u.enlarge = false;
      dismiss();
      draw(true);
      return;
    case 'enlarge':
      u.enlarge = !u.enlarge;
      draw(true);
      if (u.enlarge) notice('Tryk på det arabiske ord, der skal vises stort.');
      return;
    case 'token':
      if (u.enlarge && v[0] === 'a') {
        u.enlarge = false;
        open('word', v);
        return;
      }
      dispatch('mark:' + v + ':' + u.color);
      if (u.tips) save('ys2-tips', load('ys2-tips', 0) + 1);
      return;
    case 'clean':
      dismiss();
      u.mark = false;
      u.clean = !u.clean;
      draw(true);
      if (u.clean) notice('Tryk T eller øverst på skærmen for at vise betjeningen.');
      return;
    case 'reset':
      u.log = [];
      save('ys2-log', []);
      open('log');
      return;
    case 'copy':
      navigator.clipboard
        ?.writeText(u.log.join('\n'))
        .then(() => {
          const b = $('[data-a="copy"]');
          if (b) b.textContent = 'Kopieret';
        })
        .catch(() => open('log'));
      return;
    default:
      dispatch(a);
  }
}
document.addEventListener('click', (ev) => {
  if (Date.now() < suppress) {
    ev.preventDefault();
    return;
  }
  const b = ev.target.closest('[data-a]');
  if (b) {
    choose(b.dataset.a);
    return;
  }
  if (remote || modal.open || ev.target.closest('button,a,summary,input,textarea,select') || u.mark)
    return;
  if (u.clean && (ev.clientY < 90 || ev.clientY > innerHeight - 84)) {
    choose('clean');
    return;
  }
  if (
    ev.target.closest('#stage') &&
    !getSelection()?.toString() &&
    !s.pause &&
    !s.dark &&
    !s.wait &&
    !s.word &&
    innerWidth >= 760
  )
    dispatch(ev.clientX < innerWidth * 0.2 ? 'prev' : 'next');
});
document.addEventListener('submit', (ev) => {
  ev.preventDefault();
  const form = ev.target,
    d = Object.fromEntries(new FormData(form)),
    kind = form.dataset.form;
  if (kind === 'join') {
    const c = d.code.replace(/\s/g, '');
    if (!/^\d{6}$/.test(c)) {
      notice('Rumkoden består af seks cifre.');
      return;
    }
    resetLink(c);
  } else if (kind === 'wait') {
    const [h, m] = d.time.split(':').map(Number),
      time = new Date(u.now());
    time.setHours(h, m, 0, 0);
    if (+time < u.now()) time.setDate(time.getDate() + 1);
    dispatch('wait:' + d.part, { at: +time });
  } else if (kind === 'word') {
    const word = tokens(AY[arg.slice(1).split('-')[0]])[+arg.split('-')[1]];
    u.meanings[word] = d.mean;
    save('yasin-ord', u.meanings);
    dispatch('word:' + arg, d);
  } else if (kind === 'schedule') dispatch('schedule', { ...d, on: !!d.on });
  else if (kind === 'edit') dispatch('edit:' + arg, d);
});
document.addEventListener('input', (ev) => {
  if (ev.target.id === 'search') $('#results').innerHTML = search(ev.target.value, s);
  if (ev.target.id === 'code' && /^\d{6}$/.test(ev.target.value.replace(/\s/g, ''))) ev.target.form.requestSubmit();
});
document.addEventListener('keydown', (ev) => {
  if (
    remote ||
    modal.open ||
    ev.ctrlKey ||
    ev.altKey ||
    ev.metaKey ||
    ev.target.matches?.('input,textarea,select')
  )
    return;
  const k = ev.key.toLowerCase(),
    mode = stage(s);
  if ((k === ' ' || k === 'enter') && ev.target.closest('button,summary,a')) return;
  if (ev.repeat && k !== 'arrowright' && k !== 'arrowleft') return;
  let a = '';
  if (k === 'f') a = 'fullscreen';
  else if (k === 'n') a = 'night';
  else if (k === 't' && mode !== 'home') a = 'clean';
  else if (k === 'escape') a = u.mark ? 'markmode' : u.clean ? 'clean' : 'back';
  else if (k === 'm') a = 'open:plan';
  else if (k === '?' || k === 'h') a = 'open:help';
  else if (k === 'b' || k === '.') a = 'dark';
  else if (k === 'v') a = s.wait ? 'back' : 'open:wait';
  else if (k === 'p') a = s.pause ? 'back' : 'pause:5';
  else if (k === 'r') a = s.rec ? 'back' : 'rec:' + startAyah(s);
  else if (k === 'e' && mode === 'verse') a = 'markmode';
  else if (k === 'c' && mode === 'verse') a = 'clear';
  else if (mode === 'home' && /^[1-5]$/.test(k)) a = 'go:' + (+k - 1);
  else if (!u.mark && mode !== 'home') {
    if (['arrowright', 'pagedown', ' ', 'enter'].includes(k)) a = 'next';
    if (['arrowleft', 'pageup', 'backspace'].includes(k)) a = 'prev';
  }
  if (a) {
    ev.preventDefault();
    choose(a);
  }
});
app.addEventListener('pointerdown', (ev) => {
  const b = ev.target.closest('[data-a^="token:a"]');
  if (!b) return;
  clearTimeout(pressTimer);
  pressTimer = setTimeout(() => {
    suppress = Infinity; // Indtil fingeren slipper, så arket ikke lukkes af samme tryk.
    navigator.vibrate?.(14);
    open('word', b.dataset.a.slice(6));
  }, 480);
});
for (const event of ['pointerup', 'pointercancel'])
  document.addEventListener(event, () => {
    if (suppress === Infinity) suppress = Date.now() + 400;
  });
for (const event of ['pointerup', 'pointercancel', 'pointermove'])
  app.addEventListener(event, (ev) => {
    if (event !== 'pointermove' || Math.abs(ev.movementX) + Math.abs(ev.movementY) > 4)
      clearTimeout(pressTimer);
  });
app.addEventListener('contextmenu', (ev) => {
  if (ev.target.closest('.token')) ev.preventDefault();
});
if (remote) {
  modal.tabIndex = -1;
  hand.gestures({
    step: dispatch,
    cancelHold: () => clearTimeout(pressTimer),
    swallowTap: () => (suppress = Date.now() + 80),
    closeSheet: dismiss,
  });
} else app.addEventListener(
  'touchstart',
  (ev) => {
    swipe =
      ev.touches.length === 1 && ev.target.closest('main') && !ev.target.closest('button,input,summary')
        ? ev.touches[0]
        : null;
  },
  { passive: true },
);
if (!remote) app.addEventListener(
  'touchend',
  (ev) => {
    if (!swipe || !ev.changedTouches[0] || modal.open || u.mark || (s.p < 0 && !s.rec && !s.read))
      return;
    const t = ev.changedTouches[0],
      dx = t.clientX - swipe.clientX;
    if (Math.abs(dx) > 85 && Math.abs(t.clientY - swipe.clientY) < 42) {
      suppress = Date.now() + 350;
      dispatch(dx < 0 ? 'next' : 'prev');
    }
    swipe = null;
  },
  { passive: true },
);
async function awake() {
  if (wake || !navigator.wakeLock || document.hidden) return;
  try {
    wake = await navigator.wakeLock.request('screen');
    wake.addEventListener('release', () => (wake = null));
  } catch {}
}
document.addEventListener('pointerup', awake);
if (remote) awake();
document.addEventListener('visibilitychange', awake);
addEventListener('hashchange', () => location.reload());
document.addEventListener('fullscreenchange', () => draw(true));
addEventListener('resize', fit);
if (codeFromHash)
  history.replaceState(null, '', location.pathname + location.search + '#fjernbetjening');
document.title = 'Sūrat Yā-Sīn · ' + (remote ? 'Fjernbetjening' : 'Undervisning');
draw();
if (remote || resumed) connect();
setInterval(tick, 400);
document.fonts.ready.then(fit);
document.fonts.addEventListener('loadingdone', fit);
if ('serviceWorker' in navigator && isSecureContext)
  navigator.serviceWorker.register('./sw.js').catch(() => notice('Kunne ikke gemme til offlinebrug.'));
