// Temaet "Film": forrenderede 3D-scener bag teksten.
// Intet bevæger sig under læsning. Kun en blød overgang, når scenen skifter.
// Venteskærm og pause er levende: der er lyset, vandet og sandet selve uret (se live.js).
import { deck, stage, verse } from './model.js';
const wall = 'vaeg';
const byAyah = [
  [13, 27, 'by'],
  [28, 32, 'by-slukket'],
  [33, 33, 'jord'],
  [34, 36, 'oase'],
  [37, 38, 'sol'],
  [39, 40, 'maane'],
  [41, 42, 'skib'],
  [43, 44, 'hav'],
  [48, 54, 'slette'],
];
const titles = [wall, 'by', 'by', 'oase', 'slette'];
const living = { gaard: 'wait', timeglas: 'pause' };
const ofAyah = (n) => byAyah.find(([a, b]) => n >= a && n <= b)?.[2] || wall;
export function scene(s) {
  const x = verse(s);
  switch (stage(s)) {
    case 'home':
      return 'hal';
    case 'dark': {
      // Taleren uddyber: rummet er det samme, men lyset dæmpes (se film.css).
      const under = scene({ ...s, dark: false });
      return under === 'hal' || living[under] ? wall : under;
    }
    case 'wait':
      return 'gaard';
    case 'pause':
      return 'timeglas';
    case 'title':
      return titles[s.p];
    case 'verse':
      return ofAyah(x.a);
    case 'word':
      return x?.a ? ofAyah(x.a) : wall;
    case 'read':
    case 'rec':
      return s.intro ? wall : ofAyah(s.read || s.rec);
    default:
      return wall;
  }
}
// Billederne findes i to størrelser. Store og tætte skærme får 3840 punkter i bredden.
const sharp = Math.max(screen.width, screen.height, innerWidth) * (devicePixelRatio || 1) > 2000;
const small = matchMedia('(max-width:759px),(max-height:489px),(max-aspect-ratio:13/10)');
const tall = matchMedia('(max-aspect-ratio:21/20)');
const at = (path) => new URL('film/' + path, import.meta.url).href;
const picture = async (url) => {
  const img = new Image();
  img.alt = '';
  img.src = url;
  await img.decode();
  return img;
};
const images = new Map(); // Holder aftenens billeder i hukommelsen, så de står klar til næste skift.
function load(name) {
  if (!images.has(name)) {
    const normal = () => picture(at(name + '.webp'));
    images.set(
      name,
      (sharp ? picture(at('4k/' + name + '.avif')).catch(normal) : normal()).catch(() => {
        images.delete(name);
      }),
    );
  }
  return images.get(name);
}
let state,
  wanted = '',
  timer;
function drop(layer) {
  layer.stop?.();
  layer.remove();
}
async function enliven(layer, kind) {
  const canvas = document.createElement('canvas');
  let last;
  const clock = () => {
    const t = state[living[kind]];
    if (t) {
      const end = t.at ?? t.end;
      last = { left: (end - Date.now()) / 1000, total: Math.max(1, (end - t.begin) / 1000) };
    }
    return last;
  };
  layer.append(canvas);
  try {
    const { mount } = await import('./live.js');
    const stop = await mount(canvas, kind, clock, sharp);
    layer.stop = stop;
    if (layer.isConnected) canvas.className = 'on';
    else stop();
  } catch {
    canvas.remove(); // Uden WebGL bliver stillbilledet stående. Uret i teksten virker som altid.
    layer.closest('html')?.classList.add('stille');
  }
}
export async function show(s, on) {
  const root = document.documentElement,
    box = document.getElementById('scene');
  state = s;
  root.classList.toggle('film', on);
  if (!on) {
    wanted = '';
    [...box.children].forEach(drop);
    return;
  }
  let name = scene(s);
  if (name === 'hal' && small.matches) name = wall;
  const mode = stage(s);
  const current = box.querySelector('.on');
  if (name === wanted) {
    if (box.lastElementChild) box.lastElementChild.dataset.mode = mode;
    return;
  }
  wanted = name;
  const still = living[name] && tall.matches ? wall : name; // På højkant står buen for sig foran væggen.
  const fresh = (img) => img && picture(img.src).catch(() => {});
  const ready = still && load(still).then(fresh);
  const img = await Promise.race([ready, new Promise((r) => setTimeout(r, 1500))]);
  if (wanted !== name) return;
  const layer = document.createElement('i');
  layer.dataset.scene = name;
  layer.dataset.mode = mode;
  if (img) layer.prepend(img);
  else if (still) ready.then((late) => late && layer.prepend(late));
  box.append(layer);
  if (living[name]) enliven(layer, name);
  if (current) layer.getBoundingClientRect();
  layer.className = current ? 'on' : 'on now';
  setTimeout(() => {
    while (box.firstElementChild && box.firstElementChild !== layer && layer.isConnected) drop(box.firstElementChild);
  }, 1000);
  // Hent resten af aftenens scener på forhånd, så intet skift venter på nettet.
  if (s.p >= 0)
    deck(s.p).forEach((_, i) => {
      const next = scene({ ...s, i, rec: 0, read: 0, word: null, pause: null, wait: null, dark: false });
      if (next) load(next);
    });
  clearTimeout(timer);
  timer = setTimeout(store, 4000);
}
// Gem hele temaet på maskinen, mens der er net. Så kan aftenen holdes uden forbindelse.
let stored = false;
async function store() {
  if (stored || !navigator.serviceWorker?.controller) return;
  stored = true;
  const { files } = await import('./live.js');
  const stills = ['hal', wall, 'by', 'by-slukket', 'jord', 'oase', 'sol', 'maane', 'skib', 'hav', 'slette', 'gaard', 'timeglas'];
  for (const url of [...stills.map((n) => at(sharp ? '4k/' + n + '.avif' : n + '.webp')), ...files(sharp)])
    try {
      await (await fetch(url, { priority: 'low' })).arrayBuffer();
    } catch {
      stored = false;
    }
}
