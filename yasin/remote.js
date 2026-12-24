// Fjernbetjeningen på telefonen. Den viser det, storskærmen viser, og det, der kommer bagefter.
// Hvert trin er en side. Siden følger fingeren, og nabosiderne ligger klar på hver side.
import { ACTS, PAGES, PARTS } from './content.js';
import { act, bounds, da, deck, info, range, seq, stage, startAyah, verse } from './model.js';
import { scene } from './film.js';
import { mood } from './mood.js';
import {
  ayah,
  btn,
  clockTime,
  content,
  cycleButtons,
  e,
  frame,
  ib,
  icon,
  lights,
  list,
  nextTitle,
  pairing,
  partName,
  partRange,
  parts,
  press,
  rose,
  sheet,
  solo,
  tag,
  words,
} from './views.js';
const $ = (q) => document.querySelector(q);
const deckMode = (s) => ['title', 'verse', 'end', 'close'].includes(stage(s));
const after = (s, a) => {
  const t = structuredClone(s);
  act(t, a);
  return t;
};
// Dæmpningen gælder kun storskærmen. Taleren beholder sin tekst.
const lit = (s) => (s.dark ? { ...s, dark: false } : s);

/* ───────── Dele af skærmen ───────── */
function place(s) {
  switch (stage(s)) {
    case 'home':
      return ['Sūrat Yā-Sīn', ''];
    case 'wait':
      return ['Venteskærm', 'Del ' + (s.wait.p + 1)];
    case 'pause':
      return ['Pause', ''];
    case 'word':
      return ['Ord i fokus', ''];
    case 'rec':
      return ['Recitation', s.intro ? '' : 'Āyah ' + s.rec];
    case 'read':
      return ['Āyah ' + s.read, 'af 83'];
    default:
      return ['Del ' + (s.p + 1), s.i + 1 + ' af ' + deck(s.p).length];
  }
}
const contact = (u) => (u.net.online ? (u.net.weak ? 'weak' : 'ok') : 'off');
function top(s, u) {
  const t = lit(s),
    [a, b] = place(t),
    state = contact(u);
  return (
    (state === 'ok'
      ? '<button type="button" class="where" data-a="open:plan" aria-label="' +
        e(a + ' ' + b) +
        '. Åbn forløbet"><i class="dot"></i><b>' +
        e(a) +
        '</b><span>' +
        e(b) +
        '</span>' +
        icon('chevron-down') +
        '</button>'
      : '<button type="button" class="where lost" data-a="open:pair"><i class="dot"></i><b role="status">' +
        (state === 'weak' ? 'Forbinder igen …' : u.lone ? 'Ingen kontakt med storskærmen' : 'Forbinder …') +
        '</b></button>') +
    '<button type="button" class="talkTime" data-a="open:clock" aria-label="Taletid">' +
    '<span class="timer" data-live hidden></span>' +
    icon('timer') +
    '</button><div class="steps" aria-hidden="true">' +
    (deckMode(t)
      ? deck(t.p)
          .map((_, i) => '<i class="' + (i < t.i ? 'done' : i === t.i ? 'now' : '') + '"></i>')
          .join('')
      : '') +
    '</div>'
  );
}
const verseRow = (s, n) => {
  const on = s.focus.includes(n);
  return (
    '<article class="ayah' +
    (s.focus.length && !on ? ' muted' : '') +
    '"><div class="side">' +
    btn('focus:' + n, n, '', 'badge', press(on) + ' aria-label="Fremhæv āyah ' + n + '"') +
    ib('read:' + n, 'Vis kun āyah ' + n, 'maximize-2') +
    '</div><div class="text">' +
    words(s, n, true, true) +
    words(s, n, false, true) +
    '</div></article>'
  );
};
function ahead(s) {
  if (!bounds(s)[1]) return '';
  const t = after(s, 'next'),
    x = verse(t);
  const open = '<section class="ahead" aria-label="Det næste, vises kun på telefonen">';
  if (t.rec || t.read)
    return open + tag('Næste') + (t.intro ? solo(t) : ayah(t.rec || t.read)) + '</section>';
  return (
    open +
    tag('Næste · kun på telefonen') +
    '<h2>' +
    e(x.t) +
    '</h2>' +
    (x.a
      ? seq(x.a, x.b)
          .map((n) => ayah(n) + '<p class="da">' + e(da(s, n)) + '</p>')
          .join('')
      : '') +
    '</section>'
  );
}
function page(s, u) {
  const mode = stage(s),
    x = verse(s);
  switch (mode) {
    case 'home':
      return (
        '<h1>Hvad skal vises?</h1>' +
        parts(s) +
        '<div class="group">' +
        list('open:wait', 'Venteskærm', 'Velkomst og nedtælling', 'monitor') +
        list('open:archive', 'Tilpas listen', 'Skjul afsluttede dele', 'settings-2') +
        '</div>' +
        tag('Tema på storskærmen') +
        lights(s)
      );
    case 'verse':
      return (
        '<div class="heading"><h1>' +
        e(x.t) +
        '</h1><p class="ref">' +
        e(ACTS.find(([a, b]) => x.a >= a && x.a <= b)[2] + ' · ' + range(x)) +
        '</p>' +
        (s.focus.length ? btn('focus:0', 'Vis alle', '', 'chip') : '') +
        '</div>' +
        seq(x.a, x.b)
          .map((n) => verseRow(s, n))
          .join('') +
        (u.tips
          ? '<p class="tip">Stryg til siden for at skifte. Tryk på et ord for at markere det. Hold på et arabisk ord for at vise det stort.</p>'
          : '') +
        ahead(s)
      );
    case 'close':
      return (
        '<div class="middle">' +
        content({ ...s, next: { on: false } }, u) +
        '</div><div class="group">' +
        list(
          'open:schedule',
          'Næste gang',
          s.next.on ? s.next.title || nextTitle(s) : 'Vises ikke',
          'calendar-days',
        ) +
        '</div>'
      );
    case 'pause':
    case 'wait': {
      const wait = mode === 'wait';
      return (
        '<div class="hourglass"><div class="count" data-live></div><div class="meter"><i data-live></i></div><p class="ref">' +
        (wait ? 'Begynder kl. ' + clockTime(s.wait.at) : 'Slutter kl. ' + clockTime(s.pause.end)) +
        '</p><div class="pair2">' +
        btn(wait ? 'delay:-5' : 'adjust:-1', wait ? '5 min' : '1 min', 'minus') +
        btn(wait ? 'delay:5' : 'adjust:1', wait ? '5 min' : '1 min', 'plus') +
        '</div></div><section class="showing">' +
        tag('På storskærmen') +
        '<div id="rotating" data-live></div><p class="message" data-live hidden></p>' +
        cycleButtons(s) +
        '</section><p class="then"><small>' +
        (wait ? 'På programmet' : 'Efter pausen') +
        '</small>' +
        e(wait ? PARTS[s.wait.p].sub : info({ ...s, pause: null })) +
        '</p>'
      );
    }
    case 'rec':
    case 'read':
      return '<div class="recite">' + solo(s) + '</div>' + ahead(s);
    default:
      return '<div class="middle ' + mode + '">' + content(s, u) + '</div>' + (deckMode(s) ? ahead(s) : '');
  }
}
const go = (a, small, label, ic) =>
  '<button type="button" class="go" data-a="' +
  e(a) +
  '"><span>' +
  (small ? '<small>' + e(small) + '</small>' : '') +
  '<strong>' +
  e(label) +
  '</strong></span>' +
  icon(ic) +
  '</button>';
function drive(s) {
  const mode = stage(s),
    [prev, next] = bounds(s);
  if (mode === 'home') return '';
  if (s.dark) return go('back', 'Storskærmen er dæmpet', 'Vis igen', 'eye');
  if (mode === 'word') return go('back', 'Storskærmen viser ét ord', 'Vis āyāt igen', 'eye');
  if (mode === 'pause') return go('back', 'Afslut pausen', 'Fortsæt undervisningen', 'play');
  if (mode === 'wait')
    return (
      ib('back', 'Luk venteskærmen', 'x', 'step') +
      go('go:' + s.wait.p, 'Start del ' + (s.wait.p + 1), partName(s.wait.p), 'play')
    );
  const back = btn('prev', '', 'arrow-left', 'square step', 'aria-label="Forrige"' + (prev ? '' : ' disabled'));
  if (s.rec || s.read) {
    const n = after(s, 'next');
    return (
      back +
      (next
        ? go('next', 'Næste', n.intro ? 'Basmala' : 'Āyah ' + (n.rec || n.read), 'arrow-right')
        : go('back', '', 'Afslut', 'check'))
    );
  }
  return (
    back +
    (next
      ? go('next', 'Næste', deck(s.p)[s.i + 1].t, 'arrow-right')
      : go('open:plan', 'Delen er slut', 'Åbn forløbet', 'list'))
  );
}
const marked = (s) => {
  const x = verse(s);
  return Object.keys(s.marks).some((k) => {
    const n = +k.slice(1).split('-')[0];
    return n >= x.a && n <= x.b;
  });
};
function base(s, u) {
  const t = lit(s),
    mode = stage(t);
  const marker =
    mode === 'verse'
      ? '<div class="marker" role="group" aria-label="Markering"><div class="colors">' +
        [1, 2, 3]
          .map(
            (n) =>
              '<button type="button" data-a="color:' +
              n +
              '" ' +
              press(n === u.color) +
              ' aria-label="Markér med ' +
              ['', 'guld', 'grøn', 'blå'][n] +
              '"><i class="color' +
              n +
              '"></i></button>',
          )
          .join('') +
        '</div>' +
        btn('enlarge', 'Vis ord', 'type', '', press(u.enlarge) + ' aria-label="Vis det næste ord, du trykker på, stort"') +
        btn('clear', 'Ryd', 'eraser', '', marked(t) ? '' : 'disabled') +
        '</div>'
      : '';
  const tabs =
    !s.dark && (s.rec || s.read) && ['rec', 'read'].includes(mode)
      ? btn('open:rec', 'Vælg āyah', 'list') + btn('back', 'Afslut', 'x')
      : [
          ['open:plan', 'list', 'Forløb'],
          ['open:rec', 'book-open', 'Recitation'],
          ['dark', 'eye-off', 'Dæmp', s.dark],
          ['open:pause', 'pause', 'Pause', mode === 'pause'],
          ['open:tools', 'menu', 'Mere'],
        ]
          .map(([a, i, l, on]) => btn(a, l, i, on ? 'on' : ''))
          .join('');
  return marker + '<div class="drive">' + drive(s) + '</div><nav class="tabbar" aria-label="Genveje">' + tabs + '</nav>';
}
const join = (u) =>
  '<div class="join"><div class="joinTop">' +
  rose +
  '<h1>Fjernbetjening</h1><p>Sūrat Yā-Sīn</p></div><section>' +
  pairing(u) +
  '</section><a class="button" href="#">' +
  icon('monitor') +
  'Åbn præsentationen her</a></div>';

/* ───────── Ark ───────── */
function plan(s, p) {
  return (
    '<div class="switch" role="group" aria-label="Vælg del">' +
    PARTS.map((part, j) => btn('open:plan:' + j, part.name, '', '', press(p === j))).join('') +
    '</div><h3>' +
    e(partName(p)) +
    '</h3><p class="ref">' +
    partRange(p) +
    '</p><ol class="course">' +
    deck(p)
      .map(
        (x, i) =>
          '<li><button type="button" data-a="go:' +
          p +
          ':' +
          i +
          '"' +
          (s.p === p && s.i === i ? ' aria-current="step"' : '') +
          '><span>' +
          e(x.t) +
          '<small>' +
          (x.a ? range(x) : i ? 'Afslutning' : 'Titel') +
          '</small></span></button></li>',
      )
      .join('') +
    '</ol><div class="group">' +
    list('open:wait:' + p, 'Venteskærm for ' + PARTS[p].name.toLowerCase(), '', 'monitor') +
    list('go:-1', 'Til startsiden', '', 'house') +
    '</div>'
  );
}
export function panel(k, arg, s, u) {
  const x = verse(s);
  switch (k) {
    case 'plan':
      return frame('Forløb', k, plan(s, arg !== undefined ? +arg : Math.max(0, s.p >= 0 ? s.p : PARTS.findIndex((_, j) => !s.hidden.includes(j)))));
    case 'tools':
      return frame(
        'Mere',
        'more',
        '<div class="group">' +
          list('open:search', 'Søg i Yā-Sīn', '', 'search') +
          list('open:wait', 'Venteskærm', 'Velkomst og nedtælling', 'monitor') +
          list('open:clock', 'Taletid', 'Start, stop og tidsmål', 'timer') +
          (s.p >= 0
            ? list('open:schedule', 'Næste gang', s.next.on ? s.next.title || nextTitle(s) : 'Vises ikke', 'calendar-days')
            : '') +
          (x?.a ? list('open:edit:' + x.a, 'Ret dansk tekst', range(x), 'pen-line') : '') +
          '</div>' +
          tag('Tema på storskærmen') +
          lights(s) +
          '<div class="group">' +
          list('open:archive', 'Tilpas startsiden', 'Skjul afsluttede dele', 'settings-2') +
          list('open:log', 'Undervisningslog', '', 'history') +
          list('open:pair', 'Forbindelse', u.net.online ? 'Forbundet i rum ' + u.code : 'Forbinder', 'smartphone') +
          (s.p >= 0 ? list('go:-1', 'Til startsiden', '', 'house') : '') +
          '</div>',
      );
    case 'rec': {
      const from = +arg || startAyah(s);
      return frame(
        'Recitation',
        k,
        go('rec:' + from, 'Istiʿādha, og derefter', 'Begynd fra āyah ' + from, 'play') +
          PAGES.map(
            ([a, b], j) =>
              '<h3>Side ' +
              (j + 1) +
              '</h3><div class="nums">' +
              seq(a, b)
                .map((n) => btn('rec:' + n, n, '', '', press(n === from)))
                .join('') +
              '</div>',
          ).join(''),
      );
    }
    case 'edit': {
      const html = sheet(k, arg, s, u);
      return x?.a && x.b > x.a
        ? html.replace(
            /(<div class="sheetBody[^>]*>)/,
            '$1<div class="switch">' +
              seq(x.a, x.b)
                .map((n) => btn('open:edit:' + n, 'Āyah ' + n, '', '', press(n === +arg)))
                .join('') +
              '</div>',
          )
        : html;
    }
    case 'pair':
      return frame('Forbindelse', k, pairing(u));
    default:
      return sheet(k, arg, s, u);
  }
}

/* ───────── Tegning ───────── */
// Ret kun det, der er ændret. Så beholder siden sin rulning, sit fokus og sine bevægelser.
function morph(from, to) {
  if (from.dataset.live !== undefined) return;
  for (const { name } of [...from.attributes])
    if (!to.hasAttribute(name) && name !== 'open') from.removeAttribute(name);
  for (const { name, value } of [...to.attributes])
    if (from.getAttribute(name) !== value) from.setAttribute(name, value);
  children(from, to);
}
function children(from, to) {
  const a = [...from.childNodes],
    b = [...to.childNodes];
  b.forEach((y, i) => {
    const x = a[i];
    if (!x) from.append(y);
    else if (x.nodeName !== y.nodeName) x.replaceWith(y);
    else if (x.nodeType === 3) {
      if (x.data !== y.data) x.data = y.data;
    } else if (x.nodeType === 1) morph(x, y);
  });
  a.slice(b.length).forEach((x) => x.remove());
}
const drawn = new WeakMap();
function patch(el, html) {
  if (drawn.get(el) === html) return;
  drawn.set(el, html);
  const t = document.createElement('template');
  t.innerHTML = html;
  children(el, t.content);
}
let root, pager;
const pages = new Map();
const key = (s) =>
  deckMode(s) ? s.p + '.' + s.i : s.rec ? 'r' + s.rec + '.' + s.intro : s.read ? 'l' + s.read : stage(s);
const shift = (el, side, dx = 0) => {
  el.dataset.side = side;
  el.inert = side !== 0;
  el.style.transform = dx ? 'translate3d(calc(' + side * 100 + '% + ' + dx + 'px),0,0)' : 'translate3d(' + side * 100 + '%,0,0)';
};
function turn(s, u) {
  const here = lit(s),
    wanted = new Map([[key(here), [0, here]]]);
  if (!s.dark && (deckMode(here) || ['rec', 'read'].includes(stage(here)))) {
    const [prev, next] = bounds(here);
    for (const [side, ok, a] of [
      [-1, prev, 'prev'],
      [1, next, 'next'],
    ])
      if (ok) {
        const t = after(here, a);
        if (!wanted.has(key(t))) wanted.set(key(t), [side, t]);
      }
  }
  const known = pages.get(key(here)),
    move = known ? -known.dataset.side : 0,
    first = !pages.size;
  for (const [k, el] of pages)
    if (!known && +el.dataset.side) {
      // Et spring til et helt andet sted: naboerne skal ikke glide forbi.
      pages.delete(k);
      el.remove();
    } else if (!wanted.has(k)) {
      if (known) shift(el, Math.sign(+el.dataset.side + move) * 2 || -2);
      else el.classList.add('gone');
      el.inert = true;
    }
  for (const [k, [side, t]] of wanted) {
    let el = pages.get(k);
    if (!el || el.classList.contains('gone')) {
      el?.remove();
      el = document.createElement('section');
      el.className = 'page' + (!known && !side && !first ? ' fresh' : '');
      pages.set(k, el);
    }
    patch(el, page(t, u));
    shift(el, side);
    if (!el.isConnected) pager.append(el);
  }
  clearTimeout(tidying);
  tidying = setTimeout(tidy, 420);
}
// Når bevægelsen er slut: fjern sider, der er gledet ud, og stil naboerne på øverste linje.
let tidying;
function tidy() {
  for (const [k, el] of pages)
    if (el.classList.contains('gone') || Math.abs(el.dataset.side) > 1) {
      pages.delete(k);
      el.remove();
    } else if (el.inert) el.scrollTop = 0;
}
// Telefonens baggrund har samme stemning som scenen på storskærmen.
let shade;
function backdrop(s) {
  const name = s.light === 'film' ? scene(lit(s)) : '';
  if (name === shade) return;
  shade = name;
  const box = $('#scene'),
    layer = document.createElement('i');
  if (name) {
    layer.dataset.mood = name;
    layer.style.backgroundImage = 'url(data:image/webp;base64,' + mood[name] + ')';
  }
  box.append(layer);
  layer.getBoundingClientRect();
  layer.className = 'on';
  setTimeout(() => {
    while (layer.isConnected && box.firstElementChild !== layer) box.firstElementChild.remove();
  }, 900);
}
export function paint(s, u) {
  const app = $('#app');
  backdrop(s);
  if (!u.received || !u.paired) {
    root = null;
    pages.clear();
    if (!app.querySelector('.join')) app.innerHTML = '<div class="joinBox"></div>';
    patch(app.firstElementChild, join(u));
    return;
  }
  if (!root?.isConnected) {
    app.innerHTML =
      '<div class="phone"><div class="top" role="banner"></div><main class="pager"></main><div class="base" role="contentinfo"></div></div>';
    root = app.firstElementChild;
    pager = root.querySelector('.pager');
    pages.clear();
  }
  root.dataset.link = contact(u);
  patch(root.querySelector('.top'), top(s, u));
  patch(root.querySelector('.base'), base(s, u));
  turn(s, u);
}

/* ───────── Fingre ───────── */
export function gestures({ step, cancelHold, swallowTap, closeSheet }) {
  const app = $('#app'),
    modal = $('#sheet');
  let g = null;
  const settle = () => {
    pager?.classList.remove('drag');
    for (const el of pages.values()) shift(el, +el.dataset.side);
  };
  app.addEventListener('pointerdown', (ev) => {
    if (ev.isPrimary && ev.target.closest('.pager')) g = { x: ev.clientX, y: ev.clientY, id: ev.pointerId, move: 0, track: [] };
  });
  app.addEventListener('pointermove', (ev) => {
    if (!g || ev.pointerId !== g.id) return;
    const dx = ev.clientX - g.x,
      dy = ev.clientY - g.y;
    if (!g.held) {
      if (Math.hypot(dx, dy) < 10) return;
      if (Math.abs(dx) < Math.abs(dy) * 1.2) {
        g = null;
        return;
      }
      g.held = true;
      g.x += Math.sign(dx) * 10;
      // Grib siden, hvor den er, også midt i en bevægelse.
      const now = [...pages.values()].find((el) => el.dataset.side === '0');
      g.rest = new DOMMatrix(getComputedStyle(now).transform).m41;
      pager.setPointerCapture(g.id);
      pager.classList.add('drag');
      cancelHold();
    }
    g.move = ev.clientX - g.x;
    const side = g.move < 0 ? 1 : -1;
    g.open = [...pages.values()].some((el) => +el.dataset.side === side);
    const shown = g.rest + (g.open ? g.move : g.move * 0.18);
    for (const el of pages.values()) if (Math.abs(el.dataset.side) < 2) shift(el, +el.dataset.side, shown);
    // Farten over de sidste ca. 80 ms afgør, om et kort svip tæller.
    g.track = [...g.track, [ev.timeStamp, ev.clientX]].filter(([t]) => ev.timeStamp - t < 80);
  });
  const end = (ev) => {
    if (!g || ev.pointerId !== g.id) return;
    const { held, open, move, track } = g;
    g = null;
    if (!held) return;
    swallowTap();
    settle();
    if (ev.type === 'pointercancel' || !open) return;
    const [t0, x0] = track[0] || [ev.timeStamp, ev.clientX],
      speed = (ev.clientX - x0) / Math.max(16, ev.timeStamp - t0),
      far = Math.abs(move) > innerWidth * 0.3,
      quick = Math.abs(speed) > 0.35 && Math.abs(move) > 24;
    if (speed * move >= 0 && (far || quick)) step(move < 0 ? 'next' : 'prev');
  };
  app.addEventListener('pointerup', end);
  app.addEventListener('pointercancel', end);
  // Træk arket ned for at lukke det.
  let h = null;
  modal.addEventListener('pointerdown', (ev) => {
    if (!ev.isPrimary || !ev.target.closest('.sheetHead') || ev.target.closest('button')) return;
    h = { y: ev.clientY, t: ev.timeStamp };
    modal.setPointerCapture(ev.pointerId);
    modal.classList.add('drag');
  });
  modal.addEventListener('pointermove', (ev) => {
    if (h) modal.style.translate = '0 ' + Math.max(0, (h.dy = ev.clientY - h.y)) + 'px';
  });
  const drop = (ev) => {
    if (!h) return;
    const { dy = 0, t } = h;
    h = null;
    modal.classList.remove('drag');
    modal.style.removeProperty('translate');
    if (ev.type === 'pointerup' && (dy > 110 || (dy > 30 && dy / (ev.timeStamp - t) > 0.5))) closeSheet();
  };
  modal.addEventListener('pointerup', drop);
  modal.addEventListener('pointercancel', drop);
}
