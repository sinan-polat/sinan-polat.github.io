/* Scenerne på projektsiderne i levende 3D. Bordet har sidens egen farve, så tingene ligger direkte på siden. Lyset er bagt i forvejen; bevæger tingene sig, regnes solens skygger live. */
import { mul, persp, kig, vaerksted, STOEJ, TONE } from './drej.js';
const VS = (d, sk) => `#version 300 es
precision highp float; precision highp int;
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec2 aU; layout(location=3) in vec2 aL; layout(location=4) in float aS;
uniform mat4 uVP; uniform vec3 uB0, uB1; uniform float uSp; ${d === 1 ? 'uniform vec4 uZ[26];' : d === 2 ? 'uniform mat4 uLed[4]; uniform vec4 uKr;' : ''} out vec3 vP, vN; out vec2 vU, vL; flat out float vS;
void main(){ vec3 p = mix(uB0, uB1, aP), n = aN;
${d === 1 ? 'int i = int(aS + .5); p.z += uZ[i / 4][i % 4];' : ''}${d === 2 ? 'int i = int(aS + .5); if (i == 1 || i == 2) { float w = i == 1 ? uKr.z : uKr.w, k = i == 1 ? uKr.x : uKr.y, u = abs(p.x) / w, g = k * (1. - 2. * u) * sign(p.x); p.z += k * w * u * (1. - u); n = normalize(n + vec3(-g * n.z, 0, 0)); } p = (uLed[i] * vec4(p, 1.)).xyz; n = mat3(uLed[i]) * n;' : ''}
  vP = p; vN = n; vU = aU; vL = aL; vS = aS; if (uSp < 0.) p.z = -p.z; gl_Position = uVP * vec4(p, 1.); }`;
const LYS = d => `uniform highp ${d ? 'sampler2DArray' : 'sampler2D'} tL, tG; uniform float uLM, uEM; uniform vec4 uFl; uniform vec3 uBag, uL0; ${d ? 'uniform highp sampler2DShadow tS; uniform highp sampler2D tSd; uniform mat4 uSM; uniform vec3 uSol, uSf; uniform vec2 uTr; uniform vec4 uSk;' : ''}
${d ? `vec3 kort(highp sampler2DArray t, vec2 l){ l.y = 1. - l.y; vec3 a = texture(t, vec3(l, uTr.x)).rgb, b = texture(t, vec3(l, min(uTr.x + 1., uSk.y))).rgb; return mix(a * a, b * b, uTr.y) * uLM; }
const vec2 SK[16] = vec2[16](vec2(.125,.0), vec2(-.16,.147), vec2(.024,-.279), vec2(.2,.264), vec2(-.369,-.065), vec2(.349,-.222), vec2(-.093,.44), vec2(-.255,-.417), vec2(.507,.147), vec2(-.5,.23), vec2(.19,-.545), vec2(.268,.553), vec2(-.62,-.227), vec2(.665,-.27), vec2(-.335,.68), vec2(-.21,-.78));
float sol(vec3 P, vec3 N){ float nl = dot(N, uSol); if (nl <= 0.) return 0.; vec4 q = uSM * vec4(P + N * .03 + uSol * .015, 1.); vec3 s = q.xyz * .5 + .5; if (s.x < .002 || s.y < .002 || s.x > .998 || s.y > .998) return nl;
  float zb = 0., nb = 0.; for (int i = 0; i < 10; i++) { float z = texture(tSd, s.xy + SK[i] * uSk.z).r; if (z < s.z - .0004) { zb += z; nb += 1.; } } if (nb < .5) return nl;
  float f = clamp((s.z - zb / nb) * uSk.x, uSk.w, uSk.z * 1.3), r = 0.; for (int i = 0; i < 16; i++) r += texture(tS, vec3(s.xy + SK[i] * f, s.z)); return nl * r / 16.; }` : `vec3 kort(sampler2D t, vec2 l){ vec3 a = texture(t, vec2(l.x, 1. - l.y)).rgb; return a * a * uLM; }`}
// hvor meget af lyset der naar bordet i et punkt, 1 = helt frit
vec3 bund(vec2 p){ vec2 q = (p - uFl.xy) / (uFl.zw - uFl.xy), e = min(q, 1. - q) * (uFl.zw - uFl.xy); float k = smoothstep(0., 5., min(e.x, e.y)); vec3 L = k > 0. ? kort(tG, q) : uL0; ${d ? 'L += uSf * sol(vec3(p, 0.), vec3(0, 0, 1));' : ''} return mix(vec3(1), min(L / uL0 * 1.04, 1.), ${d ? '1.' : 'k'}); }`;
const FS = d => `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
in vec3 vP, vN; in vec2 vU, vL; flat in float vS; out vec4 ud; uniform sampler2D tT, tE; uniform vec3 uC, uO; uniform vec4 uM, uX; uniform float uSp, uLag, uHar, uValgt, uGulv;
${STOEJ}${TONE}${LYS(d)}
vec3 om(vec3 r, float ro){ float a = atan(r.x, r.y) / 6.2831853 + .5, e = asin(clamp(r.z, -1., 1.)) / 3.14159265 + .5; float l = ro < .18 ? ro / .18 : ro < .34 ? 1. + (ro - .18) / .16 : ro < .52 ? 2. + (ro - .34) / .18 : 3. + min((ro - .52) / .26, 1.);
  float i = floor(min(l, 3.999)); e = clamp(e, .006, .994); vec3 x = textureLod(tE, vec2(a, (i + e) / 5.), 0.).rgb, y = textureLod(tE, vec2(a, (min(i + 1., 4.) + e) / 5.), 0.).rgb; x = mix(x, y, l - i); return x * x * uEM; }
vec3 rum(vec3 r, float ro){ float b = .02 + ro * .5, k = smoothstep(b, -b, r.z); vec3 h = vP - r * (max(vP.z, .0) / min(r.z, -.02)); vec3 u = uBag * (uGulv > .5 ? vec3(1) : k > 0. ? mix(bund(h.xy), vec3(1), min(1., ro * 1.4)) : vec3(1)); r.z = abs(r.z); return mix(om(normalize(r), ro) * uX.w, u, k); }
void main(){ if (uSp < 0. && vP.z < 0.) discard;
  vec3 N = normalize(vN), V = normalize(uO - vP); if (!gl_FrontFacing && uSp > 0.) N = -N; vec3 alb = uC; if (uHar > .5) alb = texture(tT, vec2(vU.x, 1. - vU.y), -.6).rgb;
  float ro = uM.x, me = uM.y; vec3 L = uLag < 1.5 ? kort(tL, vL) : vec3(0); ${d ? 'if (uLag < 1.5) L += uSf * sol(vP, N);' : ''}
  if (uX.x > 2.5) L = max(L, uL0 * .72);
  float v = uValgt > -.5 && abs(vS - uValgt) < .5 ? 1. : 0.; alb = mix(alb, vec3(1), v * .16);
  if (uX.x > 1.5 && uX.x < 2.5) { vec2 t = normalize(vec2(-N.y, N.x) + 1e-5); float w = abs(N.z) > .6 ? st(vec2(vP.z * 3. + vP.x * .7, (vP.x + vP.y) * 26.)) : st(vec2(dot(vP.xy, t) * .8, vP.z * 30.)); ro = clamp(ro + (w - .5) * .07, .08, 1.); N = normalize(N + vec3(0, 0, (w - .5) * .013)); }
  float nv = clamp(dot(N, V), 0., 1.), fr = pow(1. - nv, 5.); vec3 R = reflect(-V, N), F0 = mix(vec3(.04 * uX.y), alb, me), F = F0 + (max(vec3(1. - ro), F0) - F0) * fr;
  float oc = uM.z > 0. ? 1. : clamp(dot(L, vec3(.3, .6, .1)) * 1.1 + .08 + me * .5, 0., 1.); vec3 sp = rum(R, ro) * F * oc * (1. + me * .35), c = alb * (1. - me) * L;
  if (uM.w > 0.) { float fc = (.04 + .96 * fr) * uM.w; c *= 1. - fc; sp = sp * (1. - fc) + rum(R, .1) * fc * (uM.z > 0. ? .75 : oc); }
  if (uM.z > 0.) c += alb * uM.z * 1.12;
  c += sp; if (uSp < 0.) { float f = exp(-max(vP.z, 0.) * .15) * smoothstep(.05, .5, vP.z); ud = vec4(neutral(c), 1.) * f; return; } c = srgb(neutral(c)); c += (h1(gl_FragCoord.xy + .5) - .5) / 255.; ud = vec4(c, 1); }`;
const VG = `#version 300 es
layout(location=0) in vec2 aP; uniform mat4 uVP; out vec3 vP; void main(){ vP = vec3(aP * 600., 0.); gl_Position = uVP * vec4(vP, 1.); }`;
const FG = d => `#version 300 es
precision highp float; precision highp sampler2D;
in vec3 vP; out vec4 ud; uniform sampler2D tR; uniform vec3 uO, uGa; uniform vec2 uRes; uniform float uBlank, uGulv;
${STOEJ}${TONE}${LYS(d)}
void main(){ vec3 V = normalize(uO - vP), c = uBag; float fr = pow(1. - clamp(V.z, 0., 1.), 5.); vec2 q = gl_FragCoord.xy / uRes, h = 2.2 / vec2(textureSize(tR, 0)); vec4 r = vec4(0);
  for (int i = 0; i < 9; i++) { vec2 k = vec2(i % 3, i / 3) - 1.; r += textureLod(tR, q + k * h * vec2(1., 1.5), 1.6) * (k.x == 0. ? 2. : 1.) * (k.y == 0. ? 2. : 1.) / 16.; }
  if (uGulv > .5) { vec2 e = min(vP.xy - uFl.xy, uFl.zw - vP.xy); float k = smoothstep(0., 14., min(e.x, e.y)); vec3 x = uGa * bund(vP.xy) * uL0 + r.rgb * (.06 + .9 * fr); c = mix(srgb(uBag), srgb(neutral(x)), k * smoothstep(320., 60., length(vP.xy))); }
  else { c = min(uBag * bund(vP.xy) * (1. - r.a * .5 * fr * uBlank) + r.rgb * (.012 + .9 * fr) * uBlank, 1.); c = srgb(c); }
  ud = vec4(c + (h1(gl_FragCoord.xy + .5) - .5) / 255. * step(.002, abs(c.r - srgb(uBag).r)), 1); }`;
const FK = `#version 300 es
precision mediump float; void main(){}`;
const lin = h => [1, 3, 5].map(i => { const c = parseInt(h.slice(i, i + 2), 16) / 255; return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; });
export async function rum(canvas, sti, { env, farve, gem } = {}) {
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!gem }); if (!gl) throw Error('webgl2');
  const { hent, billede, tekstur, program } = vaerksted(gl, sti), H = await (await hent('scene.json')).json(), D = H.led || 0, n = H.trin || 1, mats = H.mat.filter(Boolean), navne = [...new Set(mats.map(m => m.t).filter(Boolean))];
  const P = program(VS(D), FS(D)), Pg = program(VG, FG(D)), Ps = D ? program(VS(D, 1), FK) : null;
  const net = hent('net.bin').then(async r => new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())), lag = k => D ? Promise.all(Array.from({ length: n }, (_, i) => billede(`${k}${i}.webp`))) : billede(k + '.webp');
  const [nb, lt, lg, ev, ...ks] = await Promise.all([net, lag('lt'), lag('lg'), vaerksted(gl, env).billede('env.webp'), ...navne.map(billede)]);
  const raekke = im => { const t = gl.createTexture(), w = im[0].width, h = im[0].height; gl.bindTexture(gl.TEXTURE_2D_ARRAY, t); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 1 + Math.floor(Math.log2(Math.max(w, h))), gl.RGBA8, w, h, im.length); im.forEach((b, i) => gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, w, h, 1, gl.RGBA, gl.UNSIGNED_BYTE, b)); gl.generateMipmap(gl.TEXTURE_2D_ARRAY); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D_ARRAY, a, b); return t; };
  const T = { env: tekstur(ev, { srgb: 0, mip: 0, rep: 1 }) }; navne.forEach((k, i) => T[k] = tekstur(ks[i])); const TL = D ? raekke(lt) : tekstur(lt, { srgb: 0 }), TG = D ? raekke(lg) : tekstur(lg, { srgb: 0 }), mk = D ? gl.TEXTURE_2D_ARRAY : gl.TEXTURE_2D, hvid = tekstur(new ImageData(new Uint8ClampedArray([255, 255, 255, 255]), 1, 1), { mip: 0 });
  [lt, lg, ev, ks].flat().forEach(b => b.close && b.close());
  const vao = gl.createVertexArray(), vb = gl.createBuffer(), ib = gl.createBuffer(), nby = H.nv * 20; gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, nb.subarray(0, nby), gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, nb.subarray(nby), gl.STATIC_DRAW);
  [[0, 3, gl.UNSIGNED_SHORT, 0, true], [1, 3, gl.BYTE, 8, true], [2, 2, gl.UNSIGNED_SHORT, 12, true], [3, 2, gl.UNSIGNED_SHORT, 16, true], [4, 1, gl.UNSIGNED_SHORT, 6, false]].forEach(([l, k, t, o, m]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, k, t, m, 20, o); });
  const vag = gl.createVertexArray(), bg = gl.createBuffer(); gl.bindVertexArray(vag); gl.bindBuffer(gl.ARRAY_BUFFER, bg); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const it = H.i16 ? gl.UNSIGNED_SHORT : gl.UNSIGNED_INT, ibt = H.i16 ? 2 : 4, bag = lin(farve || '#888888'), bind = (i, t, m = gl.TEXTURE_2D) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(m, t); };
  // skyggekort til det, der bevaeger sig
  let sfb, skort, SM, raa; const SN = 2048; if (D) { const s = H.sol, a = s.az * Math.PI / 180, e = s.el * Math.PI / 180, d = [Math.cos(a) * Math.cos(e), Math.sin(a) * Math.cos(e), Math.sin(e)], c = s.midt, R = s.r, o = [0, 1, 2].map(i => c[i] + d[i] * 90), V = kig(o, c), O = new Float32Array([1 / R, 0, 0, 0, 0, 1 / R, 0, 0, 0, 0, -2 / 160, 0, 0, 0, -(170 + 10) / 160, 1]); SM = mul(O, V); H.sold = d; skort = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, skort); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SN, SN);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D, k, v); raa = gl.createSampler(); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_COMPARE_MODE, gl.NONE], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.samplerParameteri(raa, k, v); sfb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, sfb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, skort, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.bindFramebuffer(gl.FRAMEBUFFER, null); }
  for (const p of [P, Pg]) { gl.useProgram(p.p); [['tT', 0], ['tL', 1], ['tE', 2], ['tR', 3], ['tG', 4], ['tS', 5], ['tSd', 6]].forEach(([k, i]) => p.U[k] && gl.uniform1i(p.U[k], i)); gl.uniform1f(p.U.uLM, H.lm); gl.uniform4fv(p.U.uFl, H.flade); gl.uniform3fv(p.U.uBag, bag); gl.uniform3fv(p.U.uL0, H.l0); gl.uniform1f(p.U.uGulv, H.gulv ? 1 : 0); if (D) { gl.uniform3fv(p.U.uSol, H.sold); gl.uniform3fv(p.U.uSf, H.sol.f); gl.uniformMatrix4fv(p.U.uSM, false, SM); } }
  gl.useProgram(P.p); gl.uniform1f(P.U.uEM, 6); gl.useProgram(Pg.p); gl.uniform3fv(Pg.U.uGa, H.g || bag); gl.uniform1f(Pg.U.uBlank, H.blank === undefined ? 1 : H.blank);
  for (const p of [P, Ps]) if (p) { gl.useProgram(p.p); gl.uniform3fv(p.U.uB0, H.b0); gl.uniform3fv(p.U.uB1, H.b1); }
  let fb, rt, rd, rw = 0, rh = 0; const maal = (w, h) => { if (w === rw && h === rh) return; rw = w; rh = h; if (rt) { gl.deleteTexture(rt); gl.deleteRenderbuffer(rd); gl.deleteFramebuffer(fb); } rt = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, rt); gl.texStorage2D(gl.TEXTURE_2D, Math.floor(Math.log2(Math.max(w, h))) + 1, gl.RGBA8, w, h); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); rd = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, rd); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, w, h); fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, rt, 0); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rd); };
  const led = (p, c) => { if (D === 1) gl.uniform4fv(p.U.uZ, c.z98); if (D === 2) { gl.uniformMatrix4fv(p.U.uLed, false, c.led); gl.uniform4fv(p.U.uKr, c.kr); } };
  const ting = (p, sk) => { gl.bindVertexArray(vao); for (const [m, l, s, k] of H.tegn) { const M = H.mat[m]; if (!sk) { bind(0, M.t ? T[M.t] : hvid); gl.uniform1f(P.U.uHar, M.t ? 1 : 0); gl.uniform3fv(P.U.uC, M.c || [1, 1, 1]); gl.uniform4f(P.U.uM, M.r, M.m, M.e, M.k); gl.uniform4f(P.U.uX, M.d, M.s, 0, H.gulv ? .22 : .7); gl.uniform1f(P.U.uLag, l); } gl.drawElements(gl.TRIANGLES, k, it, s * ibt); } };
  let sidste; const tegn = c => { const w = canvas.width, h = canvas.height, ce = Math.cos(c.el), o = [c.m[0] + c.d * Math.cos(c.az) * ce, c.m[1] + c.d * Math.sin(c.az) * ce, c.m[2] + c.d * Math.sin(c.el)], Pr = persp(2 * Math.atan(c.t), w / h, Math.max(2, c.d - 60), c.d + 500); Pr[9] = c.sy || 0; const VP = mul(Pr, kig(o, c.m)); sidste = { VP, o };
    gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); const tr = klem((c.trin || 0) * (n - 1), 0, n - 1), i0 = Math.min(Math.floor(tr), Math.max(0, n - 2));
    if (D) { gl.useProgram(Ps.p); led(Ps, c); gl.uniformMatrix4fv(Ps.U.uVP, false, SM); gl.uniform1f(Ps.U.uSp, 1); bind(5, null); bind(6, null); gl.bindFramebuffer(gl.FRAMEBUFFER, sfb); gl.viewport(0, 0, SN, SN); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 2); ting(Ps, 1); gl.disable(gl.POLYGON_OFFSET_FILL); }
    const q = Math.min(1, 640 / Math.max(w, h)); maal(Math.max(2, Math.round(w * q)), Math.max(2, Math.round(h * q)));
    const faelles = p => { gl.useProgram(p.p); gl.uniformMatrix4fv(p.U.uVP, false, VP); bind(1, TL, mk); bind(4, TG, mk); if (D) { bind(5, skort); bind(6, skort); gl.bindSampler(6, raa); gl.uniform2f(p.U.uTr, i0, tr - i0); gl.uniform4f(p.U.uSk, 160 * .0135 / (2 * H.sol.r), n - 1, 9 / SN, 1.1 / SN); } };
    faelles(P); bind(2, T.env); if (D) led(P, c); gl.uniform1f(P.U.uValgt, c.valgt === undefined ? -1 : c.valgt); bind(3, hvid);
    gl.uniform1f(P.U.uSp, -1); gl.uniform3f(P.U.uO, o[0], o[1], -o[2]); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, rw, rh); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); ting(P); bind(3, rt); gl.generateMipmap(gl.TEXTURE_2D);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, w, h); const b = farve || '#888888', x = i => parseInt(b.slice(i, i + 2), 16) / 255; gl.clearColor(x(1), x(3), x(5), 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.uniform1f(P.U.uSp, 1); gl.uniform3fv(P.U.uO, o); ting(P);
    faelles(Pg); gl.uniform3fv(Pg.U.uO, o); gl.uniform2f(Pg.U.uRes, w, h); gl.bindVertexArray(vag); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
  const klem = (x, a, b) => x < a ? a : x > b ? b : x;
  // straale gennem et punkt paa laerredet (0..1): bruges til at finde det, man peger paa
  const straale = (x, y) => { const v = sidste.VP, iv = inv(v), a = gang(iv, [x * 2 - 1, 1 - y * 2, 1, 1]), o = sidste.o; return { o, d: [0, 1, 2].map(i => a[i] / a[3] - o[i]) }; };
  const paa = q => { const v = sidste.VP, w = v[3] * q[0] + v[7] * q[1] + v[11] * q[2] + v[15]; return [(v[0] * q[0] + v[4] * q[1] + v[8] * q[2] + v[12]) / w * .5 + .5, .5 - (v[1] * q[0] + v[5] * q[1] + v[9] * q[2] + v[13]) / w * .5]; };
  return { gl, H, tegn, straale, paa, luk: () => { const x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } };
}
const gang = (m, v) => [0, 1, 2, 3].map(r => m[r] * v[0] + m[r + 4] * v[1] + m[r + 8] * v[2] + m[r + 12] * v[3]);
const inv = m => { const a = Array.from({ length: 4 }, (_, r) => [m[r], m[r + 4], m[r + 8], m[r + 12], +(r === 0), +(r === 1), +(r === 2), +(r === 3)]); for (let i = 0; i < 4; i++) { let p = i; for (let r = i; r < 4; r++) if (Math.abs(a[r][i]) > Math.abs(a[p][i])) p = r; [a[i], a[p]] = [a[p], a[i]]; const k = a[i][i]; for (let c = 0; c < 8; c++) a[i][c] /= k; for (let r = 0; r < 4; r++) if (r !== i) { const f = a[r][i]; for (let c = 0; c < 8; c++) a[r][c] -= f * a[i][c]; } } const o = []; for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o.push(a[r][4 + c]); return o; };
