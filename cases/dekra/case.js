(()=>{
const el=id=>document.getElementById(id),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const film=el('film'),stage=el('stage'),peaks=[[49,45,47,47,56,32,16,6,39,25,35,34,53,76,19,7,63,49,59,65,54,67,68,24,76,30,64,70,92,68,72,46,65,30,42,31,64,50,48,25,66,32,53,40,62,34,43,23,75,43,52,49,74,45,52,41,77,40,50,50,74,53,53,27,64,83,44,31,63,35,42,36,63,33,45,43,62,40,49,24,75,45,53,47,70,42,61,44,100,49,42,30,75,35,42,22,69,78,78,63,65,53,52,45,70,35,41,30,75,59,60,23,69,44,24,13,8,4,3,1],[39,39,36,9,40,24,16,35,47,39,38,5,53,24,16,5,74,33,18,8,47,70,70,34,76,30,64,68,91,68,72,46,65,30,42,31,63,50,47,25,66,32,53,40,62,34,43,22,75,42,52,49,73,45,52,40,77,40,50,50,74,53,53,27,64,84,44,31,63,35,42,35,62,32,45,43,62,40,49,24,75,45,52,47,70,42,61,43,100,49,41,30,75,35,41,22,69,81,77,62,64,53,52,45,69,34,41,30,74,59,59,22,69,44,24,13,8,4,3,1]];
let v=0,touched=false;
function group(id,fn){
  const bs=[...el(id).querySelectorAll('button')];
  bs.forEach((b,i)=>{b.setAttribute('aria-pressed',String(!i));b.onclick=()=>{bs.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));fn(i)}});
}
/* ---------- filmen ---------- */
let bars=[];
function wave(){el('wave').innerHTML=peaks[v].map((p,i)=>{const h=Math.max(3,p*.6);return '<rect x="'+i*4+'" y="'+(32-h/2)+'" width="2.6" height="'+h+'" rx="1.3"/>'}).join('');bars=[...el('wave').children];paint()}
const marks=[...el('shots').children];
function paint(){
  const t=film.currentTime||0;
  bars.forEach((b,i)=>b.setAttribute('fill',i/bars.length<=t/15?'#e1fb73':'#ffffff55'));
  if(document.activeElement!==el('seek')||!film.paused)el('seek').value=t;
  el('clock').value='0:'+String(Math.floor(t)).padStart(2,'0');
  let k=-1;marks.forEach((m,i)=>{if((i>1||+m.dataset.v===v)&&+m.dataset.t<=t+.02)k=i});
  marks.forEach((m,i)=>m.classList.toggle('on',i===k&&touched));
}
(function loop(){if(!film.paused)paint();requestAnimationFrame(loop)})();
const start=()=>{touched=true;const p=film.play();if(p)p.catch(()=>{})};
function seek(t,go){const f=()=>{film.currentTime=t;paint();if(go)start()};if(film.readyState>0)f();else{film.addEventListener('loadedmetadata',f,{once:true});film.load()}}
function icon(){el('play').textContent=film.paused?'▶':'❚❚';el('play').setAttribute('aria-label',film.paused?'Afspil':'Pause')}
['play','pause','ended'].forEach(e=>film.addEventListener(e,()=>{icon();paint()}));
function sound(on){film.muted=!on;el('snd').setAttribute('aria-pressed',String(on));el('snd').textContent=on?'Slå lyd fra':'Slå lyd til'}
el('snd').onclick=()=>{const on=film.muted;sound(on);if(on)seek(0,true)};
el('play').onclick=()=>film.paused?start():film.pause();
film.onclick=()=>film.paused?start():film.pause();
el('seek').oninput=e=>{touched=true;film.currentTime=+e.target.value;paint()};
function setVersion(i,t){
  if(i!==v){v=i;const n=i?'B':'A';film.poster='video/dekra-truck-'+n+'-poster.jpg';film.src='video/dekra-truck-'+n+'.mp4';
    el('variant').textContent=i?'B taler til den, der allerede søger et truckkursus.':'A taler til den, der gerne vil arbejde på lager.';
    el('dl').href='video/dekra-truck-'+n+'-1080.mp4';el('dl').textContent='Hent MP4 · '+n+' ↓';
    [...el('version').children].forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i)));wave()}
  seek(t||0,true);
}
function toFilm(){const r=film.getBoundingClientRect();if(r.top<60||r.bottom>innerHeight)film.scrollIntoView({block:'center',behavior:reduce?'auto':'smooth'})}
group('version',i=>{toFilm();setVersion(i,0)});
marks.forEach((b,i)=>b.onclick=()=>{toFilm();setVersion(i<2?+b.dataset.v:v,+b.dataset.t)});
el('safeBtn').onclick=e=>{const on=el('safe').hidden;el('safe').hidden=!on;e.currentTarget.setAttribute('aria-pressed',String(on));e.currentTarget.textContent=on?'Skjul sikre zoner':'Vis sikre zoner'};
wave();
if('IntersectionObserver' in window){
  const io=new IntersectionObserver(es=>es.forEach(en=>{const x=en.target;
    if(x===film){if(en.isIntersecting&&!touched&&!reduce)start();else if(!en.isIntersecting&&!x.paused)x.pause()}
    else if(en.isIntersecting&&!reduce){const p=x.play();if(p)p.catch(()=>{})}else x.pause()}),{threshold:.35});
  io.observe(film);document.querySelectorAll('video[data-auto]').forEach(x=>{if(reduce)x.controls=true;io.observe(x)});
}
/* ---------- tegningen ---------- */
(()=>{const rig=el('rig'),[fill,wire]=rig.querySelectorAll('svg');
  [fill,wire].forEach(s=>s.setAttribute('viewBox','-90 -1010 1050 1060'));
  function draw(){const lift=+el('kLift').value,roll=+el('kRoll').value,s=Film.truck({lift,roll,beacon:.8,drv:{smile:1+lift/500,lean:-7*Math.min(1,lift/250)}});
    fill.innerHTML=Film.defs+s;wire.innerHTML=s;rig.style.setProperty('--s',el('kSplit').value+'%')}
  ['kSplit','kLift','kRoll'].forEach(i=>el(i).oninput=draw);draw();
  rig.style.touchAction='pan-y';const mv=e=>{const r=rig.getBoundingClientRect();el('kSplit').value=100*(e.clientX-r.left)/r.width;rig.style.setProperty('--s',el('kSplit').value+'%')};
  rig.onpointermove=e=>{if(e.pointerType==='mouse'||e.buttons)mv(e)};rig.onpointerdown=mv;
})();
/* ---------- lydene ---------- */
[...el('pads').children].forEach(b=>{let a;b.onclick=()=>{a=a||new Audio('lyd/'+b.dataset.s+'.mp3');a.currentTime=0;const p=a.play();if(p)p.catch(()=>{});b.classList.add('hit');setTimeout(()=>b.classList.remove('hit'),180)}});

/* ---------- mailforløb ---------- */
const mails=[
 {d:'Mail 1 · Dag 0',s:'Truckcertifikat på 7 dage – sådan foregår det',p:'Teori, praktisk kørsel og en prøve til sidst.',h:'Hvad lærer du på syv dage?',b:'På kurset går du fra teori til praktiske øvelser med gaffeltruck og selvkørende gaffelstabler. Du lærer om sikkerhed, daglig kontrol og at håndtere gods. Til sidst er der en teoretisk og praktisk prøve. Hvor vil du helst tage kurset?',c:'Se hold og datoer'},
 {d:'Mail 2A · Dag 2 · Klik på holdlisten',s:'Passede datoerne?',p:'Kurset holdes flere steder i landet.',h:'Passede datoerne?',b:'Du kiggede på holdene. Er de lokale hold fyldt, eller passer dagene dårligt? Kurset holdes flere steder i landet, så tjek også byerne omkring dig.',c:'Sammenlign hold'},
 {d:'Mail 2B · Dag 2 · Intet klik',s:'Ingen erfaring med truck? Det behøver du ikke',p:'Det kræver kurset – og det kræver det ikke.',h:'Det kræver kurset',b:'Du skal være fyldt 18 år og have gyldigt kørekort eller en lægeerklæring. Erfaring med truck er ikke et krav. Det er det, kurset er til.',c:'Læs om kurset'},
 {d:'Stop · Tilmeldt et hold',h:'Ingen salgsmail',b:'Personen har allerede valgt et hold. Målet er nået, så kontakten forlader kampagnen, også selv om der var klik i første mail. Praktisk information om kurset hører til i et separat forløb.'},
 {d:'Stop · Afmeldt',h:'Ingen flere kampagnemails',b:'Et tilbagetrukket samtykke stopper udsendelsen. Status tjekkes igen lige før hver planlagt mail.'}
];
const paths=[
 {on:[0,1]},
 {on:[0,1,2,3,4,5,6],off:[7]},
 {on:[0,1,2,3,4,5,7],off:[6]},
 {on:[0,1,2],stop:3,off:[4,5,6,7]},
 {on:[0,1,2,3],stop:4,off:[5,6,7]}
];
const nodes=[...el('auto').querySelectorAll('[data-n]')];
function mail(i){
  const m=mails[i],p=paths[i];
  nodes.forEach(nd=>{
    const n=+nd.dataset.n,k=p.on.indexOf(n);
    nd.classList.toggle('on',k>-1);nd.classList.toggle('stop',p.stop===n);nd.classList.toggle('off',!!(p.off&&p.off.includes(n)));
    nd.style.setProperty('--d',k>-1?k:p.stop===n?p.on.length:0);
  });
  el('letter').innerHTML=(m.s?'<div class="meta"><span>Fra</span>DEKRA<span>Emne</span><b>'+m.s+'</b><span>Preheader</span><em>'+m.p+'</em></div>':'')+
   '<div class="body"><small>'+m.d+'</small><h3>'+m.h+'</h3>'+(m.s?'<p>'+m.b+'</p><a class="mailLink" href="https://www.dekra.dk/amu-kurser/gaffeltruck">'+m.c+' ›</a>':'<p class="stopnote">'+m.b+'</p>')+'</div>';
}
group('flow',mail);mail(0);

/* ---------- CPA ---------- */
function costs(){
  const n=+el('orders').value,b=n?3000/n:0;
  el('qty').value=n;
  el('price').textContent=n?b.toLocaleString('da-DK',{maximumFractionDigits:0})+' kr. pr. tilmelding':'Ingen tilmeldinger';
  el('barA').style.width=(300/600*100)+'%';
  el('barB').style.width=(n?Math.min(100,b/600*100):100)+'%';
  el('verdict').textContent=n>10?'B har færre klik, men en lavere pris pr. tilmelding.':n===10?'Prisen er ens, selv om A har fået flere klik.':n?'A giver den laveste pris pr. tilmelding.':'Prisen for B kan ikke beregnes uden tilmeldinger.';
}
el('orders').oninput=costs;costs();

})();
