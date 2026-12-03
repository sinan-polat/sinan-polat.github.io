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
  A.camBase.set(1.6, 2.4, 10.5); A.look.set(0, 2.1, 0);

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
  A.camBase.set(0, 2.9, 9.4); A.look.set(0, 1.7, -1.2);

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
  A.camBase.set(0, 5.4, 13); A.look.set(0, 2.5, -14);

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


/* ---------------- Del 2 som 3D-kortfilm (āyāt 13–23 + i dag) ---------------- */
function byensfolk(el, opts) {
  seed = 13; const A = base(el, opts), { scene, camera, renderer } = A;
  const story = opts.story || [];
  // --- overlay: letterbox, filmkorn, fortælling ---
  const ov = document.createElement('div'); ov.className = 'film';
  ov.innerHTML = `<div class="lb t"></div><div class="lb b"></div><div class="grain"></div><div class="beat"></div><div class="cut"></div><div class="narr"><small></small><p class="l1"></p><p class="l2"></p></div><div class="qs"><p>Hvem er budbringeren i dag?</p><p>Hvem lukker porten?</p><p>Og hvem af os løber?</p></div>`;
  el.appendChild(ov);
  const nSmall = ov.querySelector('small'), nL1 = ov.querySelector('.l1'), nL2 = ov.querySelector('.l2'), narr = ov.querySelector('.narr');
  // --- himmel ---
  const skyTex = canvasTex(16, 256, (g, w, h) => { const r = g.createLinearGradient(0, 0, 0, h); r.addColorStop(0, '#05070a'); r.addColorStop(.55, '#1a1c22'); r.addColorStop(.78, '#5a3a22'); r.addColorStop(1, '#2a1a10'); g.fillStyle = r; g.fillRect(0, 0, w, h); });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(140, 32, 16), new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false }));
  scene.add(sky);
  scene.fog = new THREE.FogExp2(0x2a1d14, .03);
  const stars = A.stars(600, 120);
  const hemi = new THREE.HemisphereLight(0x8a7a6a, 0x0a0705, .5); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xff9a50, 1.1); sun.position.set(30, 8, -60); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, far: 150 }); scene.add(sun);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), new THREE.MeshStandardMaterial({ map: sandTex(), roughness: 1 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  // --- den gamle by ---
  const old = new THREE.Group(); scene.add(old);
  const wallMap = stoneTex('#6a5c48'); const WT = [0, 1, 2, 3, 4, 5].map(() => windowsTex());
  const bmats = [];
  const house = (x, z, w, h, d) => { const m = new THREE.MeshStandardMaterial({ map: wallMap, roughness: .95, emissiveMap: WT[bmats.length % 6], emissive: 0xffb060, emissiveIntensity: 1.3 }); const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, h / 2, z); b.castShadow = b.receiveShadow = true; old.add(b); bmats.push(m); if (rnd() > .78) { const dome = new THREE.Mesh(new THREE.SphereGeometry(Math.min(w, d) * .45, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ map: wallMap, roughness: .9 })); dome.position.set(x, h, z); dome.castShadow = true; old.add(dome); } };
  const street = (z0, z1) => { for (let z = z0; z > z1; z -= 2.6) for (const s of [-1, 1]) { house(s * (4.6 + rnd() * 1.2), z + rnd() * .6, 2 + rnd() * 1.2, 2.4 + rnd() * 3.4, 2.2 + rnd() * .6); if (rnd() > .35) house(s * (8.2 + rnd() * 2.5), z + rnd(), 2.4, 3 + rnd() * 4.5, 2.4); } };
  street(-2, -9);
  for (let z = -10.5; z > -28; z -= 2.6) for (const s of [-1, 1]) house(s * (12 + rnd() * 1.5), z, 2.6, 3 + rnd() * 4, 2.4);
  for (let x = -10.5; x <= 10.5; x += 2.6) if (Math.abs(x) > 3) house(x, -29.5 - rnd(), 2.4, 3 + rnd() * 4, 2.4);
  street(-31, -58);
  const minaret = new THREE.Mesh(new THREE.CylinderGeometry(.5, .7, 12, 16), new THREE.MeshStandardMaterial({ map: wallMap })); minaret.position.set(-9, 6, -33); minaret.castShadow = true; old.add(minaret);
  // byport
  const stoneM = new THREE.MeshStandardMaterial({ map: stoneTex('#7a6a54'), roughness: .9 });
  const box = (w, h, d, x, y, z, m) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m || stoneM); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; old.add(b); return b; };
  box(1.8, 6, 1.8, -2.9, 3, 0); box(1.8, 6, 1.8, 2.9, 3, 0); box(7.6, 1.2, 1.8, 0, 6.4, 0);
  for (const s of [-1, 1]) for (let k = 0; k < 8; k++) box(1.6, 4 + rnd(), 1.4, s * (4.6 + k * 1.6), 2.2, 0);
  const doorM = new THREE.MeshStandardMaterial({ color: 0x3a2a1a, roughness: .8 });
  const doors = [-1, 1].map(s => { const pv = new THREE.Group(); pv.position.set(s * 2, 0, 0); const d = new THREE.Mesh(new THREE.BoxGeometry(2, 4.8, .25), doorM); d.position.set(-s * 1, 2.4, 0); d.castShadow = true; pv.add(d); pv.rotation.y = s * 1.45; old.add(pv); return pv; });
  // afguder bag pladsen
  const idolM = new THREE.MeshStandardMaterial({ map: stoneTex('#6a5a4c'), roughness: .9, emissiveMap: crackTex(), emissive: 0xff7a30, emissiveIntensity: 0 });
  const idols = [[-6, -23, 2.6], [-2.4, -24.5, 3.2], [2.4, -24.5, 3.2], [6, -23, 2.6]].map(([x, z, h]) => { const g = new THREE.Group(); g.position.set(x, 0, z); const parts = []; const add = (geo, y) => { const m = new THREE.Mesh(geo, idolM); m.position.y = y; m.castShadow = true; g.add(m); parts.push(m); }; add(new THREE.BoxGeometry(1.4, .5, 1.4), .25); add(new THREE.BoxGeometry(.8, h * .55, .65), .5 + h * .27); add(new THREE.BoxGeometry(.75, h * .3, .6), .5 + h * .7); add(new THREE.BoxGeometry(1.5, .26, .5), .5 + h * .78); add(new THREE.SphereGeometry(.34, 20, 14), .5 + h * .92 + .34); old.add(g); return { g, parts }; });
  // folkemængden (instanser)
  const N = 54, robeGeo = new THREE.LatheGeometry([[0, 0], [.42, 0], [.38, .5], [.3, 1.0], [.26, 1.25], [.22, 1.38], [.12, 1.46], [0, 1.47]].map(p => new THREE.Vector2(p[0], p[1])), 20), headGeo = new THREE.SphereGeometry(.16, 16, 12);
  const crowdM = new THREE.MeshStandardMaterial({ color: 0x15110e, roughness: .85 });
  const robes = new THREE.InstancedMesh(robeGeo, crowdM, N), heads = new THREE.InstancedMesh(headGeo, crowdM, N); robes.castShadow = heads.castShadow = true; old.add(robes, heads);
  const cpos = []; for (let k = 0; k < N; k++) { const row = Math.floor(k / 11), x = (k % 11 - 5) * 1.05 + (row % 2) * .5 + (rnd() - .5) * .3, z = -13.5 - row * 1.15 + (rnd() - .5) * .3; cpos.push({ x, z, ph: rnd() * 6, s: .92 + rnd() * .16 }); }
  const dummy = new THREE.Object3D(); let sway = 0;
  const placeCrowd = (t) => { cpos.forEach((c, k) => { dummy.position.set(c.x, 0, c.z); dummy.rotation.set(0, Math.PI + Math.sin(t * .8 + c.ph) * sway * .25, Math.sin(t * 1.3 + c.ph) * sway * .04); dummy.scale.setScalar(c.s); dummy.updateMatrix(); robes.setMatrixAt(k, dummy.matrix); dummy.position.y += 1.62 * c.s; dummy.updateMatrix(); heads.setMatrixAt(k, dummy.matrix); }); robes.instanceMatrix.needsUpdate = heads.instanceMatrix.needsUpdate = true; };
  placeCrowd(0);
  // sten i hænderne
  const rocks = cpos.filter((_, k) => k % 4 === 1).map(c => { const r = new THREE.Mesh(new THREE.DodecahedronGeometry(.13, 0), new THREE.MeshStandardMaterial({ color: 0x555049, roughness: 1 })); r.position.set(c.x, 1.2, c.z); r.visible = false; old.add(r); return r; });
  // de tre lys (sendebudene vises kun som lys)
  const orb = () => { const g = new THREE.Group(); const core = new THREE.Mesh(new THREE.SphereGeometry(.16, 16, 12), new THREE.MeshBasicMaterial({ color: 0xfff1cc })); const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowSprite, color: 0xffd98a, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .9 })); glow.scale.setScalar(1.8); const l = new THREE.PointLight(0xffd9a0, 10, 9, 1.6); g.add(core, glow, l); g.userData = { l, glow }; g.visible = false; scene.add(g); return g; };
  const o1 = orb(), o2 = orb(), o3 = orb();
  const beam = lightCone(0xffe6b0, 14, 4.5); beam.material.opacity = 0; beam.position.set(0, 0, -11); beam.rotation.x = 0; scene.add(beam);
  // fugle
  const NB = 46, birdGeo = new THREE.BufferGeometry(); birdGeo.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, -.5, .12, -.15, -.05, 0, .15, 0, 0, 0, .5, .12, -.15, .05, 0, .15], 3)); birdGeo.computeVertexNormals();
  const birds = new THREE.InstancedMesh(birdGeo, new THREE.MeshBasicMaterial({ color: 0x050505, side: THREE.DoubleSide }), NB); birds.visible = false; scene.add(birds);
  const bdat = [...Array(NB)].map(() => ({ o: new THREE.Vector3((rnd() - .5) * 8, (rnd() - .5) * 2.5, (rnd() - .5) * 6), ph: rnd() * 6, s: .6 + rnd() * .6 }));
  let birdMode = 0, birdT = 0; // 1: fejer over himlen, 2: kredser over folket
  // løberen
  const runner = figure(new THREE.MeshStandardMaterial({ color: 0x0b0d0c, roughness: .85 })); runner.visible = false; scene.add(runner);
  const runLight = new THREE.SpotLight(0xffe2a8, 0, 14, .3, .6, 1.2); runLight.castShadow = true; scene.add(runLight, runLight.target);
  // det moderne sæt
  const modern = new THREE.Group(); modern.visible = false; scene.add(modern);
  const winCool = [0, 1, 2].map(() => canvasTex(128, 512, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); for (let y = 10; y < h; y += 22) for (let x = 8; x < w; x += 20) if (rnd() > .45) { g.fillStyle = rnd() > .3 ? `rgba(170,200,235,${.5 + rnd() * .5})` : `rgba(255,210,150,${.6 + rnd() * .4})`; g.fillRect(x, y, 10, 12); } }));
  for (let z = 30; z > -60; z -= 4.5) for (const s of [-1, 1]) { const h = 8 + rnd() * 22, w = 3 + rnd() * 2; const t = new THREE.Mesh(new THREE.BoxGeometry(w, h, 3.4), new THREE.MeshStandardMaterial({ color: 0x1a1d22, roughness: .6, metalness: .2, emissiveMap: winCool[Math.floor(rnd() * 3)], emissive: 0xffffff, emissiveIntensity: .9 })); t.position.set(s * (6 + rnd() * 3), h / 2, z); t.castShadow = true; modern.add(t); }
  for (let z = 20; z > -40; z -= 8) for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(.06, .08, 4, 8), new THREE.MeshStandardMaterial({ color: 0x111 })); p.position.set(s * 3.6, 2, z); modern.add(p); const l = new THREE.PointLight(0xffc98a, 4, 7, 1.8); l.position.set(s * 3.3, 3.9, z); modern.add(l); }
  const people = []; for (let k = 0; k < 22; k++) { const g = new THREE.Group(); const body = new THREE.Mesh(new THREE.CapsuleGeometry(.24, .9, 4, 12), new THREE.MeshStandardMaterial({ color: 0x0c0d0f, roughness: .8 })); body.position.y = .95; const hd = new THREE.Mesh(new THREE.SphereGeometry(.17, 14, 10), body.material); hd.position.y = 1.72; const ph = new THREE.Mesh(new THREE.PlaneGeometry(.12, .2), new THREE.MeshBasicMaterial({ color: 0xbfe0ff })); ph.position.set(0, 1.25, .3); ph.rotation.x = -.6; const pl = new THREE.PointLight(0x9fd0ff, .9, 1.4); pl.position.set(0, 1.35, .45); g.add(body, hd, ph, pl); g.position.set((k % 11 - 5) * 1.2 + (rnd() - .5) * .4, 0, -13.5 - Math.floor(k / 11) * 1.4); g.rotation.y = Math.PI + (rnd() - .5) * .6; modern.add(g); people.push(g); }
  const walker = new THREE.Group(); { const body = new THREE.Mesh(new THREE.CapsuleGeometry(.25, .95, 4, 12), new THREE.MeshStandardMaterial({ color: 0x0c0d0f })); body.position.y = 1; const hd = new THREE.Mesh(new THREE.SphereGeometry(.18, 14, 10), body.material); hd.position.y = 1.8; walker.add(body, hd); walker.position.set(0, 0, -17); modern.add(walker); }
  const tSpot = new THREE.SpotLight(0xfff0d0, 0, 18, .25, .5, 1.2); tSpot.position.set(0, 12, -12); tSpot.target = walker; tSpot.castShadow = true; scene.add(tSpot);
  // svævende støv i luften
  const moteG = new THREE.BufferGeometry(), mp = []; for (let k = 0; k < 500; k++) mp.push((rnd() - .5) * 30, rnd() * 8, 10 - rnd() * 40); moteG.setAttribute('position', new THREE.Float32BufferAttribute(mp, 3));
  const motes = new THREE.Points(moteG, new THREE.PointsMaterial({ map: glowSprite, color: 0xffd9a0, size: .12, transparent: true, opacity: .5, depthWrite: false, blending: THREE.AdditiveBlending })); scene.add(motes);
  // --- kameraindstillinger og farvetoner pr. kapitel ---
  const SHOT = [null,
    { p: [0, 8, 34], l: [0, 2.5, -8] }, { p: [0, 1.7, 18], l: [0, 1.7, 0] }, { p: [4.5, 2.2, 8], l: [0, 2.4, 0] }, { p: [0, 2.6, 10], l: [0, 4, 0] },
    { p: [0, 3.2, -5.5], l: [0, 1.3, -17] }, { p: [6, 5, -7], l: [0, 1, -16] }, { p: [0, 2.2, -6], l: [0, 6, -18] }, { p: [-4, 1.8, -10], l: [0, 1.6, -16] },
    { p: [0, 1.7, -7.5], l: [0, 4.2, -16] }, { p: [1.2, 1.2, -25], l: [0, 1.4, -42] }, { p: [0, 2.6, -8], l: [0, 2.3, -20] }, { p: [0, 2.4, -4], l: [0, 2.2, -17] }];
  const GRADE = [null,
    { sky: 0xffffff, fog: 0x2a1d14, fd: .022, hemi: .65, sun: 1.4, sc: 0xff9a50, win: 1.4, ex: 1.15 }, { sky: 0xe8e0d8, fog: 0x231a14, fd: .03, hemi: .45, sun: .9, sc: 0xff9a50, win: 1.3, ex: 1.05 },
    { sky: 0x8a8ea0, fog: 0x10141a, fd: .04, hemi: .3, sun: .25, sc: 0x8aa0ff, win: .7, ex: .95 }, { sky: 0xd8c8a8, fog: 0x1e1a14, fd: .03, hemi: .45, sun: .6, sc: 0xffc070, win: 1.1, ex: 1.1 },
    { sky: 0xc07060, fog: 0x2a0d08, fd: .035, hemi: .35, sun: .7, sc: 0xff5030, win: .9, ex: 1 }, { sky: 0xd0b090, fog: 0x1e1610, fd: .03, hemi: .4, sun: .5, sc: 0xffb060, win: 1, ex: 1.05 },
    { sky: 0xb0a8a8, fog: 0x1c1818, fd: .032, hemi: .35, sun: .35, sc: 0xa0a0b0, win: .8, ex: 1 }, { sky: 0xa04030, fog: 0x300806, fd: .045, hemi: .28, sun: .6, sc: 0xff3018, win: .6, ex: .95 },
    { sky: 0xa07070, fog: 0x1a0e0e, fd: .034, hemi: .38, sun: .35, sc: 0x904040, win: .6, ex: 1 }, { sky: 0xe0c8a0, fog: 0x241a12, fd: .03, hemi: .45, sun: .9, sc: 0xffa060, win: 1, ex: 1.05 },
    { sky: 0x806060, fog: 0x1a0c08, fd: .04, hemi: .3, sun: .2, sc: 0xff7030, win: .5, ex: 1 }, { sky: 0x405070, fog: 0x0c1018, fd: .022, hemi: .4, sun: 0, sc: 0x8090b0, win: 0, ex: 1.05 }];
  const cur = { p: new THREE.Vector3(...SHOT[1].p), l: new THREE.Vector3(...SHOT[1].l) };
  A.camBase.copy(cur.p); A.look.copy(cur.l);
  let ch = 0, chT = 0;
  const lerpC = (a, b, t) => a.clone().lerp(new THREE.Color(b), t);
  function grade(g, dur) {
    const s0 = { sky: sky.material.color.clone(), fog: scene.fog.color.clone(), fd: scene.fog.density, hemi: hemi.intensity, sun: sun.intensity, sc: sun.color.clone(), win: bmats[0].emissiveIntensity, ex: renderer.toneMappingExposure };
    A.tween(dur, p => { const e = ease.inOut(p); sky.material.color.copy(lerpC(s0.sky, g.sky, e)); scene.fog.color.copy(lerpC(s0.fog, g.fog, e)); scene.fog.density = s0.fd + (g.fd - s0.fd) * e; hemi.intensity = s0.hemi + (g.hemi - s0.hemi) * e; sun.intensity = s0.sun + (g.sun - s0.sun) * e; sun.color.copy(lerpC(s0.sc, g.sc, e)); bmats.forEach(m => m.emissiveIntensity = s0.win + (g.win - s0.win) * e); renderer.toneMappingExposure = s0.ex + (g.ex - s0.ex) * e; });
  }
  const cutEl = ov.querySelector('.cut');
  function shot(s, dur) {
    const p1 = new THREE.Vector3(...s.p), l1 = new THREE.Vector3(...s.l);
    // skift mellem uden for og inden for byen (eller lange spring): hårdt klip via sort, ikke gennem murene
    if (dur > .1 && ((cur.p.z > 0) !== (p1.z > 0) || cur.p.distanceTo(p1) > 16)) { cutEl.classList.remove('go'); void cutEl.offsetWidth; cutEl.classList.add('go'); A.tween(.45, () => {}, 0, () => { cur.p.copy(p1); cur.l.copy(l1); chT = 0; }); return; }
    const p0 = cur.p.clone(), l0 = cur.l.clone(); A.tween(dur, p => { const e = ease.inOut(p); cur.p.lerpVectors(p0, p1, e); cur.l.lerpVectors(l0, l1, e); }); }
  // lille, rolig kamerabevægelse inden for hvert kapitel
  A.updaters.push((dt, t) => {
    chT += dt; const push = Math.min(chT, 12) * .05;
    const dir = cur.l.clone().sub(cur.p).normalize();
    A.camBase.copy(cur.p).addScaledVector(dir, push); A.look.copy(cur.l);
    placeCrowd(t);
    const mpos = motes.geometry.attributes.position; for (let k = 0; k < mpos.count; k++) { mpos.setY(k, (mpos.getY(k) + dt * .08) % 8); } mpos.needsUpdate = true;
    [o1, o2, o3].forEach((o, j) => { if (o.visible) o.userData.glow.material.rotation += dt * .3; });
    if (birds.visible) { birdT += dt; bdat.forEach((b, k) => { let c; if (birdMode === 1) c = new THREE.Vector3(30 - birdT * 9, 9 + Math.sin(birdT * .7) * 1.2, -14); else { const a = birdT * .9 + k * .14; c = new THREE.Vector3(Math.cos(a) * 5, 5 + Math.sin(birdT * 1.3 + k) * .5, -16 + Math.sin(a) * 3); } dummy.position.copy(c).add(b.o.clone().multiplyScalar(birdMode === 1 ? 1 : .35)); dummy.rotation.set(0, birdMode === 1 ? -Math.PI / 2 : -(birdT * .9 + k * .14), 0); const f = Math.sin(t * 14 + b.ph); dummy.scale.set(b.s, b.s * (.4 + Math.abs(f)), b.s); dummy.updateMatrix(); birds.setMatrixAt(k, dummy.matrix); }); birds.instanceMatrix.needsUpdate = true; }
    if (runner.visible && runner.userData.run) { const r = runner.userData; r.t += dt; const p = Math.min(1, r.t / 4.2); runner.position.z = -52 + 39 * ease.out(p); runner.position.y = p < 1 ? Math.abs(Math.sin(r.t * 11)) * .12 : 0; runner.rotation.z = p < 1 ? -.18 : 0; runLight.position.set(1, 9, runner.position.z + 3); runLight.target.position.copy(runner.position); if (p < 1 && Math.floor(r.t * 6) !== r.lastPuff) { r.lastPuff = Math.floor(r.t * 6); A.dust(runner.position.clone().setY(.1), 3, .6); } }
  });
  // --- fortællingen ---
  function say(n, instant) {
    const c = story[n - 1]; if (!c) return;
    narr.classList.remove('in'); void narr.offsetWidth;
    nSmall.textContent = `Kapitel ${n}: ${c[1]}`; nL1.textContent = c[2][0]; nL2.textContent = c[2][1];
    narr.classList.add('in'); if (instant) narr.classList.add('now'); else narr.classList.remove('now');
    ov.classList.toggle('today', n === 12);
    ov.classList.toggle('pulse', n === 8);
  }
  function enter(n, instant) {
    const d = instant ? .01 : 1;
    A.tweens.length = 0;
    chT = 0;
    say(n, instant);
    shot(SHOT[n], instant ? .01 : 3.6);
    grade(GRADE[n], instant ? .01 : 3);
    const showOld = n !== 12; old.visible = showOld; modern.visible = !showOld; stars.visible = true;
    // lysene
    const atGate = (o, x) => { o.visible = true; o.position.set(x, 1.6, 2.4); };
    o1.visible = o2.visible = o3.visible = false;
    if (n === 2) { o1.visible = o2.visible = true; o1.position.set(-.5, 1.6, 30); o2.position.set(.5, 1.6, 31); A.tween(6 * d, p => { const e = ease.out(p); o1.position.z = 30 - 27.6 * e; o2.position.z = 31 - 28.6 * e; }); }
    if (n === 3) { atGate(o1, -.6); atGate(o2, .6); }
    if (n === 4) { atGate(o1, -.9); atGate(o2, .9); o3.visible = true; o3.position.set(0, 18, 2.4); A.tween(3.2 * d, p => { o3.position.y = 18 - 16.2 * ease.out(p); }, instant ? 0 : .8, () => { [o1, o2, o3].forEach(o => { o.userData.l.intensity = 16; o.userData.glow.scale.setScalar(2.6); }); if (!instant) A.shake(.12); }); }
    if (n >= 5 && n <= 9) { [o1, o2, o3].forEach((o, j) => { o.visible = true; o.position.set((j - 1) * 1.6, 2.0, -11.2); o.userData.l.intensity = 9; o.userData.glow.scale.setScalar(1.1); }); }
    // porten
    const closed = n >= 3 && n !== 12; doors.forEach((pv, j) => { const s = j ? 1 : -1, r0 = pv.rotation.y, r1 = closed ? 0 : s * 1.45; if (n === 3 && !instant) { pv.rotation.y = s * 1.45; A.tween(.45, p => { pv.rotation.y = s * 1.45 * (1 - ease.in(p)); }, 1.4, () => { if (j === 0) { A.shake(.45); A.dust(new THREE.Vector3(0, .2, .4), 30, 3); [o1, o2].forEach(o => A.tween(1.6, q => { o.userData.l.intensity = 10 * (.35 + .65 * Math.abs(Math.cos(q * 9))); }, .1)); } }); } else pv.rotation.y = r1; });
    // folket
    sway = n === 7 || n === 8 ? 1 : n === 9 ? .5 : .15;
    // lysstråle (den klare overbringelse)
    beam.material.opacity = 0; if (n === 6) A.tween(2.5 * d, p => { beam.material.opacity = .13 * ease.out(p); beam.scale.set(1 + p * .3, 1, 1 + p * .3); }, instant ? 0 : .8);
    // fugle
    birds.visible = n >= 7 && n <= 9; birdMode = n === 7 ? 1 : 2; birdT = n === 7 ? 0 : 3;
    // sten
    rocks.forEach((r, j) => { r.visible = n === 8; if (n === 8) { r.position.y = 1.0; A.tween(.6 * d, p => { r.position.y = 1.0 + 1.2 * ease.out(p); }, instant ? 0 : 1.4 + j * .08); } });
    if (n === 8 && !instant) { A.tween(.01, () => A.shake(.3), 1.8); }
    // løberen
    runner.visible = n === 10 || n === 11; runner.userData.run = false; runLight.intensity = 0;
    if (n === 10) { runner.rotation.y = 0; runner.position.set(0, 0, -52); runner.userData = { ...runner.userData, run: true, t: instant ? 99 : 0, lastPuff: -1 }; runLight.intensity = 30; }
    if (n === 11) { runner.position.set(0, 0, -13.4); runner.rotation.set(0, Math.PI, 0); runLight.intensity = 0; runLight.position.set(0, 12, -13); runLight.target.position.set(0, 0, -13.4); A.tween(3 * d, p => { runLight.intensity = 80 * ease.out(p); }, instant ? 0 : 3.6); }
    // afguderne
    idols.forEach(I => { I.g.visible = n !== 12; });
    idolM.emissiveIntensity = 0;
    if (n === 11) {
      A.tween(.7 * d, p => { idolM.emissiveIntensity = p * 2.2; }, instant ? 0 : 1.6);
      const breakAll = () => { if (!instant) A.shake(.5); idols.forEach(I => { const wp = new THREE.Vector3(); I.g.getWorldPosition(wp); if (!instant) A.dust(wp.clone().setY(.5), 26, 2.4, 0x8a6a50); I.parts.forEach(m => { const v = new THREE.Vector3((rnd() - .5) * 3, rnd() * 2 + .5, (rnd() - .5) * 2.5 + 1), w = new THREE.Vector3(rnd() * 4, rnd() * 4, rnd() * 4); m.material = idolM.clone(); m.material.transparent = true; let vy = v.y; A.tween(instant ? .01 : 2.6, p => { const dt = instant ? 2.6 : .016; vy -= 9.8 * dt; m.position.x += v.x * dt; m.position.z += v.z * dt; m.position.y = Math.max(.15, m.position.y + vy * dt); if (m.position.y <= .15) { vy = Math.abs(vy) * .25; v.multiplyScalar(.7); } m.rotation.x += w.x * dt; m.rotation.y += w.y * dt; m.rotation.z += w.z * dt; m.material.opacity = instant ? 0 : 1 - Math.max(0, p - .55) / .45; m.material.emissiveIntensity = 2.2 * (1 - p); }); }); }); };
      A.tween(.01, () => {}, instant ? 0 : 2.6, breakAll);
    }
    // i dag
    tSpot.intensity = 0; if (n === 12) { walker.position.z = -17; A.tween(3 * d, p => { tSpot.intensity = 70 * ease.out(p); }, instant ? 0 : 1.2); A.tween(7 * d, p => { walker.position.z = -17 + 3.4 * ease.inOut(p); }, instant ? 0 : 1.5); }
    // vinduer slukkes ikke; i kapitel 3 flakker de
    if (n === 3 && !instant) bmats.forEach((m, j) => { if (j % 3 === 0) A.tween(.8, p => { m.emissiveIntensity = .7 * (p < .5 ? .3 : 1); }, 1.6 + (j % 7) * .05); });
  }
  let cur2 = 0;
  return {
    step(n, instant) { if (n < 1 || n === cur2) return; cur2 = n; ch = n; enter(n, instant); },
    dispose() { ov.remove(); A.dispose(); },
  };
}

const SCENES = { mur, afguder, raab, byensfolk };
export function build(name, el, opts = {}) { return SCENES[name] ? SCENES[name](el, opts) : null; }
export const names = Object.keys(SCENES);
