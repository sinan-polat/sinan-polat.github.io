// ProCAD · src/scripts/bracket3d.ts (c5193b8). Alle mål i mm.
import * as THREE from "./three.module.js";
import { OrbitControls } from "./three.module.js";
const T = 6, R0 = 6, K = 0.33;
const W = 90, LB = 120, LF = 80;
const BA = (R0 + K * T) * Math.PI / 2;
const STEPS = 36;
const V = THREE.Vector3;
const iso = new V(0.72, 0.62, 0.83).normalize();
const views = {
  iso,
  front: new V(1, 1e-3, 0),
  side: new V(0, 1e-3, 1),
  top: new V(0, 1, 1e-3)
};
function plate(upright) {
  const shape = new THREE.Shape();
  const length = upright ? LF : LB;
  const r = 11;
  shape.moveTo(0, 0);
  shape.lineTo(length - r, 0);
  shape.absarc(length - r, r, r, -Math.PI / 2, 0, false);
  shape.absarc(length - r, W - r, r, 0, Math.PI / 2, false);
  shape.lineTo(0, W);
  shape.closePath();
  const hole = (x, y, radius, slot = 0) => {
    const path = new THREE.Path();
    path.absarc(x + slot, y, radius, -Math.PI / 2, Math.PI / 2, false);
    path.absarc(x, y, radius, Math.PI / 2, 1.5 * Math.PI, false);
    path.closePath();
    shape.holes.push(path);
  };
  if (upright) {
    hole(41, 45, 18);
    for (const x of [14, 66]) for (const z of [16, 74]) hole(x, z, 5);
  } else {
    for (const z of [20, 70]) hole(53, z, 7, 37);
  }
  const bevel = 0.45;
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: T - 2 * bevel,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelOffset: -bevel,
    bevelEnabled: true,
    bevelSegments: 2,
    curveSegments: 48
  });
  g.translate(0, 0, bevel);
  g.rotateX(-Math.PI / 2);
  g.translate(0, 0, W);
  if (upright) {
    g.rotateY(Math.PI);
    g.translate(0, 0, W);
  }
  const strokes = [];
  for (const curve of [shape, ...shape.holes]) {
    const points = curve.getPoints(48);
    for (const y of [0, T]) {
      const corners = points.map((p) => new V(upright ? -p.x : p.x, y, upright ? p.y : W - p.y));
      for (let i = 1; i < corners.length; i++) strokes.push(corners[i - 1], corners[i]);
    }
  }
  for (const z of [0, W]) strokes.push(new V(0, 0, z), new V(0, T, z));
  return { geo: g, outline: new THREE.BufferGeometry().setFromPoints(strokes) };
}
function bend(theta) {
  const s = new THREE.Shape();
  let ox = -BA, oy = 0;
  if (!theta) {
    s.moveTo(0, 0);
    s.lineTo(ox, 0);
    s.lineTo(ox, T);
    s.lineTo(0, T);
  } else {
    const r = BA / theta - K * T;
    const a = -Math.PI / 2;
    const cy = T + r;
    s.absarc(0, cy, cy, a, a - theta, true);
    s.absarc(0, cy, r, a - theta, a, false);
    ox = -cy * Math.sin(theta);
    oy = cy * (1 - Math.cos(theta));
  }
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: W, bevelEnabled: false, curveSegments: 48 });
  return { geo, ox, oy };
}
function brushedSteel() {
  return new THREE.ShaderMaterial({
    vertexShader: `
      varying vec3 pos;
      varying vec3 n;
      varying vec3 local;
      void main() {
        local = position;
        pos = (modelMatrix * vec4(position,1.)).xyz;
        n = mat3(modelMatrix) * normal;
        gl_Position = projectionMatrix * viewMatrix * vec4(pos,1.);
      }
    `,
    fragmentShader: `
      varying vec3 pos;
      varying vec3 n;
      varying vec3 local;
      float hash(vec2 p) {
        vec3 p3 = fract(vec3(p.xyx)*.1031);
        p3 += dot(p3, p3.yzx+33.33);
        return fract((p3.x+p3.y)*p3.z);
      }
      float band(float x, float center, float spread) {
        float v = (x-center)/spread;
        return exp(-v*v);
      }
      void main() {
        vec3 normal = normalize(n);
        vec3 eye = normalize(cameraPosition - pos);
        vec3 ref = reflect(-eye,normal);
        float x = pos.x + 60.;
        float y = pos.y;
        float z = pos.z + 45.;
        float u = .006*x + .004*z - .005*y + .38*ref.z + .28*ref.x;
        float sky = .59 + .14*ref.y - .15*ref.z
          + .19*band(u,.02,.22) - .17*band(u,.42,.24)
          + .24*band(u,.76,.17) + .13*band(u,1.1,.25);
        float edge = .27 + .1*normal.x - .10*normal.z + .05*sin(.05*x+.07*z)
          + .25*band(ref.x + .002*y,.35,.32) + .18*band(ref.z,-.4,.15);
        float face = smoothstep(.3,.98,normal.x + normal.y);
        float tone = mix(edge,sky,face);
        tone += .14*band(ref.y,.94,.18) - .22*band(ref.y,.06,.12);
        tone -= .35*max(0.,tone-.82);
        // Kontakt mellem bund og flange og en smal lys kant omkring bukket.
        tone *= 1. - .44*exp(-.027*max(x,0.)) * max(normal.y,0.);
        tone *= 1. - .56*exp(-.052*max(y-6.,0.)) * max(normal.x,0.);
        float ripple = hash(floor(vec2(local.x*.07,local.z*5.)));
        float fine = hash(floor(vec2(local.x*7.+local.y*8.,local.z*9.)));
        tone += .038*(ripple-.5) + .061*(fine-.5);
        vec3 steel = vec3(.964, .988, 1.024)*tone + vec3(.008,.015,.022);
        gl_FragColor = vec4(clamp(steel,.055,.99),1.);
      }
    `
  });
}
function shadowPlane() {
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { halfLength: { value: LB / 2 } },
    vertexShader: `
      varying vec2 p;
      void main(){
        p = position.xy;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
      }
    `,
    fragmentShader: `
      varying vec2 p;
      uniform float halfLength;
      void main(){
        vec2 box = vec2(halfLength-8.,37.);
        float d = max(0., length(max(abs(p)-box,0.))-7.);
        float farD = max(0., length(max(abs(p-vec2(4.,6.))-box,0.))-7.);
        float a = .34*exp(-.23*d) + .17*exp(-.073*farD);
        gl_FragColor = vec4(.09,.12,.17,a);
      }
    `
  });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(460, 300), mat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.25;
  return ground;
}
function initBracket(root) {
  const get = (q) => root.querySelector(q);
  const canvas = get("canvas");
  const stage = get(".m3d__stage");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 1600);
  camera.position.copy(iso).multiplyScalar(600);
  const controls = new OrbitControls(camera, canvas);
  controls.enableZoom = controls.enablePan = false;
  controls.minPolarAngle = 1e-3;
  controls.maxPolarAngle = Math.PI / 2 - 1e-3;
  controls.rotateSpeed = 0.65;
  canvas.style.touchAction = "pan-y";
  const steel = brushedSteel();
  const paper = new THREE.MeshBasicMaterial({ polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
  const ink = new THREE.LineBasicMaterial();
  const part = new THREE.Group();
  scene.add(part);
  const shadow = shadowPlane();
  scene.add(shadow);
  const makePiece = ({ geo: geometry, outline: contour }) => {
    const mesh = new THREE.Mesh(geometry, steel);
    const outline = new THREE.LineSegments(contour ?? new THREE.EdgesGeometry(geometry, 36), ink);
    mesh.add(outline);
    part.add(mesh);
    return mesh;
  };
  const bottom = makePiece(plate(false));
  const flange = makePiece(plate(true));
  const elbow = makePiece(bend(Math.PI / 2));
  const foldLine = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints([new V(-BA / 2, T + 0.2, -3), new V(-BA / 2, T + 0.2, W + 3)]),
    new THREE.LineDashedMaterial({ color: 16741921, dashSize: 4, gapSize: 2 })
  );
  foldLine.computeLineDistances();
  part.add(foldLine);
  let drawing = false;
  const finish = () => {
    const style = getComputedStyle(document.documentElement);
    paper.color.set(style.getPropertyValue("--c-white").trim());
    ink.color.set(style.getPropertyValue("--c-ink").trim());
    [bottom, flange, elbow].forEach((m) => {
      m.material = drawing ? paper : steel;
      m.children[0].visible = drawing;
    });
    shadow.visible = !drawing;
  };
  let current = -1;
  let height = 0;
  let width = 0;
  function setFold(step) {
    if (step === current) return;
    current = step;
    const theta = step * Math.PI / (2 * STEPS);
    const { geo, ox, oy } = bend(theta);
    elbow.geometry.dispose();
    elbow.geometry = geo;
    const lines2 = elbow.children[0];
    lines2.geometry.dispose();
    lines2.geometry = new THREE.EdgesGeometry(geo, 36);
    flange.rotation.z = -theta;
    flange.position.set(ox, oy, 0);
    foldLine.visible = step === 0;
    height = oy + LF * Math.sin(theta) + T * Math.cos(theta);
    width = LB - ox + LF * Math.cos(theta);
    part.position.set(width / 2 - LB, 0, -W / 2);
    shadow.material.uniforms.halfLength.value = (step === 0 ? width : LB) / 2;
    shadow.position.x = step === 0 ? 0 : part.position.x + LB / 2;
    controls.target.y = height / 2;
  }
  const lines = root.querySelector("[data-lines]");
  const measures = get("[data-measures]");
  const point = (piece, x, y, z) => {
    const p = piece.localToWorld(new V(x, y, z)).project(camera);
    return new THREE.Vector2((p.x + 1) * 320, (1 - p.y) * 220);
  };
  const dimension = (a, b, value, offset) => {
    const delta = b.clone().sub(a);
    if (delta.length() < 55) return "";
    const n = new THREE.Vector2(-delta.y, delta.x).normalize().multiplyScalar(Math.sign(offset));
    const dist = Math.abs(offset);
    const label = a.clone().lerp(b, 0.5).addScaledVector(n, dist);
    const pos = (p, len) => p.clone().addScaledVector(n, len).toArray().join(",");
    let deg = Math.atan2(delta.y, delta.x) * 180 / Math.PI;
    if (deg > 90) deg -= 180;
    if (deg < -90) deg += 180;
    return `<path d="M${pos(a, 5)}L${pos(a, dist + 8)}M${pos(b, 5)}L${pos(b, dist + 8)}" opacity=".8"/>
      <path d="M${pos(a, dist)}L${pos(b, dist)}" marker-start="url(#dim-arrow)" marker-end="url(#dim-arrow)"/>
      <text transform="translate(${label.x} ${label.y}) rotate(${deg})" text-anchor="middle" dy=".35em">${value}</text>`;
  };
  let view = "iso";
  let animating = false;
  function measure() {
    let svg = "";
    if (measures.checked && view && !animating) {
      const flat = current === 0;
      const left = point(part, flat ? -LF - BA : 0, 0, W);
      const right = point(part, LB, 0, W);
      const rightBack = point(part, LB, 0, 0);
      if (view !== "front") svg += dimension(left, right, flat ? width.toFixed(1).replace(".", ",") : "120", 32);
      if (view !== "side") svg += dimension(right, rightBack, "90", 32);
      if (!flat && view !== "top") {
        svg += dimension(point(flange, 0, 0, W), point(flange, -LF, 0, W), "80", -42);
        if (view === "iso" || view === "front") {
          const c = point(flange, -41, T, 45);
          const edge = point(flange, -52, T, 31);
          const dx = view === "iso" ? 126 : 78;
          svg += `<path d="M${edge.x},${edge.y} L${c.x + dx},${c.y - 67} h60" marker-start="url(#dim-arrow)"/>
            <text x="${c.x + dx + 30}" y="${c.y - 76}" text-anchor="middle">\xD836</text>`;
        }
      }
    }
    lines.innerHTML = `<g stroke="var(--c-orange)" stroke-width="1.15" fill="none">${svg}</g>`;
  }
  function render() {
    const normalScale = 2.34 - (1 - current / STEPS) * 0.22;
    const direction = camera.position.clone().sub(controls.target).normalize();
    const span = Math.max(1e-3, Math.hypot(direction.x, direction.z));
    const vertical = height * span + (width * Math.abs(direction.x) + W * Math.abs(direction.z)) * direction.y / span;
    const scale = Math.min(normalScale, 396 / vertical);
    camera.top = 220 / scale;
    camera.bottom = -camera.top;
    camera.right = 320 / scale;
    camera.left = -camera.right;
    camera.updateProjectionMatrix();
    if (!drag) controls.update();
    renderer.render(scene, camera);
    measure();
  }
  function resize() {
    renderer.setPixelRatio(Math.min(2, Math.max(1.5, window.devicePixelRatio)));
    renderer.setSize(stage.clientWidth, stage.clientHeight, false);
    render();
  }
  const range = get("[data-angle]");
  const angleOut = get("[data-angle-out]");
  const viewButtons = root.querySelectorAll("[data-view]");
  const modes = root.querySelectorAll("[data-mode]");
  let frame = 0;
  function sync() {
    const deg = current * 90 / STEPS;
    range.value = String(deg);
    angleOut.value = deg.toLocaleString("da-DK") + "\xB0";
    range.setAttribute("aria-valuetext", angleOut.value);
    const mode = drawing ? "drawing" : current === 0 ? "flat" : "model";
    modes.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.mode === mode)));
    viewButtons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.view === view)));
  }
  function move(name, step = current) {
    cancelAnimationFrame(frame);
    view = name;
    const from = camera.position.clone().sub(controls.target).normalize();
    const to = views[name];
    const start = performance.now(), initial = current;
    const duration = initial === step ? 340 : 560;
    const tick = (now) => {
      const progress = reduce.matches ? 1 : Math.min(1, (now - start) / duration);
      const t = progress * progress * (3 - 2 * progress);
      setFold(Math.round(initial + (step - initial) * t));
      camera.position.copy(from).lerp(to, t).setLength(600).add(controls.target);
      animating = progress < 1;
      render();
      if (progress < 1) {
        range.value = String(current * 90 / STEPS);
        angleOut.value = Number(range.value).toLocaleString("da-DK") + "°";
        frame = requestAnimationFrame(tick);
      } else sync();
    };
    tick(start);
  }
  let drag = false;
  controls.addEventListener("start", () => {
    cancelAnimationFrame(frame);
    animating = false;
    drag = true;
    root.classList.add("is-touched");
  });
  controls.addEventListener("end", () => {
    drag = false;
  });
  controls.addEventListener("change", () => {
    if (!drag) return;
    view = "";
    measures.checked = false;
    sync();
    render();
  });
  range.addEventListener("input", () => {
    cancelAnimationFrame(frame);
    animating = false;
    const offset = camera.position.clone().sub(controls.target);
    setFold(Math.round(Number(range.value) * STEPS / 90));
    camera.position.copy(controls.target).add(offset);
    sync();
    render();
  });
  measures.addEventListener("change", () => {
    if (!view && measures.checked) move("iso");
    else measure();
  });
  viewButtons.forEach((b) => b.addEventListener("click", () => move(b.dataset.view)));
  modes.forEach((b) => b.addEventListener("click", () => {
    drawing = b.dataset.mode === "drawing";
    finish();
    const flat = b.dataset.mode === "flat";
    modes.forEach((btn) => btn.setAttribute("aria-pressed", String(btn === b)));
    move(flat ? "top" : "iso", flat ? 0 : STEPS);
  }));
  finish();
  setFold(STEPS);
  camera.position.copy(iso).multiplyScalar(600).add(controls.target);
  resize();
  sync();
  new ResizeObserver(resize).observe(stage);
  new MutationObserver(() => {
    finish();
    render();
  }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  canvas.addEventListener("webglcontextlost", () => root.classList.remove("is-ready"));
  canvas.addEventListener("webglcontextrestored", () => {
    render();
    root.classList.add("is-ready");
  });
  root.classList.add("is-ready");
}
export {
  initBracket
};
