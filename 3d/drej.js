/* Drejeskiven: et lille WebGL2-program uden biblioteker. Lyset er bagt i forvejen, spejlinger og kamera er levende. */
export const STOEJ = `float h1(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float st(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }
`;
export const TONE = `vec3 neutral(vec3 c){ float x = min(c.r, min(c.g, c.b)), o = x < .08 ? x - 6.25 * x * x : .04; c -= o; float p = max(c.r, max(c.g, c.b)); if (p < .76) return c; float n = 1. - .0576 / (p + .24 - .76); c *= n / p; float g = 1. - 1. / (.15 * (p - n) + 1.); return mix(c, vec3(n), g); }
vec3 srgb(vec3 c){ c = clamp(c, 0., 1.); return mix(c * 12.92, 1.055 * pow(c, vec3(1. / 2.4)) - .055, step(.0031308, c)); }
`;
const VS = `#version 300 es
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec2 aU; layout(location=3) in vec2 aL;
layout(location=4) in float aId; flat out int vId;
uniform mat4 uVP; uniform vec3 uB0, uB1; uniform vec2 uSp; out vec3 vP, vN; out vec2 vU, vL;
void main(){ vec3 p = mix(uB0, uB1, aP); vId = int(aId); vP = p; vN = aN; vU = aU; vL = aL; if (uSp.x < 0.) p.z = 2. * uSp.y - p.z; gl_Position = uVP * vec4(p, 1.); }`;
const FS = `#version 300 es
precision highp float; precision highp sampler2D;
in vec3 vP, vN; in vec2 vU, vL; out vec4 ud;
flat in int vId; uniform float uLys[8];
uniform sampler2D tT, tL, tE, tR, tNavn; uniform vec3 uC, uO, uRum; uniform vec4 uDis; uniform float uDS; uniform vec4 uM, uX; uniform vec2 uSp, uRes; uniform float uLM, uEM, uLag, uVis; uniform int uHar;
// uM: ruhed, metal, lys, lak.  uX: detalje, glans, spejlstyrke, -
${STOEJ}vec3 om(vec3 r, float ro){ float a = atan(r.x, r.y) / 6.2831853 + .5, e = asin(clamp(r.z, -1., 1.)) / 3.14159265 + .5;
  float l = ro < .18 ? ro / .18 : ro < .34 ? 1. + (ro - .18) / .16 : ro < .52 ? 2. + (ro - .34) / .18 : 3. + min((ro - .52) / .26, 1.);
  float i = floor(min(l, 3.999)); e = clamp(e, .006, .994); vec3 x = textureLod(tE, vec2(a, (i + e) / 5.), 0.).rgb, y = textureLod(tE, vec2(a, (min(i + 1., 4.) + e) / 5.), 0.).rgb; x = mix(x, y, l - i); return x * x * uEM; }
// spejling med bordets rigtige udstraekning: straaler, der rammer uden for bordet, ser det moerke rum
vec3 rum(vec3 r, float ro){ float ude = 0.; if (r.z < -.002) { vec3 h = vP - r * (vP.z / r.z); float q = length(h.xy), b = 1.5 + ro * 30.; ude = smoothstep(33. - b, 33. + b, q); r = normalize(mix(h - vec3(0, 0, 7), r, ude)); } return mix(om(r, ro), uRum * (1. + uM.y * 6.), ude); }
${TONE}void main(){
  if (uSp.x < 0. && vP.z < uSp.y) discard;
  vec3 N = normalize(vN), V = normalize(uO - vP); if (!gl_FrontFacing && uSp.x > 0.) N = -N;
  vec3 alb = uC; if (uHar > 0) alb = texture(tT, vec2(vU.x, 1. - vU.y), -.55).rgb;
  float ro = uM.x, me = uM.y, d = uX.x; vec3 L = vec3(0);
  float lys = vId < 0 ? 0. : uLys[vId], tryk = 0.;
  if (uLag < 1.5) { L = texture(tL, vec2(vL.x, 1. - vL.y)).rgb; L = L * L * uLM; if (uLag > .5) L *= mix(.5, 1., smoothstep(.05, .85, N.z)); }
  else if (uLag < 2.5) { float z = vL.y; vec2 e = normalize(vP.xy) * 32.35 / 66. + .5; L = texture(tL, vec2(e.x, 1. - e.y)).rgb; L = L * L * uLM * mix(.52, 1., smoothstep(0., 1., N.z)) * mix(.62, 1., smoothstep(0., .9, z));   // kanten arver lyset fra bordet
    // Navnene er trykt på kanten. Hold lidt afstand til næste række i teksturen.
    float s = vU.x * 8.888889 + .5, r = mod(floor(s), 8.);
    float fx = (fract(s) - .5) * 25.92 / 34. + .5, fy = (z * 3. - .36) / 2.125;
    lys = uLys[int(r)];
    vec2 uv = vec2(fx, (r + 1. - clamp(fy, .035, .965)) / 8.);
    vec2 retning = vec2(s * 25.92 / 34., -fy / 8.) * .66;
    float navn = textureGrad(tNavn, uv, dFdx(retning), dFdy(retning)).r;
    tryk = navn * smoothstep(0., .05, min(fy, 1. - fy)) * (.72 + .28 * lys) * uVis;
    float prik = length(vec2((fract(s + .5) - .5) * 25.92, (z - .48) * 3.));
    tryk = max(tryk, .75 * (1. - smoothstep(.1, .2, prik)));
    alb *= .78 + .22 * z;
  }
  if (d > .5 && d < 1.5) { vec3 a = abs(N); vec2 q = a.z > .6 ? vP.xy : a.x > a.y ? vP.yz : vP.xz; float f = length(fwidth(q)) * 9.; float w = st(q * 34.) * .6 + st(q * 71.) * .4; alb *= 1. + (w - .5) * .16 * clamp(1.4 - f, 0., 1.); }
  if (d > 1.5 && d < 2.5) { vec2 t = normalize(vec2(-N.y, N.x) + 1e-5); float w = abs(N.z) > .6 ? st(vec2(vP.z * 3. + vP.x * .7, (vP.x + vP.y) * 26.)) : st(vec2(dot(vP.xy, t) * .8, vP.z * 30.)); ro = clamp(ro + (w - .5) * .07, .08, 1.); N = normalize(N + vec3(0, 0, (w - .5) * .013)); }   // boerstet staal
  float nv = clamp(dot(N, V), 0., 1.), fr = pow(1. - nv, 5.); vec3 R = reflect(-V, N), F0 = mix(vec3(.04 * uX.y), alb, me), F = F0 + (max(vec3(1. - ro), F0) - F0) * fr;
  float lum = dot(L, vec3(.3, .6, .1)), oc = uM.z > 0. ? 1. : clamp(lum * 1.35 + .06 + me * .22, 0., 1.);
  vec3 sp = rum(R, ro) * F * oc; sp = mix(sp, vec3(dot(sp, vec3(.3, .59, .11))), me * step(1.5, d) * .6); vec3 c = alb * (1. - me) * L;
  if (uM.w > 0.) { float fc = (.04 + .96 * fr) * uM.w; c *= 1. - fc; sp = sp * (1. - fc) + rum(R, .1) * fc * (uM.z > 0. ? .75 : oc); }
  if (uM.z > 0.) c += alb * uM.z * 1.12;
  if (uX.z > 0. && uSp.x > 0.) {                       // blank bordplade: tingene spejler sig bloedt
    vec2 q = gl_FragCoord.xy / uRes; vec4 g = textureLod(tR, q, 3.); float hh = g.a > .01 ? 1. - g.a : 0.; float lo = 1.2 + hh * 3.6; vec4 r = vec4(0); for (int i = 0; i < 5; i++) { float k = float(i) - 2.; r += textureLod(tR, q + vec2(k * .0016, -abs(k) * .003) * (1. + hh * 5.), lo) * (i == 2 ? .32 : .17); }
    float f = (.045 + .95 * fr) * uX.z; sp *= 1. - r.a * .8; c += r.rgb * f; }
  c += sp; if (uSp.x < 0.) { float z = max(vP.z - uSp.y, 0.); ud = vec4(neutral(c), exp(-z * .17)); ud.rgb *= ud.a; return; }
  // Graveret skala i pladen og en lys ring om den valgte sokkel.
  if (uLag == 1. && vId < 0 && d > 2.5) {
    float radius = length(vP.xy), trin = atan(vP.x, -vP.y) * (192. / 6.2831853);
    float stor = mod(floor(trin + .5), 4.) == 0. ? 1. : 0.;
    float aa = clamp(fwidth(trin) * .5, .035, .5);
    float streg = 1. - smoothstep(.055 - aa, .055 + aa, abs(fract(trin + .5) - .5));
    tryk = streg * smoothstep(31.8 - stor * .45, 31.95 - stor * .45, radius)
           * (1. - smoothstep(32.29, 32.42, radius)) * (.46 + .4 * stor);
  } else if (uLag == 1. && vId >= 0) {
    float a = float(vId) * .78539816;
    float r = length(vP.xy - 21.6 * vec2(sin(a), -cos(a)));
    float aa = clamp(fwidth(r) * .5, .03, .4);
    tryk = (1. - smoothstep(.085 - aa, .085 + aa, abs(r - 7.46))) * lys * .92;
  }
  c *= 1. + .18 * lys;
  c = srgb(neutral(c));
  float ds = smoothstep(uDis.w, uDis.w + 58., length(uO - vP));
  c = mix(c, uDis.rgb, ds * .34 * uDS * (1. - lys));
  c = mix(c, vec3(1., .948, .85), tryk);
  c += (h1(gl_FragCoord.xy + .5) - .5) / 255.; ud = vec4(c, 1.); }`;
export const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; };
export const persp = (fy, a, n, f) => { const t = 1 / Math.tan(fy / 2); return new Float32Array([t / a, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]); };
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], nrm = a => { const l = Math.hypot(...a) || 1; return a.map(x => x / l); }, kryds = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], prik = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const kig = (o, m) => { const f = nrm(sub(o, m)), r = nrm(kryds([0, 0, 1], f)), u = kryds(f, r); return new Float32Array([r[0], u[0], f[0], 0, r[1], u[1], f[1], 0, r[2], u[2], f[2], 0, -prik(r, o), -prik(u, o), -prik(f, o), 1]); };
export const vaerksted = (gl, sti) => {
  const hent = f => fetch(sti + f).then(r => { if (!r.ok) throw Error(f + ' ' + r.status); return r; });
  const an = gl.getExtension('EXT_texture_filter_anisotropic'), anm = an ? Math.min(12, gl.getParameter(an.MAX_TEXTURE_MAX_ANISOTROPY_EXT)) : 0;
  const billede = async f => { const b = await (await hent(f)).blob(); try { return await createImageBitmap(b, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }); } catch { const i = new Image(); i.src = URL.createObjectURL(b); await i.decode(); return i; } };
  const tekstur = (im, { srgb = 1, mip = 1, rep = 0 } = {}) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.texImage2D(gl.TEXTURE_2D, 0, srgb ? gl.SRGB8_ALPHA8 : gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, rep ? gl.REPEAT : gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); if (mip) { gl.generateMipmap(gl.TEXTURE_2D); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, anm); } return t; };
  const program = (vs, fs) => { const s = (t, k) => { const x = gl.createShader(t); gl.shaderSource(x, k); gl.compileShader(x); return x; }, p = gl.createProgram(), a = s(gl.VERTEX_SHADER, vs), b = s(gl.FRAGMENT_SHADER, fs); gl.attachShader(p, a); gl.attachShader(p, b); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error('shader: ' + (gl.getShaderInfoLog(a) || '') + (gl.getShaderInfoLog(b) || '') + gl.getProgramInfoLog(p));
    const U = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const u = gl.getActiveUniform(p, i); U[u.name.replace('[0]', '')] = gl.getUniformLocation(p, u.name); } return { p, U }; };
  return { hent, billede, tekstur, program };
};
export async function motor(canvas, sti, valg = {}) {
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!valg.gem }); if (!gl) throw Error('webgl2');
  const { hent, billede, tekstur, program } = vaerksted(gl, sti);
  const H = await (await hent('scene.json')).json();
  const { p: prog, U } = program(VS, FS);
  const T = {}, navne = [...new Set(H.mat.map(m => m.t).filter(Boolean))];
  const net = hent('net.bin').then(async r => new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()));
  const [nb, lt, lg, ev, nv, ...ks] = await Promise.all([net, billede('lt.webp'), billede('lg.webp'), billede('env.webp'), billede(valg.navne || 'navne.webp'), ...navne.map(billede)]);
  const { id, ram } = valg.projekter(H, nb);
  // Brug den ledige byte efter normalen til projektnummeret.
  for (let i = 0; i < H.nv; i++) nb[i * 20 + 11] = id[i];
  T.lt = tekstur(lt, { srgb: 0 }); T.lg = tekstur(lg, { srgb: 0 }); T.env = tekstur(ev, { srgb: 0, mip: 0, rep: 1 }); T.navn = tekstur(nv, { srgb: 0 }); navne.forEach((n, i) => T[n] = tekstur(ks[i]));
  const hvid = tekstur(new ImageData(new Uint8ClampedArray([255, 255, 255, 255]), 1, 1), { mip: 0 });
  const vao = gl.createVertexArray(); gl.bindVertexArray(vao); const vb = gl.createBuffer(), ib = gl.createBuffer(), nbyt = H.nv * 20; gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, nb.subarray(0, nbyt), gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, nb.subarray(nbyt), gl.STATIC_DRAW);
  [[0, 3, gl.UNSIGNED_SHORT, 0], [1, 3, gl.BYTE, 8], [2, 2, gl.UNSIGNED_SHORT, 12], [3, 2, gl.UNSIGNED_SHORT, 16]].forEach(([l, n, t, o]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, t, true, 20, o); });
  gl.enableVertexAttribArray(4); gl.vertexAttribPointer(4, 1, gl.BYTE, false, 20, 11);
  const it = H.i16 ? gl.UNSIGNED_SHORT : gl.UNSIGNED_INT, ib_ = H.i16 ? 2 : 4;
  // spejlbillede
  let fb, rt, rd, rw = 0, rh = 0; const maal = (w, h) => { if (w === rw && h === rh) return; rw = w; rh = h; if (rt) { gl.deleteTexture(rt); gl.deleteRenderbuffer(rd); gl.deleteFramebuffer(fb); } rt = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, rt); gl.texStorage2D(gl.TEXTURE_2D, Math.floor(Math.log2(Math.max(w, h))) + 1, gl.RGBA8, w, h); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); rd = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, rd); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, w, h); fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, rt, 0); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rd); };
  gl.useProgram(prog); [['tT', 0], ['tL', 1], ['tE', 2], ['tR', 3], ['tNavn', 4]].forEach(([n, i]) => U[n] && gl.uniform1i(U[n], i)); gl.uniform3fv(U.uB0, H.b0); gl.uniform3fv(U.uB1, H.b1); gl.uniform1f(U.uLM, H.lm); gl.uniform1f(U.uEM, H.env[3]); gl.uniform1f(U.uVis, 1); gl.uniform3f(U.uRum, .05, .052, .06); gl.uniform4f(U.uDis, .063, .067, .078, 200);
  const bind = (i, t) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); };
  const pas = (vp, oje, sp) => {
    gl.bindVertexArray(vao); gl.uniformMatrix4fv(U.uVP, false, vp); gl.uniform3fv(U.uO, sp < 0 ? [oje[0], oje[1], 2 * .4 - oje[2]] : oje); gl.uniform2f(U.uSp, sp, .4); bind(2, T.env); bind(4, T.navn);
    for (const [m, lag, s, n] of H.tegn) { if (sp < 0 && (lag === 1 || lag === 2)) continue; const M = H.mat[m]; bind(0, M.t ? (T['film'] && M.n === 'film' ? T.film : T[M.t]) : hvid); bind(1, lag === 1 || lag === 2 ? T.lg : T.lt); gl.uniform1i(U.uHar, M.t ? 1 : 0); gl.uniform3fv(U.uC, M.c || [1, 1, 1]); gl.uniform4f(U.uM, M.r, M.m, M.e, M.k); gl.uniform4f(U.uX, M.d, M.s, lag === 1 ? (M.n === 'skive' ? 1.5 : .9) : 0, 0); gl.uniform1f(U.uLag, lag); gl.drawElements(gl.TRIANGLES, n, it, s * ib_); }
  };
  let sidste; const tegn = c => { const w = canvas.width, h = canvas.height, el = c.el; if (c.bag) { gl.uniform4f(U.uDis, ...c.bag, c.d - 14); gl.uniform1f(U.uDS, c.dis === undefined ? 1 : c.dis); } const az = c.az, t = [c.mx || 0, c.my || 0, c.z], oje = [t[0] + c.d * Math.cos(az) * Math.cos(el), t[1] + c.d * Math.sin(az) * Math.cos(el), t[2] + c.d * Math.sin(el)];
    gl.uniform1fv(U.uLys, c.lys);
    const P = persp(c.fov, w / h, 4, 260); if (c.sx) P[8] = c.sx; if (c.sy) P[9] = c.sy; const VP = mul(P, kig(oje, t)); sidste = VP;
    gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.clearColor(0, 0, 0, 0); const q = Math.min(1, 720 / Math.max(w, h)); maal(Math.max(2, Math.round(w * q)), Math.max(2, Math.round(h * q))); bind(3, hvid);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, rw, rh); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); pas(VP, oje, -1); bind(3, rt); gl.generateMipmap(gl.TEXTURE_2D);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, w, h); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.uniform2f(U.uRes, w, h); pas(VP, oje, 1); };
  const paa = p => { const v = sidste, w = v[3] * p[0] + v[7] * p[1] + v[11] * p[2] + v[15]; return [(v[0] * p[0] + v[4] * p[1] + v[8] * p[2] + v[12]) / w * .5 + .5, .5 - (v[1] * p[0] + v[5] * p[1] + v[9] * p[2] + v[13]) / w * .5, w]; };
  return { gl, tegn, paa, H, ram: (x, y) => ram(sidste, x, y), film: v => { if (!T.film) { T.film = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, T.film); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); } gl.bindTexture(gl.TEXTURE_2D, T.film); gl.texImage2D(gl.TEXTURE_2D, 0, gl.SRGB8_ALPHA8, gl.RGBA, gl.UNSIGNED_BYTE, v); } };
}
