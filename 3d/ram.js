/* Samme geometri som i drej.js. Også kanten og den tomme bordplade kan
   ligge foran et projekt, så alle trekanter deltager i dybdetesten. */
export function projekter(H, nb) {
  const n = H.nv, id = new Int8Array(n).fill(-1), felt = new Int8Array(H.ni / 3);
  const data = new Uint16Array(nb.buffer, nb.byteOffset, n * 10);
  const Indeks = H.i16 ? Uint16Array : Uint32Array;
  const net = new Indeks(nb.buffer, nb.byteOffset + n * 20, H.ni);
  const x = new Float32Array(n), y = new Float32Array(n), z = new Float32Array(n);
  const skala = H.b1.map((b, i) => (b - H.b0[i]) / 65535);
  for (let i = 0; i < n; i++) {
    x[i] = H.b0[0] + data[i * 10] * skala[0];
    y[i] = H.b0[1] + data[i * 10 + 1] * skala[1];
    z[i] = H.b0[2] + data[i * 10 + 2] * skala[2];
  }

  // Skærmen og kortspillet rager lidt ind over deres nabofelter.
  for (const [m, , start, antal] of H.tegn) {
    const navn = H.mat[m].n, kort = ['aeske-rod', 'kc15', 'kortbag', 'kortkant'].includes(navn);
    for (let j = start; j < start + antal; j += 3) {
      const a = net[j], b = net[j + 1], c = net[j + 2];
      const v = Math.atan2(x[a] + x[b] + x[c], -(y[a] + y[b] + y[c]));
      let k = (8 + Math.round(v * 4 / Math.PI)) % 8;
      if (navn === 'skive') k = -1;
      else if (kort) k = 5;
      else if (navn === 'alu' || navn === 'skaerm' || (navn === 'sortglas' && k !== 3)) k = 0;
      felt[j / 3] = k;
      // Kantens felter deler hjørner. Her har kun trekanten ét entydigt nummer.
      if (navn !== 'kant') id[a] = id[b] = id[c] = k;
    }
  }

  const X = new Float32Array(n), Y = new Float32Array(n), Z = new Float32Array(n);
  const sidst = new Float32Array(16);
  function projicer(v) {
    if (sidst.every((tal, i) => tal === v[i])) return;
    sidst.set(v);
    for (let i = 0; i < n; i++) {
      const a = x[i], b = y[i], c = z[i];
      const w = 1 / (v[3] * a + v[7] * b + v[11] * c + v[15]);
      X[i] = .5 + .5 * w * (v[0] * a + v[4] * b + v[8] * c + v[12]);
      Y[i] = .5 - .5 * w * (v[1] * a + v[5] * b + v[9] * c + v[13]);
      Z[i] = w * (v[2] * a + v[6] * b + v[10] * c + v[14]);
    }
  }

  function ram(vp, px, py) {
    if (!vp || px < 0 || px > 1 || py < 0 || py > 1) return -1;
    projicer(vp);
    let dybde = 1, fund = -1;
    for (let j = 0; j < net.length; j += 3) {
      const a = net[j], b = net[j + 1], c = net[j + 2];
      if (px < Math.min(X[a], X[b], X[c]) || px > Math.max(X[a], X[b], X[c]) ||
          py < Math.min(Y[a], Y[b], Y[c]) || py > Math.max(Y[a], Y[b], Y[c])) continue;
      const bx = X[b] - X[a], by = Y[b] - Y[a], cx = X[c] - X[a], cy = Y[c] - Y[a];
      const dx = px - X[a], dy = py - Y[a], det = bx * cy - by * cx;
      if (!det) continue;
      const u = (dx * cy - dy * cx) / det, v = (bx * dy - by * dx) / det;
      if (u < 0 || v < 0 || u + v > 1) continue;
      const d = Z[a] + u * (Z[b] - Z[a]) + v * (Z[c] - Z[a]);
      if (d >= -1 && d < dybde) { dybde = d; fund = felt[j / 3]; }
    }
    return fund;
  }
  return { id, ram };
}
