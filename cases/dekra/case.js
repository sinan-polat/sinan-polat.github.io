(()=>{
const el=id=>document.getElementById(id);
const ad=el('ad'),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const T=15,green='#123c34',cream='#fcffeb';
let seconds=0,last=0,frame=0,v=0,fresh=true;

/* ---------- easing ---------- */
const cl=x=>Math.min(1,Math.max(0,x));
const eo=x=>1-Math.pow(1-cl(x),3);
const ei=x=>Math.pow(cl(x),3);
const eio=x=>{x=cl(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2};

/* ---------- del overskrifter op i ord ---------- */
function split(id){
  const box=el(id),words=[];
  box.querySelectorAll(':scope>span').forEach(line=>{
    [...line.childNodes].forEach(n=>{
      if(n.nodeType===3){
        const frag=document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(p=>{
          if(!p)return;
          if(/^\s+$/.test(p)){frag.append(p);return}
          const i=document.createElement('i');i.textContent=p;frag.append(i);words.push(i);
        });
        n.replaceWith(frag);
      }else{const i=document.createElement('i');n.replaceWith(i);i.append(n);words.push(i)}
    });
  });
  box._w=words;box._mk=[...box.querySelectorAll('.mk')];
  return box;
}
const heads=[
  {box:split('hlA'),tag:el('tagA'),from:0,to:3,v:0},
  {box:split('hlB'),tag:el('tagB'),from:0,to:3,v:1},
  {box:split('hlP'),tag:el('days'),from:3,to:10},
  {box:split('hlE'),tag:el('tagE'),from:10,to:12.3}
];
const pills=[...el('days').querySelectorAll('i')];
const endKids=[...el('end').querySelectorAll('small,b,li,.go')];
const dust=el('dust'),pool=[];
for(let i=0;i<22;i++){const c=document.createElementNS('http://www.w3.org/2000/svg','circle');c.setAttribute('r','0');dust.append(c);pool.push(c)}

/* ---------- bevægelse ---------- */
const vx=t=>-860*(1-eo(t/2.1))+70*eio((t-6.2)/1.6)+1250*ei((t-10.4)/1.9);
const lift=t=>-120*eio((t-3.9)/1.5)+120*eio((t-8.1)/1.3);
const emit=[];for(let te=0;te<T;te+=.06){const s=(vx(te+.01)-vx(te))/.01;if(Math.abs(s)>160)emit.push([te,vx(te),Math.sign(s)])}

function draw(t){
  /* trucken */
  const x=vx(t),l=lift(t);
  el('veh').setAttribute('transform','translate('+x.toFixed(1)+' 0)');
  el('bg').setAttribute('transform','translate('+(-x*.06).toFixed(1)+' 0)');
  const a=(x/1.6/41*57.2958).toFixed(1);
  el('w1').setAttribute('transform','translate(101 324) rotate('+a+')');
  el('w2').setAttribute('transform','translate(268 324) rotate('+a+')');
  el('load').setAttribute('transform','translate(0 '+l.toFixed(1)+')');
  el('mastIn').setAttribute('transform','translate(0 '+(l*.55).toFixed(1)+')');
  const blink=Math.floor(t*3.2)%2===0;
  el('glow').setAttribute('opacity',blink?'1':'0');
  el('beacon').setAttribute('fill',blink?'#ffd28a':'#ff9f3b');
  /* støv bag baghjulet */
  let n=0;
  for(let i=0;i<emit.length&&n<pool.length;i++){
    const [te,x0,dir]=emit[i],age=t-te;
    if(age<0||age>.8)continue;
    const c=pool[n++],j=((i*37)%11-5)*3;
    c.setAttribute('cx',(106+101*1.6+x0-dir*(40+110*age)+j).toFixed(1));
    c.setAttribute('cy',(1312-80*age-(i%3)*8).toFixed(1));
    c.setAttribute('r',(9+30*age).toFixed(1));
    c.setAttribute('opacity',(.34*(1-age/.8)).toFixed(2));
  }
  for(;n<pool.length;n++)pool[n].setAttribute('opacity','0');

  /* overskrifter og tags */
  heads.forEach(h=>{
    const show=(h.v===undefined||h.v===v)&&t>=h.from&&t<h.to+.001;
    h.box.style.display=show?'':'none';
    if(!show){h.tag.style.opacity=0;return}
    const loc=t-h.from,dur=h.to-h.from,q=h.to>=T?0:cl((loc-(dur-.24))/.24);
    h.box._w.forEach((w,k)=>{const p=eo((loc-.08-k*.085)/.42);w.style.transform='translateY('+((1-p)*108-q*108).toFixed(1)+'%)'});
    h.box._mk.forEach(m=>{const p=eo((loc-.62)/.42);m.style.backgroundSize=(p*100).toFixed(1)+'% 100%';m.style.color=p>.45?green:cream});
    const tp=eo(loc/.35);
    h.tag.style.opacity=(tp*(1-q)).toFixed(2);
    h.tag.style.transform='translateY('+((1-tp)*2-q*2).toFixed(2)+'cqw)';
  });
  let on=0;
  pills.forEach((p,i)=>{const lit=t>=3.55+i*.78;p.classList.toggle('on',lit);if(lit)on++});
  el('dayTxt').textContent='Dag '+Math.max(1,on)+' af 7';

  /* B: certifikatet */
  const cert=el('cert'),stamp=el('stamp');
  if(v===1&&t<3){
    const s=eo((t-.85)/.45),q=cl((t-2.76)/.24);
    cert.style.opacity=(s*(1-q)).toFixed(2);
    cert.style.transform='translate('+((1-s)*70).toFixed(1)+'cqw,'+(-q*8).toFixed(1)+'cqw) rotate('+(-5+(1-s)*9).toFixed(1)+'deg)';
    const p=cl((t-1.75)/.22);
    stamp.style.opacity=cl(p*3).toFixed(2);
    stamp.style.transform='scale('+(1.9-.9*eo(p)).toFixed(2)+') rotate('+(-30+18*p).toFixed(0)+'deg)';
  }else cert.style.opacity=0;

  /* slutkortet */
  const e=eo((t-12.15)/.6);
  el('end').style.transform='translateY('+((1-e)*160).toFixed(1)+'cqw)';el('end').style.visibility=e>0?'visible':'hidden';
  endKids.forEach((k,i)=>{
    const p=eo((t-12.45-i*.11)/.4);
    let s='';
    if(k.id==='go'&&t>13.2)s=' scale('+(1+.08*Math.sin((t-13.2)*Math.PI*2*1.1)).toFixed(3)+')';
    k.style.opacity=p.toFixed(2);k.style.transform='translateY('+((1-p)*6).toFixed(1)+'cqw)'+s;
  });

  /* tidslinje */
  const seg=t<3?0:t<10?1:2;
  [...el('segs').children].forEach((b,i)=>b.classList.toggle('on',i===seg));
}

function show(t){seconds=t;draw(t);el('seek').value=t;el('clock').value='0:'+String(Math.floor(t)).padStart(2,'0')+' / 0:15'}
function stop(){cancelAnimationFrame(frame);frame=0;el('play').textContent=seconds>=T?'Se igen':'Afspil'}
function tick(now){show(Math.min(T,seconds+(now-last)/1000));last=now;if(seconds>=T)stop();else frame=requestAnimationFrame(tick)}
function play(from){
  cancelAnimationFrame(frame);
  if(from!==undefined)seconds=from;else if(fresh||seconds>=T)seconds=0;
  fresh=false;show(seconds);el('play').textContent='Pause';last=performance.now();frame=requestAnimationFrame(tick);
}
el('play').onclick=()=>frame?stop():play();
el('seek').oninput=e=>{fresh=false;stop();show(+e.target.value)};
[...el('segs').children].forEach((b,i)=>b.onclick=()=>play([0,3,10][i]));

function group(id,fn){
  const bs=[...el(id).querySelectorAll('button')];
  bs.forEach((b,i)=>{b.setAttribute('aria-pressed',String(!i));b.onclick=()=>{bs.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));fn(i)}});
}
function inView(n){const r=n.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight}
function setVersion(i){
  v=i;
  el('variant').textContent=i?'B taler til den, der allerede søger et truckkursus.':'A taler til den, der gerne vil arbejde på lager.';
  el('hook').textContent=i?'Mangler du et truckcertifikat?':'Vil du arbejde på lager?';
  ad.setAttribute('aria-label','Annonce '+(i?'B':'A')+': Gaffeltruck kører ind og løfter en palle. Teksten står i storyboardet nedenfor.');
  el('dl').href='video/dekra-truck-'+(i?'B':'A')+'.mp4';el('dl').textContent='Hent MP4 · '+(i?'B':'A')+' ↓';
}
group('version',i=>{setVersion(i);if(!inView(ad))ad.scrollIntoView({block:'center',behavior:reduce?'auto':'smooth'});play(0)});
[...el('shots').children].forEach((b,i)=>b.onclick=()=>{if(!inView(ad))ad.scrollIntoView({block:'center',behavior:reduce?'auto':'smooth'});play([0,3,10][i])});
el('safeBtn').onclick=e=>{const on=el('safe').hidden;el('safe').hidden=!on;e.currentTarget.setAttribute('aria-pressed',String(on));e.currentTarget.textContent=on?'Skjul sikre zoner':'Vis sikre zoner'};

/* afspil én gang, når filmen kommer til syne */
if(!reduce&&'IntersectionObserver' in window){
  const io=new IntersectionObserver(es=>{es.forEach(en=>{if(en.isIntersecting&&fresh){play();io.disconnect()}})},{threshold:.6});
  io.observe(ad);
}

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

setVersion(0);draw(2.4);
window.__ad={draw:t=>{draw(t)},version:i=>{setVersion(i)}};
})();
