// Composition: a wall of star and cross tiles runs to all edges. It is richest at the rim and falls quiet where the word stands, so the word is the only focal point.
// Light: one window high on the right. Each tile sits at its own small angle, so each catches a little more or less of it.
// Lettering: the word in white enamel, the vowels in fired gold, set right to left in the app's own naskh. The Danish is plain and calm, as on a museum label.
// A master knows the real wall by: 1 the points of the stars touch exactly, 2 glaze pools dark along each edge, 3 no two tiles share a tone,
// 4 the joint has a lit lip on the side away from the window, 5 stars and crosses are two glazes, not one color with lines on it.
const GROUND = "#0A1440";
const GULD = "#FFD68A", HVID = "#FFFFFF";
const FARVE = {
  ord: { dyb: "#091647", mel: "#1C41AE", lys: "#7FA4FF", kryds: "#122C84" },
  fiqh: { dyb: "#032A21", mel: "#0A5C42", lys: "#66DDAC", kryds: "#074634" },
  snak: { dyb: "#4A0C25", mel: "#A03A11", lys: "#FFBE7C", kryds: "#7C2418" },
  bro: { dyb: "#200D50", mel: "#5730AE", lys: "#C6ACFF", kryds: "#391C80" },
};
const PI = Math.PI, K = 0.7654;
const paa = (x, y, r, u) => [x + Math.cos(u) * r, y + Math.sin(u) * r];
// a star of 8 points: two squares on each other
const stjerne = (p, x, y, R) => { for (let t = 0; t < 16; t++) { const q = paa(x, y, t % 2 ? R * K : R, t * PI / 8); t ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1]); } p.closePath(); };
// the cross that four stars leave between them
const kryds = (p, x, y, a) => {
  [[1, -1, 8], [1, 1, 12], [-1, 1, 16], [-1, -1, 4]].forEach(([sx, sy, fra], n) => {
    for (let t = n ? 1 : 0; t < 5; t++) { const i = fra - t, q = paa(x + sx * a / 2, y + sy * a / 2, i % 2 ? a / 2 * K : a / 2, i * PI / 8); n || t ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1]); }
  });
  p.closePath();
};
const blomst = (p, x, y, r, n) => { for (let i = 0; i < n; i++) { const u = i * 2 * PI / n, s = PI / n, a = paa(x, y, r * 0.2, u), b = paa(x, y, r, u), l = paa(x, y, r * 0.68, u - s * 0.72), h = paa(x, y, r * 0.68, u + s * 0.72); p.moveTo(a[0], a[1]); p.quadraticCurveTo(l[0], l[1], b[0], b[1]); p.quadraticCurveTo(h[0], h[1], a[0], a[1]); } };

function vaeg(c, W, H, f, a, x0, y0, ro) {
  const L = -16, T = -6, B = W + 32, D = H + 12;
  let g = c.createLinearGradient(W * 0.15, H, W * 0.85, 0); g.addColorStop(0, f.dyb); g.addColorStop(0.62, f.kryds); g.addColorStop(1, f.mel);
  c.fillStyle = g; c.fillRect(L, T, B, D);
  const fliser = [];
  for (let i = Math.floor((L - x0) / a); i * a + x0 < L + B + a; i++) for (let j = Math.floor((T - y0) / a); j * a + y0 < T + D + a; j++) { fliser.push([i * a + x0, j * a + y0, 1]); fliser.push([(i + 0.5) * a + x0, (j + 0.5) * a + y0, 0]); }
  const lys = (x, y) => Math.max(0, 1 - Math.hypot((x - W * 0.94) / (W * 1.05), (y + H * 0.1) / (H * 1.25)));
  const kant = new Path2D(), motiv = new Path2D(), prik = new Path2D();
  for (const [x, y, er] of fliser) {
    const p = new Path2D(), n = c.noise(x * 0.071 + 3.3, y * 0.067 + 8.1), l = lys(x, y) * (0.72 + 0.5 * (n + 0.4));
    if (er) { stjerne(p, x, y, a / 2); stjerne(kant, x, y, a / 2); } else kryds(p, x, y, a);
    c.globalAlpha = er ? 0.5 + 0.22 * n : 0.1 + 0.16 * Math.max(0, n); c.fillStyle = er ? f.mel : f.dyb; c.fill(p);
    // the glaze: a bright pillow toward the window, dark toward the far edge
    const v = c.createRadialGradient(x + a * 0.13, y - a * 0.17, a * 0.02, x, y, a * 0.6);
    v.addColorStop(0, f.lys); v.addColorStop(0.55, f.lys + "33"); v.addColorStop(1, f.lys + "00"); c.globalAlpha = Math.min(1, l * (er ? 0.52 : 0.3) + 0.05); c.fillStyle = v; c.fill(p);
    if (er) { stjerne(motiv, x, y, a * 0.335); blomst(prik, x, y, a * 0.19, 8); } else blomst(prik, x, y, a * 0.15, 4);
  }
  // glaze pools along the edges, then the joint and its lit lip
  c.lineJoin = "round"; c.globalAlpha = 0.2; c.strokeStyle = f.dyb; c.lineWidth = a * 0.085; c.stroke(kant);
  c.save(); c.translate(-0.55, 0.75); c.globalAlpha = 0.34; c.strokeStyle = f.lys; c.lineWidth = 0.7; c.stroke(kant); c.restore();
  c.globalAlpha = 0.9; c.strokeStyle = f.dyb; c.lineWidth = Math.max(0.9, a * 0.021); c.stroke(kant);
  c.globalAlpha = 0.3; c.strokeStyle = f.lys; c.lineWidth = 0.7; c.stroke(motiv);
  c.globalAlpha = 0.42; c.fillStyle = GULD; c.fill(prik);
  // the light of the window, falling across the wall
  c.globalAlpha = 1; g = c.createRadialGradient(W * 0.97, -H * 0.12, 0, W * 0.97, -H * 0.12, Math.hypot(W, H) * 0.8); g.addColorStop(0, f.lys + "50"); g.addColorStop(0.5, f.lys + "16"); g.addColorStop(1, f.lys + "00"); c.fillStyle = g; c.fillRect(L, T, B, D);
  // where the word stands, the wall is quiet
  for (const [x, y, rx, ry, styrke] of ro) {
    c.save(); c.translate(x, y); c.scale(rx, ry); g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    const s = [0, 0.35, 0.6, 0.8, 1], v = [1, 0.96, 0.74, 0.34, 0], hex = q => Math.round(q * styrke * 255).toString(16).padStart(2, "0");
    s.forEach((t, i) => g.addColorStop(t, f.kryds + hex(v[i]))); c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore();
  }
}

// ---- lettering
const MEL = 250;   // the space between two words, of 1000
const bred = l => l.reduce((s, o) => s + o.w, 0) + MEL * (l.length - 1);
const skriv = (c, l, hoejre, y, st, o = {}) => {   // one line, from its right end
  const k = st / 1000; let x = hoejre; const plads = l.map(t => { const q = x - t.w * k; x = q - MEL * k; return q; });
  if (o.felt) {   // a pale field behind the word of the day, whole over neighbors
    const p = new Path2D(), ud = 110, ind = 40; let r = null; const luk = () => { if (r) p.roundRect(r[0], y - 960 * k, r[1] - r[0], 1480 * k, 240 * k); r = null; };
    l.forEach((t, i) => {
      if (!t.maal) return luk();
      const venstre = t.maal[0] < 170, helt = t.w - t.maal[1] < 170, a = plads[i] + (t.maal[0] - (venstre ? ud : ind)) * k, b = plads[i] + (t.maal[1] + (helt ? ud : ind)) * k;
      if (r && r[2] && helt) r[0] = a; else { luk(); r = [a, b]; } r[2] = venstre;
    }); luk(); c.fillStyle = o.felt; c.fill(p);
  }
  l.forEach((t, i) => {
    c.save(); c.translate(plads[i], y); c.scale(k, k);
    c.fillStyle = o.ink ?? HVID; if (t.har[0]) c.fill(t.p[0]); if (t.har[2]) c.fill(t.p[2]);
    c.fillStyle = GULD; if (t.har[1]) c.fill(t.p[1]); if (t.har[3]) c.fill(t.p[3]); c.restore();
  });
};
// the ways to set a word in a room, best first: the lines that make it largest. A dash at a break falls away
const maader = (d, W, H, mest, flest = 2) => {
  const h = (d.h[1] - d.h[0]) / 1000, streg = d.a.split(" ").map(o => o === "–"), ud = [];
  const del = (fra, l) => { ud.push([...l, d.w.slice(fra)]); if (l.length < flest - 1) for (let i = fra + 1; i < d.w.length; i++) if (!streg[i - 1]) del(streg[i] ? i + 1 : i, [...l, d.w.slice(fra, i)]); };
  del(0, []);
  return ud.map(l => ({ l, st: Math.min(mest, W / Math.max(...l.map(bred)) * 1000, H / (h + 1.32 * (l.length - 1))) })).sort((p, q) => q.st * (1 - 0.06 * q.l.length) - p.st * (1 - 0.06 * p.l.length));
};
const heltOrd = (c, d, x, y, W, H, mest, midt = 0.5, flest = 2, valgt = maader(d, W, H, mest, flest)[0]) => {   // (x, y) is the top left of its room
  const { l, st } = valgt, k = st / 1000, hoej = (d.h[1] - d.h[0]) * k + 1.32 * st * (l.length - 1), top = y + (H - hoej) / 2; let n = 0;
  c.layer({ shadowColor: "rgba(0,0,20,0.42)", shadowBlur: st * 0.16, shadowOffsetY: st * 0.045 }, () => l.forEach((r, i) => {
    const b = bred(r) * k, hoejre = x + (W - b) * midt + b, grund = top - d.h[0] * k + 1.32 * st * i; skriv(c, r, hoejre, grund, st);
  }));
  const ord = d.a.split(" ");
  l.forEach((r, i) => { const b = bred(r) * k; n = d.w.indexOf(r[0]); c.lettering?.(ord.slice(n, n + r.length).join(" "), x + (W - b) * midt, top - d.h[0] * k + 1.32 * st * i - st * 0.62, b, st * 0.62); });
};
const saetFont = (c, st, v = 600) => { c.font = v + " " + st + "px system-ui"; };
const deles = (c, t, max) => { const ud = []; let l = ""; for (const o of t.split(" ")) { const n = l ? l + " " + o : o; if (l && c.measureText(n).width > max) { ud.push(l); l = o; } else l = n; } return [...ud, l]; };
const jaevnt = (c, t, max) => { const n = deles(c, t, max).length; if (n < 2) return deles(c, t, max); let a = max * 0.4, b = max; for (let i = 0; i < 8; i++) { const m = (a + b) / 2; deles(c, t, m).length > n ? a = m : b = m; } return deles(c, t, b); };
// Danish text: as large as it can be in at most `linjer` lines
const tekst = (c, t, max, linjer, stoerrelser, v = 600) => { for (const st of stoerrelser) { saetFont(c, st, v); const l = jaevnt(c, t, max); if (l.length <= linjer && l.every(q => c.measureText(q).width <= max) || st === stoerrelser.at(-1)) return { l: l.slice(0, linjer + 1), st, h: l.length * st * 1.22 }; } };
const skrivDansk = (c, b, x, y, just, max, ink = HVID, v = 600) => { saetFont(c, b.st, v); c.textAlign = just; c.fillStyle = ink; b.l.forEach((l, i) => c.fillText(l, x, y + b.st * (0.93 + 1.22 * i), max)); };
const maerke = (c, t, x, y, just, max, ink = "#FFFFFFE6", st = 13) => { saetFont(c, st); c.textAlign = just; c.fillStyle = ink; c.fillText(t, x, y, max); };
const OMRAADE = { ord: "Ordforråd", fiqh: "Fiqh-sprog", snak: "Hverdagssnak", bro: "Bindeord og vendinger" };
// no word yet: the star of the wall, alone and gilded
const tomt = (c, x, y, R) => { c.strokeStyle = GULD; c.lineJoin = "round"; for (const [r, w, al] of [[1, 1.6, 1], [0.7, 1, 0.8], [0.4, 0.8, 0.7]]) { const p = new Path2D(); stjerne(p, x, y, R * r); c.globalAlpha = al; c.lineWidth = w; c.stroke(p); } c.globalAlpha = 1; };
// the sentence. In 1 line that is too long, the part around the word, with dots where it is cut
const saetning = (c, d, linjer, W, st) => {
  const em = W / st * 1000, alle = d.s.map((o, i) => [o, i]), ord = d.x.split(" "), bredde = l => bred(l.map(q => q[0])), PRIK = 620; let l = [[]], foer = 0, efter = 0;
  if (linjer === 1) {
    let a = Math.max(d.s.findIndex(o => o.maal), 0), b = a; const n = d.s.length, vidde = (p, q) => bredde(alle.slice(p, q + 1)) + (p ? PRIK : 0) + (q < n - 1 ? PRIK : 0);
    for (let sidst = -1; sidst !== b - a;) { sidst = b - a; if (b < n - 1 && vidde(a, b + 1) <= em) b++; if (a > 0 && vidde(a - 1, b) <= em) a--; }
    l = [alle.slice(a, b + 1)]; foer = a > 0; efter = b < n - 1;
  } else {
    const del = m => { const ud = [[]]; for (const q of alle) { if (ud.at(-1).length && bredde([...ud.at(-1), q]) > m) ud.push([]); ud.at(-1).push(q); } return ud; };
    let a = em * 0.4, b = em; for (let i = 0; i < 9; i++) { const m = (a + b) / 2; del(m).length > del(em).length ? a = m : b = m; } l = del(b);
  }
  const k = st / 1000;
  return { st, n: l.length, h: l.length * st * 1.7, tegn: (x, y, midt = 0.5) => l.forEach((r, i) => {
    const b = bredde(r) * k, hel = b + (foer + efter) * PRIK * k, hoejre = x + (W - hel) * midt + hel - foer * PRIK * k, grund = y + st * (1.08 + 1.7 * i);
    skriv(c, r.map(q => q[0]), hoejre, grund, st, { felt: "#FFFFFF2B", ink: "#FFFFFFF5" }); c.lettering?.(r.map(q => ord[q[1]]).join(" "), hoejre - b, grund - st * 0.62, b, st * 0.62);
    c.fillStyle = "#FFFFFFCC"; for (const x0 of [foer && hoejre + 210 * k, efter && hoejre - b - PRIK * k + 60 * k]) if (x0) for (let j = 0; j < 3; j++) { c.beginPath(); c.arc(x0 + j * 150 * k, grund - 60 * k, 42 * k, 0, 7); c.fill(); }
  }) };
};
// a small star between two thin lines
const skille = (c, x, y, b) => { const p = new Path2D(); stjerne(p, x, y, 5); c.fillStyle = GULD; c.fill(p); for (const s of [-1, 1]) { const g = c.createLinearGradient(x + s * 12, 0, x + s * b, 0); g.addColorStop(0, GULD + "B0"); g.addColorStop(1, GULD + "00"); c.fillStyle = g; c.fillRect(Math.min(x + s * 12, x + s * b), y - 0.4, b - 12, 0.8); } };

function small(c, w, h, d) {
  const f = FARVE[d.o]; vaeg(c, w, h, f, 54, 81, 78, [[81, 88, 112, 94, 0.95]]);
  maerke(c, "Dagens ord", 81, 29, "center", 130);
  if (!d.w) { tomt(c, 81, 80, 34); return maerke(c, d.d, 81, 142, "center", 130, HVID, 20); }
  const b = tekst(c, d.d, 128, 2, [16, 15]), t = b.l.length > 2 ? tekst(c, d.d, 130, 4, [13]) : b, y = 148 - t.h; heltOrd(c, d, 15, 34, 132, y - 38, 60); skrivDansk(c, t, 81, y, "center", 131);
}

function medium(c, w, h, d) {
  const f = FARVE[d.o]; vaeg(c, w, h, f, 54, 171, 78, [[236, 74, 150, 84, 0.95], [70, 76, 120, 84, 0.8], [171, 138, 220, 46, 0.8]]);
  maerke(c, "Dagens ord", 18, 31, "left", 120);
  if (!d.w) { tomt(c, 171, 80, 40); return maerke(c, d.d, 171, 146, "center", 200, HVID, 20); }
  const hel = bred(d.s), W = w - 36, st = hel * 17 / 1000 <= W ? Math.min(23, W / hel * 1000) : 20, s = saetning(c, d, 1, W, st);
  // the word and its meaning share the width: take the way that serves both
  const [v] = maader(d, 178, 84, 62).map(v => { const B = Math.min(w - 52 - Math.max(...v.l.map(bred)) * v.st / 1000, 170), b = tekst(c, d.d, B, 3, [18, 17, 15, 14, 13]); return { ...v, b, B, god: v.st * (1 - 0.06 * v.l.length) * b.st ** 0.7 / (b.l.length > 2 ? 1.2 : 1) }; }).sort((p, q) => q.god - p.god);
  heltOrd(c, d, w - 18 - 178, 18, 178, 84, 62, 1, 2, v); skrivDansk(c, v.b, 18, 40, "left", v.B + 2); s.tegn(18, 111, 1);
}

// a shamsa, the sun of 8 points that opens a manuscript: a quiet field inside gilded lines
const medaljon = (c, x, y, R, f) => {
  const p = new Path2D(), ind = new Path2D(), sol = new Path2D(), fin = new Path2D(); stjerne(p, x, y, R); stjerne(ind, x, y, R * 0.93); stjerne(fin, x, y, R * 0.885);
  for (let i = 0; i < 8; i++) { const u = i * PI / 4, a = paa(x, y, R * 1.02, u), b = paa(x, y, R * 1.13, u), n = PI / 90; const l = paa(x, y, R * 1.065, u - n), h = paa(x, y, R * 1.065, u + n); sol.moveTo(a[0], a[1]); sol.quadraticCurveTo(l[0], l[1], b[0], b[1]); sol.quadraticCurveTo(h[0], h[1], a[0], a[1]); }
  c.layer({ shadowColor: "rgba(0,0,20,0.5)", shadowBlur: 16, shadowOffsetY: 5 }, () => { c.fillStyle = f.kryds; c.fill(p); });
  let g = c.createRadialGradient(x + R * 0.2, y - R * 0.35, 0, x, y, R); g.addColorStop(0, f.mel); g.addColorStop(1, f.dyb); c.fillStyle = g; c.fill(p);
  g = c.createLinearGradient(x - R, y + R, x + R, y - R); g.addColorStop(0, "#C98F3A"); g.addColorStop(0.5, GULD); g.addColorStop(0.72, "#FFF2D2"); g.addColorStop(1, GULD);
  c.lineJoin = "round"; c.strokeStyle = g; c.lineWidth = 2; c.stroke(ind); c.lineWidth = 0.7; c.stroke(fin); c.fillStyle = g; c.fill(sol);
};
// word, meaning, sentence and source, spread over the height
function stabel(c, w, d, top, bund, mest, st0, mindst, dansk, sol) {
  const f = FARVE[d.o], b = tekst(c, d.d, w - 48, 2, dansk); let s, o, rest;
  const proev = (st, m) => { s = saetning(c, d, 9, w - 44, st); o = tekst(c, d.y, w - 48, 9, [m], 500); rest = bund - top - b.h - s.h - o.h - 40; return rest >= mindst; };
  [15, 13].some(m => { for (let st = st0; st >= 19; st--) if (proev(st, m)) return true; });
  const W = Math.min(rest, mest), luft = (rest - W) / 3; let y = top + luft;
  if (sol) { const S = W * 0.626 - 14; medaljon(c, w / 2, y + W / 2, W / 2, f); heltOrd(c, d, (w - S) / 2, y + (W - S) / 2, S, S, 84, 0.5, 3); y += 8; } else heltOrd(c, d, 24, y, w - 48, W, 96);
  y += W + 6; skrivDansk(c, b, w / 2, y, "center", w - 44); y += b.h + luft + 13; skille(c, w / 2, y, 92); y += 9 + luft * 0.6;
  s.tegn(22, y); y += s.h + 5; skrivDansk(c, o, w / 2, y, "center", w - 44, "#FFFFFFE6", 500);
}

function large(c, w, h, d) {
  const f = FARVE[d.o]; vaeg(c, w, h, f, 57, 171, 100, [[286, 26, 120, 42, 0.72], [171, 112, 204, 112, 0.94], [171, 268, 256, 130, 0.97]]);
  maerke(c, "Dagens ord", 20, 33, "left", 120); maerke(c, OMRAADE[d.o], w - 20, 33, "right", 180, HVID);
  if (!d.w) { tomt(c, 171, 170, 84); return maerke(c, d.d, 171, 300, "center", 200, HVID, 34); }
  stabel(c, w, d, 42, h - 38, 118, 28, 84, [21, 20, 17]); maerke(c, d.r, 171, h - 19, "center", 300, "#FFFFFFC4");
}

function tall(c, w, h, d) {
  const f = FARVE[d.o]; vaeg(c, w, h, f, 57, 171, 172, [[286, 26, 120, 42, 0.72], [171, 410, 270, 176, 0.97]]);
  maerke(c, "Dagens ord", 20, 33, "left", 120); maerke(c, OMRAADE[d.o], w - 20, 33, "right", 180, HVID);
  if (!d.w) { tomt(c, 171, 240, 100); return maerke(c, d.d, 171, 420, "center", 200, HVID, 34); }
  stabel(c, w, d, 50, h - 42, 262, 31, 214, [24, 22, 20], true); maerke(c, d.r, 171, h - 22, "center", 300, "#FFFFFFC4");
}

function places(frame) { const [w, h] = { small: [162, 162], medium: [342, 162], large: [342, 358], tall: [342, 554] }[frame]; return [{ name: "ord", index: 0, x: 12, y: 12, w: w - 24, h: h - 24 }]; }
