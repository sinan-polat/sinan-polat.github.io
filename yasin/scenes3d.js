// 3D-scener til Yā-Sīn-oplægget. Bygges i et element og styres trin for trin.
import * as THREE from './three.module.min.js';

const ease = {
  in: t => t * t * t,
  out: t => 1 - Math.pow(1 - t, 3),
  inOut: t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
};

function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  t.anisotropy = 4;
  return t;
}
// enkel støj-generator (deterministisk)
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

const stoneTex = (tint) => canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = tint || '#5b5a52'; g.fillRect(0, 0, w, h);
  for (let k = 0; k < 4000; k++) { const v = Math.floor(rnd() * 60) - 30; g.fillStyle = `rgba(${v > 0 ? 255 : 0},${v > 0 ? 250 : 0},${v > 0 ? 235 : 0},${Math.abs(v) / 400})`; const r = rnd() * 6 + 1; g.fillRect(rnd() * w, rnd() * h, r, r); }
  g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 3;
  for (let y = 0; y < h; y += 64) { g.beginPath(); g.moveTo(0, y + rnd() * 4); g.lineTo(w, y + rnd() * 4); g.stroke();
    for (let x = (y / 64) % 2 ? 0 : 64; x < w; x += 128) { g.beginPath(); g.moveTo(x + rnd() * 6, y); g.lineTo(x + rnd() * 6, y + 64); g.stroke(); } }
  g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 1.5;
  for (let k = 0; k < 14; k++) { g.beginPath(); let x = rnd() * w, y = rnd() * h; g.moveTo(x, y); for (let j = 0; j < 6; j++) { x += rnd() * 40 - 20; y += rnd() * 40 - 20; g.lineTo(x, y); } g.stroke(); }
});
const sandTex = () => canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = '#2b261d'; g.fillRect(0, 0, w, h);
  for (let k = 0; k < 9000; k++) { const a = rnd() * .09; g.fillStyle = rnd() > .5 ? `rgba(255,235,190,${a})` : `rgba(0,0,0,${a * 1.4})`; g.fillRect(rnd() * w, rnd() * h, 2, 2); }
}, [14, 14]);
const crackTex = () => canvasTex(256, 512, (g, w, h) => {
  g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#ff9440'; g.lineWidth = 5; g.shadowColor = '#ffb060'; g.shadowBlur = 12;
  for (let k = 0; k < 5; k++) { g.beginPath(); let x = w * (.2 + rnd() * .6), y = 0; g.moveTo(x, y); while (y < h) { x += rnd() * 50 - 25; y += 30 + rnd() * 40; g.lineTo(x, y); } g.stroke(); }
});
const glowSprite = canvasTex(128, 128, (g, w) => {
  const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.4, 'rgba(255,255,255,.35)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, w, w);
});
const windowsTex = () => canvasTex(128, 256, (g, w, h) => {
  g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
  for (let y = 18; y < h - 10; y += 34) for (let x = 14; x < w - 10; x += 30) if (rnd() > .35) { g.fillStyle = `rgba(255,${180 + rnd() * 50},${90 + rnd() * 60},${.6 + rnd() * .4})`; g.fillRect(x, y, 12, 18); }
});

// en kappeklædt silhuet (drejet profil)
function figure(mat) {
  const g = new THREE.Group();
  const prof = [[0, 0], [.42, 0], [.38, .5], [.3, 1.0], [.26, 1.25], [.22, 1.38], [.12, 1.46], [0, 1.47]].map(p => new THREE.Vector2(p[0], p[1]));
  const robe = new THREE.Mesh(new THREE.LatheGeometry(prof, 32), mat); robe.castShadow = true; g.add(robe);
  const head = new THREE.Mesh(new THREE.SphereGeometry(.15, 24, 16), mat); head.position.y = 1.62; head.castShadow = true; g.add(head);
  const hood = new THREE.Mesh(new THREE.SphereGeometry(.18, 24, 16, 0, Math.PI * 2, 0, Math.PI * .55), mat); hood.position.set(-.02, 1.63, 0); g.add(hood);
  g.userData.head = head;
  return g;
}

function base(el, opts) {
  const w = el.clientWidth || 800, h = el.clientHeight || 400;
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, opts.small ? 1.5 : 2));
  renderer.setSize(w, h);
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  el.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, w / h, .1, 200);
  const ro = new ResizeObserver(() => { const W = el.clientWidth, H = el.clientHeight; if (!W || !H) return; renderer.setSize(W, H); camera.aspect = W / H; camera.updateProjectionMatrix(); });
  ro.observe(el);
  const tweens = []; let shake = 0, time = 0, raf = 0, last = performance.now(), dead = false;
  const camBase = new THREE.Vector3(), look = new THREE.Vector3();
  const api = {
    renderer, scene, camera, camBase, look, tweens, updaters: [],
    tween(dur, fn, delay = 0, done) { tweens.push({ t0: time + delay, dur, fn, done }); },
    shake(a) { shake = Math.max(shake, a); if (opts.onShake) opts.onShake(a); },
    get time() { return time; },
  };
  // støv
  const dustMat = new THREE.SpriteMaterial({ map: glowSprite, color: 0x6e624f, transparent: true, depthWrite: false, opacity: 0 });
  const puffs = [];
  api.dust = (pos, n = 26, spread = 2.4, color) => {
    for (let k = 0; k < n; k++) {
      const s = new THREE.Sprite(dustMat.clone()); if (color) s.material.color.set(color);
      s.position.copy(pos).add(new THREE.Vector3((rnd() - .5) * spread, rnd() * .4, (rnd() - .5) * spread));
      const v = new THREE.Vector3((rnd() - .5) * 3, rnd() * 1.6 + .4, (rnd() - .5) * 3);
      s.scale.setScalar(.6 + rnd() * .8); scene.add(s); puffs.push({ s, v, life: 0, max: 1.8 + rnd() * 1.4 });
    }
  };
  function frame(now) {
    if (dead) return; raf = requestAnimationFrame(frame);
    const dt = Math.min(.05, (now - last) / 1000); last = now; time += dt;
    for (let k = tweens.length - 1; k >= 0; k--) { const tw = tweens[k]; if (time < tw.t0) continue; const p = Math.min(1, (time - tw.t0) / tw.dur); tw.fn(p); if (p >= 1) { tweens.splice(k, 1); tw.done && tw.done(); } }
    for (let k = puffs.length - 1; k >= 0; k--) { const P = puffs[k]; P.life += dt; const q = P.life / P.max; P.s.position.addScaledVector(P.v, dt); P.v.multiplyScalar(.97); P.s.scale.setScalar(P.s.scale.x + dt * 1.6); P.s.material.opacity = Math.sin(Math.min(1, q) * Math.PI) * .22; if (q >= 1) { scene.remove(P.s); puffs.splice(k, 1); } }
    api.updaters.forEach(f => f(dt, time));
    shake *= Math.pow(.02, dt);
    camera.position.copy(camBase).add(new THREE.Vector3((rnd() - .5) * shake, (rnd() - .5) * shake, (rnd() - .5) * shake * .5));
    camera.lookAt(look);
    renderer.render(scene, camera);
  }
  raf = requestAnimationFrame(frame);
  api.dispose = () => { dead = true; cancelAnimationFrame(raf); ro.disconnect(); renderer.dispose(); scene.traverse(o => { o.geometry && o.geometry.dispose(); }); renderer.domElement.remove(); };
  api.stars = (n, r) => { const g = new THREE.BufferGeometry(), p = []; for (let k = 0; k < n; k++) { const th = rnd() * Math.PI * 2, ph = rnd() * .5; p.push(Math.cos(th) * Math.cos(ph) * r, Math.sin(ph) * r + 4, Math.sin(th) * Math.cos(ph) * r); } g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); const m = new THREE.PointsMaterial({ color: 0xefe6cf, size: .9, sizeAttenuation: false, transparent: true, opacity: .8 }); const pts = new THREE.Points(g, m); scene.add(pts); return pts; };
  return api;
}

function lightCone(color, h, r) {
  const m = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: .1, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const c = new THREE.Mesh(new THREE.ConeGeometry(r, h, 48, 1, true), m); c.position.y = h / 2; return c;
}

/* ---------------- Āyah 9: muren ---------------- */
function mur(el, opts) {
  seed = 11; const A = base(el, opts), { scene, camera } = A;
  scene.background = new THREE.Color(0x060a08); scene.fog = new THREE.FogExp2(0x070b09, .045);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.MeshStandardMaterial({ map: sandTex(), roughness: 1 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  const hemi = new THREE.HemisphereLight(0x6d7f8f, 0x0b0805, .35); scene.add(hemi);
  const moon = new THREE.DirectionalLight(0x9fb3c8, .5); moon.position.set(-8, 10, -6); scene.add(moon);
  const spot = new THREE.SpotLight(0xffd59a, 60, 18, .32, .55, 1.4); spot.position.set(0, 9, 0); spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); spot.target.position.set(0, 0, 0); scene.add(spot, spot.target);
  const cone = lightCone(0xffd9a0, 9, 2.6); scene.add(cone);
  const rim = new THREE.PointLight(0xc9a25a, 2.5, 6); rim.position.set(-1.4, 1.6, -1.2); scene.add(rim);
  const man = figure(new THREE.MeshStandardMaterial({ color: 0x0b0d0c, roughness: .85 })); man.rotation.y = Math.PI / 2; scene.add(man);
  const stars = A.stars(500, 70);
  const stone = new THREE.MeshStandardMaterial({ map: stoneTex(), roughness: .95, color: 0xb0aa9a });
  const mk = (w, h, d, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d, 1, 1, 1), stone); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; m.visible = false; scene.add(m); return m; };
  const wF = mk(.9, 4.6, 3.2, 2.1, 2.3, 0), wB = mk(.9, 4.6, 3.2, -2.1, 2.3, 0), lid = mk(5.4, .7, 3.6, 0, 4.95, 0);
  A.camBase.set(2.2, 2.3, 11.5); A.look.set(0, 2.0, 0);
  A.updaters.push((dt, t) => { const q = Math.min(t, 40); A.camBase.set(2.2 - q * .03, 2.3 + Math.sin(t * .2) * .06, 11.5 - q * .09); });
  const drop = (m, y1, dur, done) => { m.visible = true; const y0 = y1 + 16; m.position.y = y0; A.tween(dur, p => { m.position.y = y0 + (y1 - y0) * ease.in(p); }, 0, () => { m.position.y = y1; A.shake(.55); A.dust(new THREE.Vector3(m.position.x, m === lid ? 4.6 : .1, m.position.z), 34, m === lid ? 4.5 : 2.2); A.tween(.25, p => { m.position.y = y1 + Math.sin(p * Math.PI) * .12; }); done && done(); }); };
  let cur = 0;
  return {
    step(n, instant) {
      for (let k = cur + 1; k <= n; k++) {
        if (k === 1) instant ? (wF.visible = true) : drop(wF, 2.3, .85);
        if (k === 2) instant ? (wB.visible = true) : drop(wB, 2.3, .85);
        if (k === 3) {
          const dark = () => { const s0 = spot.intensity, c0 = cone.material.opacity, h0 = hemi.intensity, f0 = scene.fog.density; A.tween(instant ? .01 : 2.4, p => { spot.intensity = s0 * (1 - p); cone.material.opacity = c0 * (1 - p); hemi.intensity = h0 * (1 - p * .8); scene.fog.density = f0 + p * .05; rim.intensity = 2.5 * (1 - p * .7); stars.material.opacity = .8 * (1 - p); }); };
          if (instant) { lid.visible = true; dark(); } else drop(lid, 4.95, .75, dark);
        }
      }
      cur = Math.max(cur, n);
    },
    dispose: A.dispose,
  };
}

/* ---------------- Āyah 22–23: afguderne ---------------- */
function afguder(el, opts) {
  seed = 23; const A = base(el, opts), { scene } = A;
  scene.background = new THREE.Color(0x0a0605); scene.fog = new THREE.FogExp2(0x0d0706, .06);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshStandardMaterial({ map: stoneTex('#3a332c'), roughness: .9 }));
  floor.material.map.wrapS = floor.material.map.wrapT = THREE.RepeatWrapping; floor.material.map.repeat.set(10, 10);
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const amb = new THREE.HemisphereLight(0x442222, 0x080404, .4); scene.add(amb);
  const fires = [-5, 5].map(x => { const l = new THREE.PointLight(0xff7a30, 14, 14, 1.6); l.position.set(x, 1.6, -2.5); l.castShadow = true; scene.add(l); const b = new THREE.Mesh(new THREE.SphereGeometry(.18, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffa050 })); b.position.copy(l.position); scene.add(b); const bowl = new THREE.Mesh(new THREE.CylinderGeometry(.35, .2, .3, 20), new THREE.MeshStandardMaterial({ color: 0x2a2018 })); bowl.position.set(x, 1.35, -2.5); scene.add(bowl); const leg = new THREE.Mesh(new THREE.CylinderGeometry(.06, .1, 1.3, 10), bowl.material); leg.position.set(x, .65, -2.5); scene.add(leg); return l; });
  A.updaters.push((dt, t) => fires.forEach((l, j) => { l.intensity = l.userData.base * (0.85 + Math.sin(t * 9 + j) * .08 + Math.sin(t * 23 + j * 2) * .06); }));
  fires.forEach(l => l.userData.base = 14);
  for (let k = 0; k < 6; k++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.35, .4, 7, 20), new THREE.MeshStandardMaterial({ map: stoneTex('#2c2621'), roughness: .9 })); c.position.set(-7.5 + k * 3, 3.5, -6.5); c.castShadow = c.receiveShadow = true; scene.add(c); }
  const man = figure(new THREE.MeshStandardMaterial({ color: 0x0b0a09, roughness: .85 })); man.rotation.y = .4; scene.add(man);
  const spot = new THREE.SpotLight(0xfff0cc, 0, 16, .28, .5, 1.2); spot.position.set(0, 10, .5); spot.target.position.set(0, 0, 0); spot.castShadow = true; scene.add(spot, spot.target);
  const cone = lightCone(0xfff0cc, 10, 2.8); cone.material.opacity = 0; scene.add(cone);
  const stone = new THREE.MeshStandardMaterial({ map: stoneTex('#6a5a4c'), roughness: .9, emissiveMap: crackTex(), emissive: 0xff7a30, emissiveIntensity: 0 });
  const idols = [[-3.2, -1.2, 2.4], [-1.6, -2.6, 3.0], [1.6, -2.6, 3.0], [3.2, -1.2, 2.4]].map(([x, z, h], j) => {
    const g = new THREE.Group(); g.position.set(x, -h - 1.5, z); g.rotation.y = -x * .12;
    const parts = [];
    const add = (geo, y, s) => { const m = new THREE.Mesh(geo, stone); m.position.y = y; m.castShadow = true; m.receiveShadow = true; g.add(m); parts.push(m); return m; };
    add(new THREE.BoxGeometry(1.3, .45, 1.3), .22);
    add(new THREE.BoxGeometry(.75, h * .55, .6), .45 + h * .27);
    add(new THREE.BoxGeometry(.7, h * .3, .55), .45 + h * .55 + h * .15);
    add(new THREE.BoxGeometry(1.4, .25, .45), .45 + h * .72);
    add(new THREE.SphereGeometry(.32, 20, 14), .45 + h * .85 + .32);
    scene.add(g); return { g, parts, h };
  });
  A.camBase.set(0, 2.8, 10); A.look.set(0, 1.6, -1.2);
  A.updaters.push((dt, t) => { A.camBase.set(Math.sin(t * .08) * 1.6, 2.8, 10 - Math.min(t, 30) * .07); });
  let cur = 0;
  return {
    step(n, instant) {
      const d = instant ? .01 : 1;
      for (let k = cur + 1; k <= n; k++) {
        if (k === 1) A.tween(2.2 * d, p => { spot.intensity = 70 * ease.out(p); cone.material.opacity = .12 * p; });
        if (k === 2) idols.forEach((I, j) => { const y0 = I.g.position.y; A.tween(2.4 * d, p => { I.g.position.y = y0 * (1 - ease.out(p)); }, instant ? 0 : j * .25); if (!instant) A.tween(.1, () => A.shake(.12), j * .25); fires.forEach(l => l.userData.base = 22); });
        if (k === 3) {
          A.tween(.6 * d, p => { stone.emissiveIntensity = p * 2.2; });
          const breakAll = () => {
            A.shake(.6);
            idols.forEach(I => {
              const wp = new THREE.Vector3(); I.g.getWorldPosition(wp); A.dust(wp.clone().setY(.4), 30, 2.4, 0x8a6a50);
              I.parts.forEach((m, j) => {
                const v = new THREE.Vector3((rnd() - .5) * 3, rnd() * 2 + .5, (rnd() - .2) * 2.5), w = new THREE.Vector3(rnd() * 4, rnd() * 4, rnd() * 4);
                m.material = stone.clone(); m.material.transparent = true;
                let vy = v.y;
                A.tween(2.6 * d, p => { const dt = .016; vy -= 9.8 * dt; m.position.x += v.x * dt; m.position.z += v.z * dt; m.position.y = Math.max(.15, m.position.y + vy * dt); if (m.position.y <= .15) { vy = Math.abs(vy) * .25; v.multiplyScalar(.7); } m.rotation.x += w.x * dt; m.rotation.y += w.y * dt; m.rotation.z += w.z * dt; m.material.opacity = 1 - Math.max(0, p - .55) / .45; m.material.emissiveIntensity = 2.2 * (1 - p); });
              });
            });
            fires.forEach(l => l.userData.base = 6);
            A.tween(2.5 * d, p => { spot.intensity = 70 + 50 * p; amb.intensity = .4 * (1 - p * .6); });
          };
          instant ? breakAll() : A.tween(.01, () => {}, .7, breakAll);
        }
      }
      cur = Math.max(cur, n);
    },
    dispose: A.dispose,
  };
}

/* ---------------- Āyah 29: ét eneste råb ---------------- */
function raab(el, opts) {
  seed = 29; const A = base(el, opts), { scene } = A;
  scene.background = new THREE.Color(0x070a0d); scene.fog = new THREE.FogExp2(0x0a0d10, .028);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshStandardMaterial({ map: sandTex(), roughness: 1 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  const hemi = new THREE.HemisphereLight(0x5a6a80, 0x0b0805, .45); scene.add(hemi);
  const moon = new THREE.DirectionalLight(0xaab8d0, .6); moon.position.set(-20, 30, -30); scene.add(moon);
  const moonDisc = new THREE.Mesh(new THREE.CircleGeometry(2.2, 32), new THREE.MeshBasicMaterial({ color: 0xf3ead2, fog: false })); moonDisc.position.set(-30, 26, -70); scene.add(moonDisc);
  const stars = A.stars(700, 90);
  const bmats = []; const WT = [0, 1, 2, 3, 4, 5].map(() => windowsTex());
  const wall = new THREE.MeshStandardMaterial({ map: stoneTex('#4a4236'), roughness: .95 });
  for (let k = 0; k < 140; k++) {
    const side = k % 2 ? 1 : -1, row = Math.floor(k / 2), z = 6 - row * 2.2 + (rnd() - .5), x = side * (3.2 + rnd() * 1.5 + (rnd() > .7 ? 3 : 0));
    const w = 1.6 + rnd() * 1.2, h = 1.6 + rnd() * 3.2, d = 1.6 + rnd() * .8;
    const m = new THREE.MeshStandardMaterial({ map: wall.map, roughness: .95, emissiveMap: WT[k % 6], emissive: 0xffb860, emissiveIntensity: 1.6 });
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, h / 2, z); b.castShadow = b.receiveShadow = true; scene.add(b);
    bmats.push({ m, dist: Math.abs(z + 20) + Math.abs(x) });
    if (rnd() > .82) { const dome = new THREE.Mesh(new THREE.SphereGeometry(Math.min(w, d) * .45, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), wall); dome.position.set(x, h, z); scene.add(dome); }
  }
  const lamps = []; for (let k = 0; k < 8; k++) { const l = new THREE.PointLight(0xffa850, 6, 9, 1.8); l.position.set(k % 2 ? 2 : -2, 1.4, 4 - k * 6); scene.add(l); lamps.push(l); }
  const flash = new THREE.AmbientLight(0xfff4dc, 0); scene.add(flash);
  const ring = new THREE.Mesh(new THREE.RingGeometry(.9, 1, 96), new THREE.MeshBasicMaterial({ color: 0xffe9b8, transparent: true, opacity: 0, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  ring.rotation.x = -Math.PI / 2; ring.position.set(0, 8, -18); scene.add(ring);
  A.camBase.set(0, 6, 16); A.look.set(0, 2.5, -14);
  A.updaters.push((dt, t) => { A.camBase.set(0, 6 - Math.min(t, 30) * .03, 16 - Math.min(t, 30) * .12); });
  bmats.sort((a, b) => a.dist - b.dist);
  let cur = 0;
  return {
    step(n, instant) {
      const d = instant ? .01 : 1;
      for (let k = cur + 1; k <= n; k++) {
        if (k === 1 && !instant) {
          A.shake(.9);
          A.tween(1.6, p => { flash.intensity = 6 * Math.pow(1 - p, 2); });
          A.tween(2.4, p => { const s = 1 + p * 70; ring.scale.set(s, s, s); ring.material.opacity = (1 - p) * .9; });
          A.tween(.01, () => A.shake(.5), .5);
        }
        if (k === 2) {
          bmats.forEach((B, j) => { const e0 = B.m.emissiveIntensity; A.tween(.6 * d, p => { B.m.emissiveIntensity = e0 * (1 - p); }, instant ? 0 : .3 + j * .022); });
          lamps.forEach((l, j) => A.tween(.4 * d, p => { l.intensity = 6 * (1 - p); }, instant ? 0 : j * .25));
          A.tween(3.5 * d, p => { stars.material.opacity = .8 * (1 - p); hemi.intensity = .45 * (1 - p * .75); moon.intensity = .6 * (1 - p * .6); }, instant ? 0 : 1.5);
        }
      }
      cur = Math.max(cur, n);
    },
    dispose: A.dispose,
  };
}

const SCENES = { mur, afguder, raab };
export function build(name, el, opts = {}) { return SCENES[name] ? SCENES[name](el, opts) : null; }
export const names = Object.keys(SCENES);
