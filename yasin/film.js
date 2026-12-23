// Temaet "Film": stille, forrenderede 3D-scener bag teksten.
// Intet bevæger sig under læsning. Kun en blød overgang, når scenen skifter.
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
const ofAyah = (n) => byAyah.find(([a, b]) => n >= a && n <= b)?.[2] || wall;
export function scene(s) {
  const x = verse(s);
  switch (stage(s)) {
    case 'home':
      return 'hal';
    case 'dark':
      return '';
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
const images = new Map();
function load(name) {
  if (!images.has(name)) {
    const img = new Image();
    img.src = new URL('film/' + name + '.webp', import.meta.url).href;
    images.set(name, img.decode().catch(() => images.delete(name)));
  }
  return images.get(name);
}
let wanted = '';
export async function show(s, on) {
  const root = document.documentElement,
    box = document.getElementById('scene');
  root.classList.toggle('film', on);
  if (!on) {
    wanted = '';
    box.replaceChildren();
    return;
  }
  const name = scene(s),
    mode = stage(s);
  const current = box.querySelector('.on');
  if (name === wanted) {
    if (box.lastElementChild) box.lastElementChild.dataset.mode = mode;
    return;
  }
  wanted = name;
  if (name) await Promise.race([load(name), new Promise((r) => setTimeout(r, 1500))]);
  if (wanted !== name) return;
  const layer = document.createElement('i');
  layer.dataset.scene = name;
  layer.dataset.mode = mode;
  box.append(layer);
  if (current) layer.getBoundingClientRect();
  layer.className = current ? 'on' : 'on now';
  setTimeout(() => {
    while (box.firstElementChild && box.firstElementChild !== layer && layer.isConnected)
      box.firstElementChild.remove();
  }, 1000);
  // Hent resten af aftenens scener på forhånd, så intet skift venter på nettet.
  if (s.p >= 0) deck(s.p).forEach((_, i) => {
    const next = scene({ ...s, i, rec: 0, read: 0, word: null, pause: null, wait: null, dark: false });
    if (next) load(next);
  });
}
