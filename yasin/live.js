// De to levende skærme i temaet "Film": gården (venteskærm) og timeglasset (pause).
// Rummene er forrenderet i 3D med hver lyskilde for sig. Her blandes lyset i realtid,
// så lamper kan tændes og flakke, vand bevæge sig og sand løbe præcis efter uret.
const here = new URL('film/live/', import.meta.url);
const K = 160,
  LOG = Math.log2(8 * K + 1);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a, b, v) => ((v = clamp((v - a) / (b - a))), v * v * (3 - 2 * v));

/* ───────── fælles GLSL ───────── */
const VERT = `#version 300 es
in vec2 p; out vec2 v; void main(){v=p*.5+.5; gl_Position=vec4(p,0.,1.);}`;
const HEAD = `#version 300 es
precision highp float; precision highp sampler2D;
in vec2 v; out vec4 o;
uniform vec4 uView; uniform vec2 uRes; uniform float uT, uGain, uText, uLod;
const float LG=${LOG.toFixed(6)}, KK=${K.toFixed(1)};
#define tex(t,p) textureLod(t,p,uLod)
vec3 dec(vec3 e){return (exp2(e*LG)-1.)/KK;}
float h1(float n){return fract(sin(n*127.1)*43758.5453);}
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
vec3 film(vec3 l){return clamp((l*(2.51*l+.03))/(l*(2.43*l+.59)+.14),0.,1.);}
vec3 srgb(vec3 l){return mix(12.92*l,1.055*pow(max(l,1e-5),vec3(1./2.4))-.055,step(.0031308,l));}
vec2 image(){return uView.xy+vec2(v.x,1.-v.y)*uView.zw;}
// støvkorn, der svæver i lyset
float motes(vec2 uv){float a=0.; for(int L=0;L<3;L++){float l=float(L); vec2 g=uv*vec2(1.7778,1.)*(9.+l*5.)+vec2(uT*(.021+.008*l),-uT*(.013+.006*l))+l*17.3; vec2 c=floor(g),f=fract(g); float r=h2(c+l*3.1); if(r<.62) continue;
  vec2 q=.5+.32*vec2(sin(uT*.21*(1.+r)+r*40.),cos(uT*.17*(1.+r)+r*71.)); float d=length((f-q)/(9.+l*5.))*uRes.y/uView.w; float s=(1.1+1.6*h1(r*91.))*uRes.y/uView.w/1080.; a+=exp(-d*d/(s*s))*(.35+.65*sin(uT*.6+r*50.)*sin(uT*.23+r*20.))*smoothstep(.62,.8,r);} return max(a,0.);}
void finish(vec3 c, vec2 uv){
  c=mix(vec3(.0008,.0026,.0021),c,smoothstep(-.054,.045,uv.y)*smoothstep(1.054,.965,uv.y)); // uden for billedet: mørk væg
  float side=smoothstep(.455,.60,uv.x); c*=mix(1.,uText,side); c*=uGain;
  vec2 d=uv-vec2(.5,.48); c*=1.-.34*clamp((d.x*d.x*1.35+d.y*d.y*1.5)*1.6,0.,1.);
  o=vec4(srgb(film(c))+(h2(gl_FragCoord.xy+fract(uT)*61.)-.5)/255.,1.);
}`;

/* ───────── gården ───────── */
const GAARD = HEAD + `
uniform sampler2D tA,tM,tT,tE,tK,w0,w1,w2; uniform float uI[12]; uniform float uMean;
const vec4 BOX=vec4(.05,.08,.45,.90);
vec3 room(vec2 uv){
  vec3 c=dec(tex(tA,uv).rgb)*mix(1.4,1.,smoothstep(.44,.60,uv.x))+dec(tex(tM,uv).rgb)*uI[11], T=dec(tex(tT,uv).rgb);
  vec2 b=(uv-BOX.xy)/(BOX.zw-BOX.xy); vec2 e=smoothstep(vec2(0.),vec2(.03),b)*smoothstep(vec2(0.),vec2(.03),1.-b); float k=e.x*e.y;
  if(k>0.){
    vec4 a=textureLod(w0,b,0.),m=textureLod(w1,b,0.),z=textureLod(w2,b,0.); a*=a; m*=m; z*=z;
    float s=dot(a,vec4(uI[0],uI[1],uI[2],uI[3]))+dot(m,vec4(uI[4],uI[5],uI[6],uI[7]))+dot(z.xyz,vec3(uI[8],uI[9],uI[10]));
    float w=dot(a,vec4(1.))+dot(m,vec4(1.))+dot(z.xyz,vec3(1.)); c+=T*mix(uMean,s/max(w,.2),k);
    ivec2 sz=textureSize(tK,0); int id=int(texelFetch(tK,clamp(ivec2(b*vec2(sz)),ivec2(0),sz-1),0).b*255./20.+.5); c+=dec(tex(tE,b).rgb)*uI[clamp(id,0,11)];
  } else c+=T*uMean;
  return c;
}
float wet(vec2 uv){vec2 b=(uv-BOX.xy)/(BOX.zw-BOX.xy); return b.x<0.||b.y<0.||b.x>1.||b.y>1.?0.:textureLod(tK,b,0.).r;}
// krusninger: få lange bølger og finere rislen, dæmpet i det fjerne, hvor de smelter sammen
vec2 ripple(vec2 q, float d){
  vec2 n=vec2(0.); float foot=d*d*.00062;
  for(int i=0;i<9;i++){float f=float(i), k=1.6*pow(1.62,f), a=2.399*f+.7; vec2 dir=vec2(cos(a),sin(a)); float ph=dot(q,dir)*k-uT*(.55+.42*sqrt(k))+f*4.7+1.3*n2(q*.35*k*.25+f*9.); n+=dir*cos(ph)*exp(-k*k*foot*foot*.5)*pow(k,-.22);}
  return n;
}
void main(){
  vec2 uv=image(); vec3 c; float w=wet(uv);
  if(w>.02){
    float d=3.4417/max(uv.y-.5,.004), y=d-7.5, x=(uv.x-.25)*d/.95833; vec2 n=ripple(vec2(x,y),d);
    vec3 s=vec3(0.); float ws=0.; vec2 px=1./(uRes/uView.zw);
    for(int j=0;j<5;j++){float t=float(j)*.25; vec2 q=uv+vec2(n.x*.00062,n.y*.0020)*(.45+1.1*t)*(1.+7./d); float m=wet(q)+1e-4; s+=room(q)*m; ws+=m;}
    vec3 r=s/ws*(1.+n.y*.045); r+=vec3(.02,.06,.075)*max(n.y,0.)*.012; c=mix(room(uv),r,w);
  } else c=room(uv);
  // stjerner i den del af himlen, der ses under buen
  vec2 b=(uv-BOX.xy)/(BOX.zw-BOX.xy); float sk=textureLod(tK,b,0.).g*step(0.,b.x)*step(b.x,1.)*step(0.,b.y)*step(b.y,1.);
  if(sk>.5){vec2 g=uv*vec2(1.7778,1.)*62., i=floor(g), f=fract(g)-.5; float r=h2(i+3.); if(r>.70){vec2 q=(vec2(h2(i+7.),h2(i+11.))-.5)*.7; float D=length(f-q)/62.*uRes.y/uView.w, S=max(.62,uRes.y/uView.w/1500.)*(.8+.5*h2(i+5.)); c+=vec3(.80,.90,1.)*exp(-D*D/(S*S))*pow((r-.70)/.30,3.)*(.75+.25*sin(uT*(1.3+3.*h2(i+13.))+r*90.))*.55*sk;}}
  float near=exp(-pow(length((uv-vec2(.25,.42))*vec2(1.7778,1.))/.46,2.)); if(near>.02) c+=vec3(1.,.62,.30)*motes(uv)*near*(.035+.075*uMean+.16*uI[11]);
  finish(c,uv);
}`;

/* ───────── timeglasset ───────── */
const GLAS = HEAD + `
uniform sampler2D tA,tV,tR,tB,tS,tH; uniform vec3 uL; uniform float uRed, ZN, HB, DD, EP, SB, uHt, uSt, uHb, uRun; uniform vec4 uR[16];
const vec4 BOX=vec4(.150,.20,.350,.90); const float F=.95833;
vec3 crimson(vec3 a){return mix(a,dot(a,vec3(.25,.6,.15))*vec3(3.1,.17,.10),uRed);}
float Ri(float z){float t=clamp(abs(z-ZN)/HB,0.,1.)*63.; int i=int(min(t,62.)); float f=t-float(i); return mix(uR[i/4][i%4],uR[(i+1)/4][(i+1)%4],f);}
float top(float r){return uHt+uSt*sqrt(r*r+EP*EP);}
float pile(float r){return uHb-SB*sqrt(r*r+EP*EP);}
vec3 tri(sampler2D t, vec2 b, int k){return dec(tex(t,vec2((clamp(b.x,.004,.996)+float(k))/3.,b.y)).rgb);}
float gray(vec2 b, int k){return (exp2(tex(tH,vec2((clamp(b.x,.004,.996)+float(k))/3.,b.y)).r*LG)-1.)/KK;}
vec3 lit(vec3 a, vec3 w, vec3 r){return crimson(a*uL.x)+w*uL.y+r*uL.z;}
// Sandets frie overflade: kraterets og bunkens skråning regnes nøjagtigt ud, så niveauet følger uret på sekundet.
vec3 surface(vec2 dir, float tau, float R, bool up, vec3 skin){
  float k=up?uSt:SB; vec2 P=vec2(dir.x*(DD+tau),tau); float rr=length(P)+1e-4, sl=(up?-k:k)*rr/sqrt(rr*rr+EP*EP); vec3 n=normalize(vec3(P/rr*sl,1.));
  float th=atan(P.y,P.x), flow=up?-1.:1., g=n2(vec2(th*rr*300.,(rr-flow*uT*.055)*230.))-.5, g2=n2(P*430.)-.5, g3=n2(vec2(th*7.,(rr-flow*uT*.10)*26.))-.5;
  vec3 alb=vec3(1.,.545,.205)*(1.+g*.22*uRun+g2*.17+g3*.26*uRun*exp(-rr*3.));
  float kv=max(dot(n,normalize(vec3(-.68,-.62,.34))),0.), ka=max(dot(n,normalize(vec3(.6,-.6,.5))),0.), ao=mix(.62,1.,smoothstep(R*1.02,R*.70,rr));
  return lit(vec3(.020,.050,.060)*(.35+ka),vec3(.30,.235,.165)*(.30+1.0*kv),vec3(.215,.028,.013)*(.30+1.0*kv))*alb*ao*1.30+skin;
}
vec3 sand(vec2 uv, vec3 c, float px){
  vec2 dir=vec2((uv.x-.25)/F,-(uv.y-.5)*.5625/F), b=(uv-BOX.xy)/(BOX.zw-BOX.xy); float s=0.,q=-1.,R=0.; // s: afstand fra timeglassets akse
  for(int i=0;i<5;i++){R=Ri(1.95+dir.y*(DD+s)); float x=dir.x*(DD+s); q=R*R-x*x; if(q<0.) return c; s=-sqrt(q);}
  float z=1.95+dir.y*(DD+s), e=abs(z-ZN)/HB; if(e>.999) return c;
  bool up=z>ZN; vec3 skin=lit(vec3(.45,.84,1.)*gray(b,0),vec3(1.,.80,.55)*gray(b,1),vec3(1.,.13,.06)*gray(b,2));
  float lev=up?top(R):pile(R), cov=clamp((lev-z)/px+.5,0.,1.); vec3 inside=c;
  if(cov<1.){
    float k=up?uSt:SB, h0=up?uHt:uHb, zc=1.95+dir.y*DD-h0, sg=up?1.:-1., A=dir.y*dir.y-k*k*(dir.x*dir.x+1.), B=zc*dir.y-k*k*dir.x*dir.x*DD, C=zc*zc-k*k*(dir.x*dir.x*DD*DD+EP*EP), Q=B*B-A*C;
    if(Q>0.){float r=sqrt(Q), t1=(-B-r)/A, t2=(-B+r)/A, lo=min(t1,t2), hi=max(t1,t2), tau=9.; if(lo>s&&lo<-s&&sg*(zc+dir.y*lo)>0.) tau=lo; else if(hi>s&&hi<-s&&sg*(zc+dir.y*hi)>0.) tau=hi; if(tau<9.) inside=surface(dir,tau,R,up,skin);}
    if(!up&&uRun>0.){ // strålen fra halsen og kornene, der springer, hvor den rammer
      float x=dir.x*DD, zz=1.95+dir.y*DD, foot=uHb-SB*EP;
      if(zz>foot-.004){float w=.0060+.0020*n2(vec2(zz*16.+uT*5.5,3.))+.0010*sin(uT*2.3), m=clamp((w-abs(x+.0012*(n2(vec2(zz*22.+uT*7.,9.))-.5)))/px+.5,0.,1.), st=.66+.34*n2(vec2(x*900.,zz*34.+uT*26.))+.22*(n2(vec2(x*2400.,zz*120.+uT*60.))-.5); inside=mix(inside,lit(vec3(.010,.026,.030),vec3(.40,.215,.082),vec3(.30,.022,.008))*st*1.5+skin,m*uRun*(.86+.14*st));}
      if(abs(x)<.13&&zz<foot+.08&&zz>foot-.16) for(int i=0;i<9;i++){float f=float(i), T=uT*(1.05+.35*h1(f+2.))+h1(f*7.3), t=fract(T), sd=floor(T); vec2 p=vec2((h1(f*3.1+sd)-.5)*.20*t,foot+(.10+.10*h1(f*5.7+sd))*t-.34*t*t); float D=length(vec2(x,zz)-p)/max(px,.0016); inside+=lit(vec3(.01),vec3(.55,.32,.13),vec3(.45,.04,.02))*exp(-D*D/1.2)*(1.-t)*.65;}
    }
  }
  vec3 S=c; if(cov>0.){S=lit(tri(tS,b,0),tri(tS,b,1),tri(tS,b,2)); if(up){float g=n2(vec2(dir.x*(DD+s)*330.,(z+uT*.045)*150.))-.5; S*=1.+g*.16*uRun*exp(-(z-ZN)*4.5);} S=mix(S,c,smoothstep(.975,.999,e));} // sandet skrider langs glasset ned mod halsen
  return mix(inside,S,cov);
}
void main(){
  vec2 uv=image(); vec2 l=vec2(uv.x*2.,uv.y); float m=smoothstep(.470,.496,uv.x);
  vec3 c=vec3(0.); if(m<1.) c=lit(dec(tex(tA,l).rgb),dec(tex(tV,l).rgb),dec(tex(tR,l).rgb)); if(m>0.) c=mix(c,crimson(dec(tex(tB,uv).rgb)*uL.x),m);
  vec2 b=(uv-BOX.xy)/(BOX.zw-BOX.xy);
  if(b.x>0.&&b.x<1.&&b.y>0.&&b.y<1.){vec2 d=uView.zw/uRes; float px=DD*d.x/F; vec3 a=vec3(0.); a+=sand(uv+d*vec2(.125,.375),c,px); a+=sand(uv+d*vec2(-.375,.125),c,px); a+=sand(uv+d*vec2(.375,-.125),c,px); a+=sand(uv+d*vec2(-.125,-.375),c,px); c=a*.25;}
  float near=exp(-pow(length((uv-vec2(.25,.46))*vec2(1.7778,1.))/.44,2.)); if(near>.02) c+=mix(vec3(1.,.66,.36),vec3(1.,.20,.10),uRed)*motes(uv)*near*.085;
  finish(c,uv);
}`;

/* ───────── motor ───────── */
async function bitmap(name, big) {
  const go = async (file) => {
    const r = await fetch(new URL(file, here));
    if (!r.ok) throw new Error(file);
    return createImageBitmap(await r.blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
  };
  if (big && name !== 'gaard-masker')
    try {
      return await go(name + '-4k.avif');
    } catch {}
  return go(name + '.webp');
}
function program(gl, frag) {
  const p = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, frag]]) {
    const sh = gl.createShader(t);
    gl.shaderSource(sh, s);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh));
    gl.attachShader(p, sh);
  }
  gl.bindAttribLocation(p, 0, 'p');
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const at = {};
  return { p, u: (n) => (at[n] ??= gl.getUniformLocation(p, n)) };
}
function texture(gl, img, w, h, whole) {
  const t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, t);
  if (img) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, img);
  else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, whole ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, whole ? gl.MIRRORED_REPEAT : gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, whole ? gl.MIRRORED_REPEAT : gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  if (whole) gl.generateMipmap(gl.TEXTURE_2D);
  return t;
}
// Tolv vægtkort ligger i ét billede. De pakkes i tre teksturer, så hvert punkt kun koster tre opslag.
function pack(gl, atlas) {
  const w = atlas.width / 4, h = atlas.height / 3, src = texture(gl, atlas);
  const q = program(gl, `#version 300 es
precision highp float; in vec2 v; out vec4 o; uniform sampler2D t; uniform float r;
float s(float c){return texelFetch(t,ivec2(gl_FragCoord.xy)+ivec2(int(c)*${w},int(r)*${h}),0).r;}
void main(){o=vec4(s(0.),s(1.),s(2.),s(3.));}`);
  gl.useProgram(q.p);
  const fb = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
  gl.viewport(0, 0, w, h);
  const out = [0, 1, 2].map((r) => {
    const t = texture(gl, null, w, h);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, src);
    gl.uniform1f(q.u('r'), r);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    return t;
  });
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.deleteFramebuffer(fb);
  gl.deleteTexture(src);
  return out;
}
const wobble = (t, s) => Math.sin(t * 1.7 + s) * 0.5 + Math.sin(t * 4.3 + s * 2.1) * 0.3 + Math.sin(t * 9.1 + s * 3.7) * 0.2;
const SCENES = {
  gaard: {
    frag: GAARD,
    images: ['gaard-amb', 'gaard-main', 'gaard-raekker', 'gaard-lamper', 'gaard-vaegte', 'gaard-masker'],
    names: ['tA', 'tM', 'tT', 'tE', 'w', 'tK'],
    // Ti lampepar tændes fra det fjerneste til det nærmeste. Den store lampe i porten kommer i det sidste minut.
    state(gl, P, { left, total }, t, mem) {
      const last = Math.min(60, total * 0.2), x = clamp((total - left) / Math.max(1, total - last)) * 10, seg = (total - last) / 10;
      mem.I ??= new Float32Array(12);
      let sum = 0;
      for (let i = 0; i < 12; i++) {
        let on = 1;
        if (i > 0 && i < 11) {
          const age = (x - (i - 1) - 0.05) * seg;
          on = age <= 0 ? 0 : (1 - Math.exp(-age / 1.5)) * (1 + 0.45 * Math.exp(-age / 1.1) * (0.6 + 0.4 * Math.sin(age * 23)));
        } else if (i === 11) on = left <= 0 ? 1.12 : smooth(last, 0, left) ** 1.4 * 0.95;
        const target = on * (1 + (i === 11 ? 0.03 : 0.07) * wobble(t * (1 + 0.07 * i), i * 5.1));
        mem.I[i] += (target - mem.I[i]) * (mem.warm ? 0.22 : 1);
        if (i < 11) sum += mem.I[i];
      }
      gl.uniform1fv(P.u('uI[0]'), mem.I);
      gl.uniform1f(P.u('uMean'), sum / 11);
      return { gain: 1.55, text: 0.62 };
    },
  },
  timeglas: {
    frag: GLAS,
    images: ['timeglas-amb', 'timeglas-varm', 'timeglas-roed', 'gaard-amb', 'timeglas-sand', 'timeglas-skin'],
    names: ['tA', 'tV', 'tR', 'tB', 'tS', 'tH'],
    state(gl, P, { left, total }, t, mem) {
      const G = mem.geo, p = clamp(1 - left / total);
      mem.p = mem.warm ? mem.p + (p - mem.p) * 0.08 : p;
      const f = clamp(mem.p) * (G.ht.length - 1), i = Math.min(G.ht.length - 2, Math.floor(f)), k = f - i, at = (a) => a[i] + (a[i + 1] - a[i]) * k;
      // De sidste 90 sekunder skifter lyset til rødt. Når pausen er slut, vender det varme lys tilbage.
      // Lidt af det varme bliver tilbage i det røde, så guldet stadig er guld.
      const red = left <= 0 ? 0 : 0.84 * smooth(93, 87, left), end = left <= 0 ? 1 : 0;
      mem.red = mem.warm ? mem.red + (red - mem.red) * 0.05 : red;
      mem.end = mem.warm ? mem.end + (end - mem.end) * 0.04 : end;
      const pulse = left < 60 && left > 0 ? 0.12 * Math.sin((t * Math.PI * 2) / 4) : 0, glow = mem.red * (1 + pulse);
      gl.uniform3f(P.u('uL'), 1 - 0.15 * glow, (1 - 0.93 * glow) * (1 + 0.25 * mem.end) * (1 + 0.025 * wobble(t, 2)), glow * (1.08 + 0.03 * wobble(t, 7)));
      gl.uniform1f(P.u('uRed'), glow);
      for (const [n, v] of [['ZN', G.ZN], ['HB', G.HB], ['DD', G.D], ['EP', G.EP], ['SB', G.SB], ['uHt', at(G.ht)], ['uSt', at(G.st)], ['uHb', at(G.hb)], ['uRun', left > 0 && mem.p < 0.999 ? 1 : 0]]) gl.uniform1f(P.u(n), v);
      gl.uniform4fv(P.u('uR[0]'), mem.R);
      return { gain: 1.5, text: 0.62 };
    },
  },
};
export const files = (big) =>
  [...new Set(Object.values(SCENES).flatMap((x) => x.images))]
    .map((n) => n + (big && n !== 'gaard-masker' ? '-4k.avif' : '.webp'))
    .concat('timeglas.json')
    .map((f) => new URL(f, here).href);
// Buens plads i billedet: midte og mål. På højkant vises kun buen.
const ARCH = { x: 0.25, y: 0.502, w: 0.456, h: 0.91 };
function crop(r, whole) {
  if (!whole) {
    const w = Math.max(ARCH.w, (ARCH.h * r * 9) / 16), h = (w * 16) / 9 / r;
    return [ARCH.x - w / 2, ARCH.y - h / 2, w, h];
  }
  // Fra venstre kant og lidt trukket tilbage, så teksten får over halvdelen. Samme mål som --billede i film.css.
  const w = r >= 1.55 ? Math.max(1.09, r / 1.912) : 0.98, h = (w * 16) / 9 / r;
  return [0, 0.5 - h / 2, w, h];
}
export async function mount(canvas, kind, clock, big) {
  const S = SCENES[kind], gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' });
  if (!gl) throw new Error('webgl2');
  const [images, geo] = await Promise.all([Promise.all(S.images.map((n) => bitmap(n, big))), kind === 'timeglas' ? fetch(new URL('timeglas.json', here)).then((r) => r.json()) : null]);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const tex = {};
  let density = 1920;
  S.names.forEach((n, i) => {
    if (n === 'w') pack(gl, images[i]).forEach((t, j) => (tex['w' + j] = t));
    else tex[n] = texture(gl, images[i], 0, 0, /^t[AMTVRB]$/.test(n));
    if (n === 'tA') density = images[i].width * (kind === 'timeglas' ? 2 : 1);
    images[i].close?.();
  });
  const P = program(gl, S.frag), mem = { warm: false, geo, R: geo && new Float32Array(geo.Ri) };
  const t0 = performance.now();
  let calm = matchMedia('(prefers-reduced-motion: reduce)').matches, pace = calm ? 900 : 30, raf, stopped = false, scale = 1, slow = 0, stuck = 0, count = 0, prev = -1e3;
  function frame(now) {
    if (stopped) return;
    raf = requestAnimationFrame(frame);
    const dt = now - prev;
    // 30 billeder i sekundet er roligt for øjet og skåner maskinen gennem en lang ventetid.
    if (dt < pace) return;
    prev = now;
    if (!calm) {
      // Svag maskine: først lavere opløsning. Er det ikke nok, et stille billede, der stadig følger uret.
      if (dt > 46) slow++;
      if (dt > 130) stuck++;
      if (++count === 40) {
        if (slow > 24 && scale > 0.45) scale *= 0.8;
        else if (stuck > 24) (calm = true), (pace = 3000), (scale = 1);
        slow = stuck = count = 0;
      }
    }
    const w = canvas.clientWidth * devicePixelRatio, h = canvas.clientHeight * devicePixelRatio, k = Math.min(1, 3840 / w) * scale, W = Math.max(2, Math.round(w * k)), H = Math.max(2, Math.round(h * k));
    if (canvas.width !== W || canvas.height !== H) (canvas.width = W), (canvas.height = H);
    const r = W / H, whole = r > 1.05, view = crop(r, whole);
    const c = clock(), t = calm ? 3 : (now - t0) / 1000;
    if (!c) return;
    gl.viewport(0, 0, W, H);
    gl.useProgram(P.p);
    Object.entries(tex).forEach(([n, x], i) => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, x);
      gl.uniform1i(P.u(n), i);
    });
    gl.uniform4f(P.u('uView'), ...view);
    gl.uniform2f(P.u('uRes'), W, H);
    gl.uniform1f(P.u('uT'), t);
    const q = S.state(gl, P, c, t, mem);
    mem.warm = !calm;
    gl.uniform1f(P.u('uGain'), q.gain);
    gl.uniform1f(P.u('uText'), whole ? q.text : 1);
    gl.uniform1f(P.u('uLod'), Math.max(0, Math.log2((density * view[2]) / W) - 0.35));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  const stop = () => {
    if (stopped) return;
    stopped = true;
    cancelAnimationFrame(raf);
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  };
  canvas.addEventListener('webglcontextlost', () => {
    if (!stopped) canvas.remove(); // Skærmkortet slap lærredet: stillbilledet tager over.
    stop();
  });
  frame(performance.now());
  return stop;
}
