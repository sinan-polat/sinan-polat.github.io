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
const stopHint = () => { if (G) G.killTweensOf(state, 'p'); hint && hint.kill(); };
slider.addEventListener('pointerdown', stopHint);
slider.addEventListener('keydown', stopHint);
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

/* ---------- Lyd: byen og roen, lavet live med Web Audio ----------
   Byen er en dyb, lavfrekvent rumlen (ingen skarp hvæsen), som et filter lukker, når man trækker mod Ro.
   Roen er ikke støj, men en blød akkord og enkelte rolige klokketoner. */
const audio = {
  on: false, ac: null,
  mix() {}, tick() {}, whoosh() {},
  start() {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
    const ac = this.ac = new AC(), now = ac.currentTime;
    const gain = v => { const g = ac.createGain(); g.gain.value = v; return g; };
    const filt = (type, f, Q = .7) => { const x = ac.createBiquadFilter(); x.type = type; x.frequency.value = f; x.Q.value = Q; return x; };
    const brown = () => {   // brun støj: næsten kun dybe frekvenser
      const b = ac.createBuffer(2, ac.sampleRate * 4, ac.sampleRate);
      for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let last = 0; for (let i = 0; i < d.length; i++) { last = (last + .02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3.2; } }
      const s = ac.createBufferSource(); s.buffer = b; s.loop = true; s.start(now); return s;
    };
    const master = this.master = gain(0), comp = ac.createDynamicsCompressor(), an = this.an = ac.createAnalyser();
    comp.threshold.value = -20; comp.ratio.value = 3;
    an.fftSize = 512; this.buf = new Uint8Array(an.fftSize);
    master.connect(comp).connect(an).connect(ac.destination);

    // BYEN: dyb rumlen + biler, der glider forbi. Alt over 1,5 kHz er skåret væk fra start.
    const cityLP = this.cityLP = filt('lowpass', 1800, .5), cityG = this.cityG = gain(.5);
    cityLP.connect(cityG).connect(master);
    brown().connect(filt('lowpass', 2000, .5)).connect(gain(.8)).connect(cityLP);
    const carBP = filt('bandpass', 320, .9), carG = gain(0);
    brown().connect(carBP).connect(carG).connect(cityLP);

    // ROEN: en varm akkord (sinus), der ånder langsomt. Ingen støj.
    const padG = this.padG = gain(0), padLP = filt('lowpass', 900, .4), breath = ac.createOscillator(), depth = gain(.25);
    breath.frequency.value = .12; breath.connect(depth).connect(padG.gain); breath.start(now);
    padLP.connect(padG).connect(master);
    [130.81, 196.0, 246.94, 329.63, 392.0].forEach((f, i) => {   // Cmaj9 i et lavt, roligt leje
      const o = ac.createOscillator(); o.type = 'sine'; o.frequency.value = f; o.detune.value = (i - 2) * 3;
      o.connect(gain(i ? .16 : .22)).connect(padLP); o.start(now);
    });
    const chime = (f, at, g = .045) => {   // blød klokketone med langt henfald
      const o = ac.createOscillator(), o2 = ac.createOscillator(), e = gain(0);
      o.frequency.value = f; o2.frequency.value = f * 2; const g2 = gain(.18);
      o.connect(e); o2.connect(g2).connect(e); e.connect(filt('lowpass', 2400)).connect(master);
      e.gain.setValueAtTime(0, at); e.gain.linearRampToValueAtTime(g, at + .02); e.gain.exponentialRampToValueAtTime(.0001, at + 2.4);
      o.start(at); o2.start(at); o.stop(at + 2.5); o2.stop(at + 2.5);
    };
    const notes = [523.25, 587.33, 659.25, 783.99, 880.0];   // C-dur pentatonisk
    const sched = this.sched = () => {
      if (!this.on) return;
      const t = ac.currentTime, p = state.p;
      if (p < .7) {   // en bil glider forbi, dybt og blødt
        carG.gain.cancelScheduledValues(t); carG.gain.setTargetAtTime(.55, t, .6); carG.gain.setTargetAtTime(0, t + 1.6, .7);
        carBP.frequency.setValueAtTime(420, t); carBP.frequency.exponentialRampToValueAtTime(220, t + 2.4);
      }
      if (p > .85 && Math.random() < .7) chime(notes[Math.random() * notes.length | 0], t + .1, .03 * p);
      this.timer = setTimeout(sched, 2600 + Math.random() * 2200);
    };
    this.mix = p => {
      if (!this.ac) return;
      const t = this.ac.currentTime;
      this.cityLP.frequency.setTargetAtTime(110 + 1700 * Math.pow(1 - p, 2), t, .08);   // filteret lukker
      this.cityG.gain.setTargetAtTime(.5 * Math.pow(1 - p, 1.6), t, .1);               // og byen forsvinder helt ved Ro
      const s = Math.max(0, Math.min(1, (p - .35) / .65));
      this.padG.gain.setTargetAtTime(.10 * s * s * (3 - 2 * s), t, .4);
    };
    this.tick = f => { if (this.on) chime(f > 1000 ? 659.25 : 392, ac.currentTime + .01, .05); };
    this.whoosh = () => {   // "Dæmp byen": en blød tone, der falder til ro
      if (!this.on) return; const t = ac.currentTime, o = ac.createOscillator(), e = gain(0);
      o.type = 'sine'; o.frequency.setValueAtTime(330, t); o.frequency.exponentialRampToValueAtTime(131, t + .7);
      e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(.09, t + .05); e.gain.exponentialRampToValueAtTime(.0001, t + 1.1);
      o.connect(e).connect(master); o.start(t); o.stop(t + 1.2);
    };
    return true;
  },
  setOn(v) {
    if (v && !this.ac) { if (!this.start()) return false; }
    this.on = v;
    const t = this.ac.currentTime;
    clearTimeout(this.timer);
    if (v) { this.ac.resume(); this.master.gain.setTargetAtTime(.55, t, .3); this.mix(state.p); this.sched(); wake(); }
    else { this.master.gain.setTargetAtTime(0, t, .15); setTimeout(() => { if (!this.on) this.ac.suspend(); }, 500); }
    return true;
  }
};
/* Lyden starter kun, når brugeren selv slår den til. */
soundBtn.addEventListener('click', () => {
  const v = soundBtn.getAttribute('aria-pressed') !== 'true';
  soundBtn.setAttribute('aria-pressed', v);
  soundBtn.querySelector('.lbl').textContent = v ? 'Lyd til' : 'Lyd';
  if (audio.setOn(v) === false) { soundBtn.hidden = true; }
  else if (v) audio.tick(600);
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
window.lydoAudio = audio;
window.lydoDebug = () => ({ level: +state.level.toFixed(3), cutoff: audio.cityLP ? Math.round(audio.cityLP.frequency.value) : null, city: audio.cityG ? +audio.cityG.gain.value.toFixed(2) : null, calm: audio.padG ? +audio.padG.gain.value.toFixed(3) : null, state: audio.ac ? audio.ac.state : null });
window.previewFrame = (p, t) => { if (G) G.globalTimeline.clear(); root.classList.remove('js-intro'); state.energy = 1; state.p = p; apply(); paint(t); };
})();
