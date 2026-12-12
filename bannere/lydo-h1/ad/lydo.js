/* LYDØ H1 · Skru ned for byen
   Én kreativ, der tilpasser sig formatet med CSS. GSAP styrer intro og overgange,
   Web Audio laver lyden live (ingen lydfiler = ingen ekstra filvægt). */
'use strict';
(() => {
const q = s => document.querySelector(s);
const root = document.documentElement;
const slider = q('input'), product = q('#product'), phone = q('#product .ph'), cv = q('#signal'), ctx2d = cv.getContext('2d');
const soundBtn = q('#sound'), dialog = q('#more');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const G = window.gsap;
const state = { p: 0, energy: reduce.matches ? 1 : 0, level: 0 };
let t0 = performance.now(), loopId = 0, loopUntil = 0;
q('#more img').src = phone.src;

/* ---------- Lydbølgen i canvas ---------- */
function paint(time) {
  const w = innerWidth, h = innerHeight, ratio = Math.min(devicePixelRatio, 2), p = state.p;
  if (cv.width !== Math.round(w * ratio) || cv.height !== Math.round(h * ratio)) { cv.width = Math.round(w * ratio); cv.height = Math.round(h * ratio); }
  ctx2d.setTransform(ratio, 0, 0, ratio, 0, 0); ctx2d.clearRect(0, 0, w, h);
  const tall = w <= h, leader = w / h >= 4, centre = tall ? .5 : leader ? .61 : .72;
  const band = Math.min(w, h), base = h * (tall ? .53 : leader ? .52 : .55);
  const gap = Math.max(3, band / 114), bar = gap * .57;
  const boost = state.energy * (1 + state.level * 1.6);       // lyden løfter bølgen, når den er slået til
  for (let x = gap * .5; x < w; x += gap) {
    const z = x / w, rel = (z - centre) / (tall ? .53 : leader ? .245 : w <= 490 ? .245 : .33);
    const env = tall ? 1 : Math.max(0, 1 - Math.pow(Math.abs(rel), 4));
    if (env < .02) continue;
    const amp = (.07 + .55 * Math.pow(Math.sin(x * .021 + time * 3), 2) + .32 * Math.pow(Math.cos(x * .17 + time * 5), 2)) * (.62 + .38 * Math.cos(x * .048 - time * 4));
    const span = 1 + band * env * (.19 * amp * (1 - p) * boost + .013 * p);
    const y = base + Math.sin(z * 12 + time * 2) * band * (.015 + .01 * p);
    ctx2d.fillStyle = 'rgba(255,235,213,' + (env * (.84 - .35 * p) * Math.min(1, state.energy * 1.4)) + ')';
    ctx2d.fillRect(x, y - span, bar, 2 * span);
  }
}
/* Tegn kun, når noget bevæger sig: intro, træk eller lyd. Ellers står annoncen stille og bruger ingen CPU. */
function frame(now) {
  if (audio.on && audio.an) {
    audio.an.getByteTimeDomainData(audio.buf);
    let sum = 0; for (let i = 0; i < audio.buf.length; i++) { const v = (audio.buf[i] - 128) / 128; sum += v * v; }
    state.level += (Math.min(1, Math.sqrt(sum / audio.buf.length) * 5) - state.level) * .25;
  } else state.level *= .85;
  paint((now - t0) / 1000);
  if (now < loopUntil || audio.on) loopId = requestAnimationFrame(frame); else loopId = 0;
}
function wake(ms = 600) { loopUntil = Math.max(loopUntil, performance.now() + ms); if (!loopId) loopId = requestAnimationFrame(frame); }

/* ---------- By ↔ Ro ---------- */
let wasCalm = false;
function apply() {
  const p = state.p;
  root.style.setProperty('--p', p);
  document.body.classList.toggle('calm', p > .85);
  slider.value = Math.round(p * 100);
  slider.setAttribute('aria-valuetext', p === 0 ? 'By' : p === 1 ? 'Ro' : slider.value + ' % ro');
  phone.style.transform = 'rotate(' + (-12 + p * 17) + 'deg)';
  audio.mix(p);
  const calm = p > .98;
  if (calm && !wasCalm) { audio.tick(1320); if (navigator.vibrate && matchMedia('(pointer:coarse)').matches) navigator.vibrate(12); }
  if (p < .02 && wasCalm) audio.tick(660);
  wasCalm = calm || (wasCalm && p >= .02);
  wake();
}
function set(p) { if (G) G.killTweensOf(state, 'p'); state.p = Math.max(0, Math.min(1, p)); apply(); }
function travel(to, dur = .75) {
  if (!G || reduce.matches) return set(to);
  G.killTweensOf(state, 'p');
  G.to(state, { p: to, duration: dur, ease: 'power2.inOut', onUpdate: apply });
}
slider.addEventListener('pointerdown', () => { if (G) G.killTweensOf(state, 'p'); hint && hint.kill(); });
slider.addEventListener('input', () => set(+slider.value / 100));
q('#change').addEventListener('click', () => {
  audio.whoosh(); travel(1, .7);
  setTimeout(() => { if (!dialog.open) q('#open').focus({ preventScroll: true }); }, reduce.matches ? 0 : 720);
});
q('#open').addEventListener('click', () => { if (G) G.killTweensOf(state, 'p'); dialog.showModal(); if (G && !reduce.matches) G.from('#more img', { rotate: -14, scale: .85, opacity: 0, duration: .6, ease: 'back.out(1.6)' }); });
q('#close').addEventListener('click', () => dialog.close());
dialog.addEventListener('close', () => {
  const small = getComputedStyle(q('#change')).display !== 'none' && getComputedStyle(slider.parentElement).display === 'none';
  if (small) { set(0); q('#change').focus(); }
});
/* clickTag: i produktion sætter annonceserveren adressen. I demoen vises en besked i stedet. */
q('#buy').addEventListener('click', () => {
  const url = window.clickTag || '#demo';
  if (/^https?:/.test(url)) { window.open(url, '_blank'); return; }
  let t = q('.toast'); if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); dialog.appendChild(t); }
  t.textContent = 'Her åbner annoncørens side via clickTag';
  if (G) G.fromTo(t, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: .3, yoyo: true, repeat: 1, repeatDelay: 1.8 }); else t.style.opacity = 1;
});
addEventListener('resize', () => wake(50));
reduce.addEventListener('change', () => { state.energy = 1; set(state.p); });

/* ---------- Lyd: byen og roen, syntetiseret live med Web Audio ---------- */
const audio = {
  on: false, ac: null,
  mix() {}, tick() {}, whoosh() {},
  start() {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
    const ac = this.ac = new AC(), now = ac.currentTime;
    const noise = (kind, secs = 3) => {           // hvid, brun eller lyserød støj som loop
      const b = ac.createBuffer(1, ac.sampleRate * secs, ac.sampleRate), d = b.getChannelData(0);
      let last = 0, b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < d.length; i++) {
        const w = Math.random() * 2 - 1;
        if (kind === 'brown') { last = (last + .02 * w) / 1.02; d[i] = last * 3.5; }
        else if (kind === 'pink') { b0 = .997 * b0 + w * .029591; b1 = .985 * b1 + w * .032534; b2 = .95 * b2 + w * .048056; d[i] = (b0 + b1 + b2 + w * .1848) * .9; }
        else d[i] = w;
      }
      const s = ac.createBufferSource(); s.buffer = b; s.loop = true; s.start(now); return s;
    };
    const gain = v => { const g = ac.createGain(); g.gain.value = v; return g; };
    const filt = (type, f, Q = .7) => { const x = ac.createBiquadFilter(); x.type = type; x.frequency.value = f; x.Q.value = Q; return x; };

    const master = this.master = gain(0), comp = ac.createDynamicsCompressor(), an = this.an = ac.createAnalyser();
    an.fftSize = 512; this.buf = new Uint8Array(an.fftSize);
    master.connect(comp).connect(an).connect(ac.destination);

    // BYEN: brum + trafik, alt gennem ét lavpasfilter, som "støjreduktionen" lukker
    const cityLP = this.cityLP = filt('lowpass', 7000), cityG = this.cityG = gain(.9);
    cityLP.connect(cityG).connect(master);
    noise('brown').connect(gain(.55)).connect(cityLP);
    const trafficBP = filt('bandpass', 700, .8), trafficG = gain(.05);
    noise('white').connect(trafficBP).connect(trafficG).connect(cityLP);
    const horn = gain(0); horn.connect(cityLP);
    [392, 494].forEach(f => { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.connect(filt('lowpass', 1800)).connect(horn); o.start(now); });
    // ROEN: vind og vand, der kommer frem, når byen forsvinder, og en blød akkord som "din musik"
    const calmG = this.calmG = gain(0); calmG.connect(master);
    const wind = gain(.22); noise('pink').connect(filt('bandpass', 420, .5)).connect(wind).connect(calmG);
    const water = gain(.18), waterLFO = ac.createOscillator(), waterDepth = gain(.12);
    waterLFO.frequency.value = .23; waterLFO.connect(waterDepth).connect(water.gain); waterLFO.start(now);
    noise('brown').connect(filt('lowpass', 900)).connect(water).connect(calmG);
    const padG = this.padG = gain(0), padLP = filt('lowpass', 1100);
    padLP.connect(padG).connect(master);
    [261.63, 329.63, 392, 523.25].forEach((f, i) => { const o = ac.createOscillator(); o.type = i % 2 ? 'triangle' : 'sine'; o.frequency.value = f; o.detune.value = (i - 1.5) * 4; o.connect(gain(.25)).connect(padLP); o.start(now); });

    // Planlagte lyde: biler, der kører forbi, et dyt og fugle ved søen
    const sched = this.sched = () => {
      if (!this.on) return;
      const t = ac.currentTime, p = state.p;
      if (p < .9) {   // bil forbi: op, ned og et lille dopplerfald
        trafficG.gain.cancelScheduledValues(t); trafficG.gain.setTargetAtTime(.5, t, .5); trafficG.gain.setTargetAtTime(.05, t + 1.3, .6);
        trafficBP.frequency.setValueAtTime(950, t); trafficBP.frequency.exponentialRampToValueAtTime(480, t + 2.2);
        if (Math.random() < .22) { horn.gain.setValueAtTime(0, t + .6); horn.gain.linearRampToValueAtTime(.09, t + .63); horn.gain.setValueAtTime(.09, t + .9); horn.gain.linearRampToValueAtTime(0, t + .95); }
      }
      if (p > .55) for (let k = 0, n = 2 + (Math.random() * 3 | 0); k < n; k++) {   // fuglekvidder
        const o = ac.createOscillator(), g = gain(0), s = t + .2 + k * .16, f = 2600 + Math.random() * 1400;
        o.frequency.setValueAtTime(f, s); o.frequency.exponentialRampToValueAtTime(f * 1.5, s + .05); o.frequency.exponentialRampToValueAtTime(f * .9, s + .11);
        g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(.035 * p, s + .02); g.gain.linearRampToValueAtTime(0, s + .12);
        o.connect(g).connect(master); o.start(s); o.stop(s + .14);
      }
      this.timer = setTimeout(sched, 1800 + Math.random() * 2600);
    };
    this.mix = p => {
      if (!this.ac) return;
      const t = this.ac.currentTime, closed = Math.pow(1 - p, 2.2);
      this.cityLP.frequency.setTargetAtTime(160 + 6800 * closed, t, .06);
      this.cityG.gain.setTargetAtTime(.05 + .85 * (1 - p), t, .08);
      this.calmG.gain.setTargetAtTime(Math.pow(p, 1.5) * .9, t, .1);
      const s = Math.max(0, Math.min(1, (p - .6) / .4)); this.padG.gain.setTargetAtTime(s * s * (3 - 2 * s) * .09, t, .25);
    };
    this.tick = f => { if (!this.on) return; const t = ac.currentTime, o = ac.createOscillator(), g = gain(0); o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.08, t + .005); g.gain.exponentialRampToValueAtTime(.0001, t + .09); o.connect(g).connect(master); o.start(t); o.stop(t + .1); };
    this.whoosh = () => {   // "Dæmp byen": støj, der lukker sig fra lys til mørk
      if (!this.on) return; const t = ac.currentTime, f = filt('lowpass', 7000, 2), g = gain(0), s = noise('white', 1);
      f.frequency.setValueAtTime(7000, t); f.frequency.exponentialRampToValueAtTime(140, t + .75);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.22, t + .06); g.gain.exponentialRampToValueAtTime(.0001, t + .85);
      s.connect(f).connect(g).connect(master); s.stop(t + .9);
    };
    return true;
  },
  setOn(v) {
    if (v && !this.ac) { if (!this.start()) return false; }
    this.on = v;
    const t = this.ac.currentTime;
    clearTimeout(this.timer);
    if (v) { this.ac.resume(); this.master.gain.setTargetAtTime(.8, t, .25); this.mix(state.p); this.sched(); wake(); }
    else { this.master.gain.setTargetAtTime(0, t, .12); setTimeout(() => { if (!this.on) this.ac.suspend(); }, 400); }
    return true;
  }
};
/* Lyden starter kun, når brugeren selv slår den til. */
soundBtn.addEventListener('click', () => {
  const v = soundBtn.getAttribute('aria-pressed') !== 'true';
  soundBtn.setAttribute('aria-pressed', v);
  soundBtn.querySelector('.lbl').textContent = v ? 'Lyd til' : 'Lyd';
  if (audio.setOn(v) === false) { soundBtn.hidden = true; }
});
/* Stop lyden, når annoncen ikke kan ses (rullet væk eller fanen skjult) */
const pause = hidden => { if (!audio.ac || soundBtn.getAttribute('aria-pressed') !== 'true') return; hidden ? audio.ac.suspend() : audio.ac.resume(); };
document.addEventListener('visibilitychange', () => pause(document.hidden));
if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => pause(!e.isIntersecting), { threshold: .1 }).observe(document.querySelector('main'));

/* ---------- Intro med GSAP ---------- */
let hint = null;
function intro() {
  root.classList.remove('js-intro');
  set(0);
  if (!G || reduce.matches) { state.energy = 1; wake(50); return; }
  const tl = G.timeline({ defaults: { ease: 'power3.out' }, onUpdate: () => wake(100) });
  tl.from('.logo', { y: 18, autoAlpha: 0, duration: .5 })
    .from('h1 .ln, h1 span', { yPercent: 60, autoAlpha: 0, duration: .7, stagger: .12 }, '-=.25')
    .from('#product', { x: () => innerWidth * .06, rotation: -16, autoAlpha: 0, scale: .9, duration: 1.1, ease: 'back.out(1.4)' }, '-=.6')
    .to(state, { energy: 1, duration: 1.4, ease: 'power2.out' }, '<')
    .from('.copy > p', { y: 12, autoAlpha: 0, duration: .45 }, '-=1')
    .from('.controls > *', { y: 14, autoAlpha: 0, duration: .45, stagger: .08 }, '-=.75')
    .from('#sound', { autoAlpha: 0, scale: .8, duration: .35 }, '-=.3');
  // et lille skub i skyderen, der viser, at man kan trække (kun én gang)
  hint = G.timeline({ delay: tl.duration() + .3 })
    .to(state, { p: .22, duration: .55, ease: 'power2.inOut', onUpdate: apply })
    .to(state, { p: 0, duration: .5, ease: 'power2.inOut', onUpdate: apply });
  wake((tl.duration() + 2) * 1000);
}
// Rammen (#product) styres af GSAP, selve billedet (.ph) af skyderen, så de to aldrig kæmper om transform
if (G) G.set('#product', { xPercent: -50, yPercent: -50 }); else product.style.transform = 'translate(-50%,-50%)';
document.fonts && document.fonts.ready ? document.fonts.ready.then(intro) : intro();
window.lydoDebug = () => ({ level: +state.level.toFixed(3), cutoff: audio.cityLP ? Math.round(audio.cityLP.frequency.value) : null, city: audio.cityG ? +audio.cityG.gain.value.toFixed(2) : null, calm: audio.calmG ? +audio.calmG.gain.value.toFixed(2) : null, state: audio.ac ? audio.ac.state : null });
window.previewFrame = (p, t) => { if (G) G.globalTimeline.clear(); root.classList.remove('js-intro'); state.energy = 1; state.p = p; apply(); paint(t); };
})();
