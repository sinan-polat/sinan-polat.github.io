/* Hvordan scenerne bevæger sig: t går fra 0 til 1. Hver funktion giver kamera og dele til rum.js */
const G = Math.PI / 180, blid = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x), ez = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * x * (x * (6 * x - 15) + 10), T85 = 18 / 85;
// lodret aabning for et billede i formatet as, naar motivet er komponeret til as0
export const aaben = (as, as0, l = 85) => { const t = 18 / l; return as > as0 ? t / as : t / as0; };
const enhed = () => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
export const poser = {
  dk: (t, { mob, as, H, valgt = -1, loeft = 0 }) => { const e = blid(t), z = new Float32Array(104); H.kom.forEach(([h, cx], i) => { let p = (t - .10 - .26 * (cx + 8.5) / 17) / .62; p = p <= 0 ? 0 : p >= 1 ? 1 : 1 - (1 - p) ** 3; z[i] = Math.max(-(h + .004) * (1 - p), .012 - h) + (i === valgt ? loeft : 0); });
    return { m: mob ? [-.1 * e, 1.5 - .3 * e, e] : [.4 * e, .2 + e, .9 * e], az: (-90 + 16 * e) * G, el: (66 - 28 * e) * G, d: mob ? 47 + e : 73 - 13 * e, t: aaben(as, mob ? 1 : 1.6), z98: z, trin: t, valgt }; },
  persp: (t, { mob, as }) => { const e = t * t * (3 - 2 * t); return { m: [.75 + .35 * e, mob ? 1.3 - .7 * e : .25 + .35 * e, .95 * e], az: (-90 + 42 * e) * G, el: (88 - 54 * e) * G, d: (mob ? 43 : 51) - (mob ? 3 : 5) * e, t: aaben(as, mob ? 1 : 1.6) }; },
  folder: (t, { mob, as }) => { const p = ez(t / .52), q = ez((t - .44) / .56), al = 180 - 171 * p, be = 180 - 168 * q, W = 21, up = Math.sin(Math.PI * p), uq = Math.sin(Math.PI * q);
    // moderens drejning (7 grader om z), haengslets plads og drejning om y
    const led = (x, z, v) => { const c = Math.cos(7 * G), s = Math.sin(7 * G), a = Math.cos(v * G), b = Math.sin(v * G); return [c * a, s * a, -b, 0, -s, c, 0, 0, c * b, s * b, a, 0, c * x, s * x, z, 1]; };
    const M = new Float32Array(64); M.set(enhed(), 0); M.set(led(-W / 2, .05 + .10 * (1 - p) + .02, al), 16); M.set(led(W / 2, .05 + .05 * (1 - q) + .01, -be), 32); const k = enhed(); k[12] = 13.2 + 9.5 * q; k[13] = -9.4 - 1.6 * q; k[14] = .8; M.set(k, 48);
    let d = (mob ? 63 : 80) + (mob ? 97 : 86) * (.55 * p + .45 * q); d *= 1 + .22 * up + .05 * uq;
    return { m: [-5.2 * p * (1 - q) + .9 * q - 1.6 * up, -.6 + 3.6 * up + 1.8 * uq, 1.2 + 3.4 * up + 1.6 * uq], az: -83 * G, el: (47 - 5 * ez(t)) * G, d, t: aaben(as, mob ? 1 : 1.6), led: M, kr: [.10 * up, .10 * uq, 21, 20.7], trin: t }; },
};
export const { dk, persp: persp_, folder } = poser;
