// Ét forløb, uanset om tastatur, klikker eller telefon styrer.
import { AY, DA, ALN, PARTS, S } from './content.js';
export const seq = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
export const sections = (p) => S.filter((x) => x.p === p);
export const range = (x) => (x.a === x.b ? 'Āyah ' + x.a : 'Āyāt ' + x.a + '–' + x.b);
export const deck = (p) =>
  p < 0
    ? []
    : [
        { type: 'title', t: PARTS[p].sub.split(',')[0] },
        ...sections(p).map((x) => ({ ...x, type: 'verse' })),
        { type: 'end', t: 'Afslutningsvers' },
        { type: 'close', t: 'Kaffārat al-majlis' },
      ];
export const base = () => ({
  p: -1,
  i: 0,
  rec: 0,
  intro: 0,
  first: 0,
  read: 0,
  pause: null,
  wait: null,
  night: true,
  light: 'andalus',
  dark: false,
  word: null,
  marks: {},
  focus: [],
  edits: {},
  hidden: [0, 1],
  next: { title: '', date: '', on: false },
  clock: { start: 0, ms: 0, goal: 0, show: false },
});
export const stage = (s) =>
  s.dark
    ? 'dark'
    : s.wait
      ? 'wait'
      : s.pause
        ? 'pause'
        : s.word
          ? 'word'
          : s.rec
            ? 'rec'
            : s.read
              ? 'read'
              : s.p < 0
                ? 'home'
                : deck(s.p)[s.i].type;
export const verse = (s) => deck(s.p)[s.i];
export const startAyah = (s) => verse(s)?.a || sections(s.p)[0]?.a || 1;
export const da = (s, n) => s.edits['a' + n] || DA[n];
export const elapsed = (s, now) => s.clock.ms + (s.clock.start ? Math.max(0, now - s.clock.start) : 0);
export const pad = (n) => String(n).padStart(2, '0');
export function duration(ms) {
  const sec = Math.max(0, Math.ceil(ms / 1000));
  return (
    (sec >= 3600 ? Math.floor(sec / 3600) + ':' : '') +
    pad(Math.floor(sec / 60) % 60) +
    ':' +
    pad(sec % 60)
  );
}
export function info(s) {
  const x = verse(s);
  switch (stage(s)) {
    case 'home':
      return 'Startside';
    case 'word':
      return 'Ord i fokus';
    case 'dark':
      return 'Taleren uddyber';
    case 'pause':
      return 'Pause';
    case 'wait':
      return 'Venteskærm · Del ' + (s.wait.p + 1);
    case 'rec':
      return s.intro === 1 ? 'Istiʿādha' : s.intro === 2 ? 'Basmala' : 'Recitation · Āyah ' + s.rec;
    case 'read':
      return 'Āyah ' + s.read;
    default:
      return PARTS[s.p].name + ' · ' + (x.a ? range(x) + ' · ' : '') + x.t;
  }
}
export function bounds(s) {
  if (s.rec) return [s.intro !== 1, s.intro > 0 || s.rec < 83];
  if (s.read) return [s.read > 1, s.read < 83];
  return [s.i > 0, s.i < deck(s.p).length - 1];
}
export const tokens = (t) => t.trim().split(/\s+/);
export function links(s, id) {
  const [, lang, n, j] = /^([ad])(\d+)-(\d+)$/.exec(id) || [];
  if (!ALN[n] || s.edits['a' + n]) return [id];
  const pairs = ALN[n].split('|').map((g) =>
    g
      ? g.split(',').flatMap((part) => {
          const [a, b] = part.split('-').map(Number);
          return seq(a, b ?? a);
        })
      : [],
  );
  const ai = lang === 'a' ? +j : pairs.findIndex((g) => g.includes(+j));
  return ai < 0 ? [id] : ['a' + n + '-' + ai, ...(pairs[ai] || []).map((k) => 'd' + n + '-' + k)];
}
export function translation(s, id) {
  const n = +id.slice(1).split('-')[0];
  return links(s, id)
    .filter((v) => v.startsWith('d'))
    .map((v) => tokens(da(s, n))[+v.split('-')[1]])
    .join(' ')
    .replace(/[“”".,:;!?–]/g, '')
    .trim();
}
const valid = (v, min, max) => Number.isInteger(v) && v >= min && v <= max;
function go(s, p, i) {
  if (!valid(p, -1, PARTS.length - 1) || !valid(i, 0, Math.max(0, deck(p).length - 1))) return;
  Object.assign(s, {
    p,
    i,
    rec: 0,
    intro: 0,
    first: 0,
    read: 0,
    word: null,
    pause: null,
    wait: null,
    dark: false,
    focus: [],
  });
}
function back(s) {
  if (s.dark) s.dark = false;
  else if (s.wait) s.wait = null;
  else if (s.pause) s.pause = null;
  else if (s.word) s.word = null;
  else if (s.rec) {
    s.rec = 0;
    s.intro = 0;
    s.first = 0;
  } else if (s.read) s.read = 0;
  else go(s, -1, 0);
}
export const readingStep = (t, now) => t.held ?? ((t.offset || 0) + Math.max(0, Math.floor((now-(t.epoch ?? t.begin))/20000)));
export function act(s, action, data = {}, now = Date.now()) {
  if (typeof action !== 'string' || action.length > 90 || !data || typeof data !== 'object') return;
  const [cmd, arg, extra] = action.split(':'),
    n = Number(arg),
    x = verse(s);
  const text = (v, l) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, l) : '');
  switch (cmd) {
    case 'go':
      go(s, n, Number(extra || 0));
      break;
    case 'back':
      back(s);
      break;
    case 'dark':
      s.dark = !s.dark;
      break;
    case 'night':
      s.light = s.light === 'andalus' ? 'paper' : s.light === 'paper' ? 'blue' : 'andalus';
      s.night = s.light !== 'paper';
      break;
    case 'light':
      if (!['paper', 'blue', 'andalus'].includes(arg)) return;
      s.light = arg;
      s.night = arg !== 'paper';
      break;
    case 'next':
    case 'prev': {
      if (s.dark || s.wait || s.pause || s.word) return;
      const d = cmd === 'next' ? 1 : -1;
      if (!bounds(s)[d === 1 ? 1 : 0]) return;
      if (s.rec) {
        if (s.intro === 1) s.intro = s.rec === 1 ? 2 : 0;
        else if (s.intro === 2) s.intro = d > 0 ? 0 : 1;
        else if (d < 0 && s.rec === s.first) s.intro = s.rec === 1 ? 2 : 1;
        else s.rec += d;
      } else if (s.read) s.read += d;
      else go(s, s.p, s.i + d);
      break;
    }
    case 'rec':
    case 'read':
      if (!valid(n, 1, 83)) return;
      Object.assign(s, {
        rec: cmd === 'rec' ? n : 0,
        first: n,
        intro: cmd === 'rec' ? 1 : 0,
        read: cmd === 'read' ? n : 0,
        word: null,
        wait: null,
        pause: null,
        dark: false,
      });
      break;
    case 'pause':
      if (valid(n, 1, 60)) {
        s.pause = { end: now + n * 60000, begin: now };
        s.wait = null;
        s.dark = false;
      }
      break;
    case 'hold':
    case 'turn': {
      const t = s.wait || s.pause;
      if (!t || s.dark) return;
      const i = readingStep(t, now);
      if (cmd === 'hold' && t.held == null) t.held = i;
      else if (cmd === 'turn' && t.held != null) t.held++;
      else {
        t.offset = i + (cmd === 'turn' ? 1 : 0);
        t.epoch = now;
        delete t.held;
      }
      break;
    }
    case 'adjust':
      if (s.pause && [-1, 1].includes(n))
        s.pause.end = Math.max(now + 5000, Math.min(now + 7200000, s.pause.end + n * 60000));
      break;
    case 'wait':
      if (valid(n, 0, 4) && Number.isFinite(data.at) && Math.abs(data.at - now) < 9e7) {
        s.wait = { at: data.at, p: n, begin: now };
        s.pause = null;
        s.dark = false;
      }
      break;
    case 'delay':
      if (s.wait && [-5, 5].includes(n)) s.wait.at += n * 60000;
      break;
    case 'archive':
      if (valid(n, 0, 4))
        s.hidden = s.hidden.includes(n) ? s.hidden.filter((v) => v !== n) : [...s.hidden, n];
      break;
    case 'clock':
      if (arg === 'reset') {
        s.clock.start = s.clock.ms = 0;
      } else if (arg === 'show') s.clock.show = !s.clock.show;
      else if (arg === 'toggle') {
        s.clock.ms = elapsed(s, now);
        s.clock.start = s.clock.start ? 0 : now;
      } else if ([0, 30, 45, 60, 90].includes(n)) s.clock.goal = n;
      break;
    case 'schedule':
      s.next = {
        title: text(data.title, 140),
        date:
          /^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(data.date) && Number.isFinite(Date.parse(data.date))
            ? data.date
            : '',
        on: data.on === true,
      };
      break;
    case 'edit':
      if (!valid(n, 1, 83)) return;
      {
        const v = text(data.value, 500);
        if (!v || v === DA[n]) delete s.edits['a' + n];
        else s.edits['a' + n] = v;
        for (const k in s.marks) if (+k.slice(1).split('-')[0] === n) delete s.marks[k];
      }
      break;
    case 'focus':
      if (!n) s.focus = [];
      else if (x && valid(n, x.a, x.b))
        s.focus = s.focus.includes(n) ? s.focus.filter((m) => m !== n) : [...s.focus, n];
      break;
    case 'clear':
      if (x) for (const k in s.marks) if (valid(+k.slice(1).split('-')[0], x.a, x.b)) delete s.marks[k];
      break;
    case 'mark':
    case 'word': {
      if (!x || !/^([ad])\d{1,2}-\d{1,3}$/.test(arg)) return;
      const [a, b] = arg.slice(1).split('-').map(Number);
      if (!valid(a, x.a, x.b)) return;
      const w = tokens(arg[0] === 'a' ? AY[a] : da(s, a))[b];
      if (!w) return;
      if (cmd === 'word') {
        s.word = { w, m: text(data.mean, 160) };
        break;
      }
      const color = valid(+extra, 1, 3) ? +extra : 1;
      const remove = s.marks[arg] === color;
      for (const k of links(s, arg)) {
        if (remove) delete s.marks[k];
        else s.marks[k] = color;
      }
      break;
    }
  }
}
