(()=>{
const C={dark:'#0f332d',green:'#123c34',teal:'#1e554e',mid:'#2f7263',mint:'#a9dcbf',lime:'#e1fb73',cream:'#fff8e3',or:'#ffb039',or2:'#e8741f',ink:'#12211f',skin:'#c67a50',skin2:'#a65f3b',box:'#f4cf8a',box2:'#e3b567',tape:'#cc8f4c',wood:'#8a4d33'};
const cl=x=>Math.min(1,Math.max(0,x)),eo=x=>1-Math.pow(1-cl(x),3),ei=x=>Math.pow(cl(x),3),eio=x=>{x=cl(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2};
const back=x=>{x=cl(x);const c=1.7;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
const bounce=x=>{x=cl(x);const n=7.5625,d=2.75;return x<1/d?n*x*x:x<2/d?n*(x-=1.5/d)*x+.75:x<2.5/d?n*(x-=2.25/d)*x+.9375:n*(x-=2.625/d)*x+.984375};
const mix=(a,b,p)=>a+(b-a)*p, r1=x=>Math.round(x*10)/10;
const P=(d,f,x='')=>`<path d="${d}" fill="${f}" ${x}/>`;
const R=(x,y,w,h,f,r=0,e='')=>`<rect x="${r1(x)}" y="${r1(y)}" width="${r1(Math.max(0,w))}" height="${r1(Math.max(0,h))}" rx="${r}" fill="${f}" ${e}/>`;
const O=(x,y,r,f,e='')=>`<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(Math.max(0,r))}" fill="${f}" ${e}/>`;
const L=(p,w,c,e='')=>`<polyline points="${p.map(q=>r1(q[0])+','+r1(q[1])).join(' ')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${e}/>`;
const G=(s,x=0,y=0,k=1,rot=0,e='')=>`<g transform="translate(${r1(x)} ${r1(y)}) scale(${(+k).toFixed(4)}) rotate(${r1(rot)})" ${e}>${s}</g>`;
const ik=(ax,ay,bx,by,l1,l2,s)=>{let dx=bx-ax,dy=by-ay,d=Math.min(Math.hypot(dx,dy),l1+l2-.1),a=Math.atan2(dy,dx),q=Math.acos(cl((l1*l1+d*d-l2*l2)/(2*l1*d)));return [ax+Math.cos(a+s*q)*l1,ay+Math.sin(a+s*q)*l1]};
const hash=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)};

/* ---------- tekst ---------- */
let probe;const cache={};
const F=(size,w=800,st=78)=>`font-family:Archivo;font-weight:${w};font-stretch:${st}%;font-size:${size}px;letter-spacing:${-.028*size}px`;
function width(s,size){const k=s+size;if(cache[k])return cache[k];probe.setAttribute('style',F(size));probe.textContent=s.replace(/ /g,'\u00a0');return cache[k]=probe.getComputedTextLength()}
let uid=0;
function head(lines,t,{x=66,y=420,size=170,fill=C.cream,mark=C.lime,mt=C.green,t0=0,out=99,lead=.98,instant=false}={}){
  let s='';
  lines.forEach((ln,i)=>{
    const segs=ln.split('*'),by=y+i*size*lead,id='c'+(uid++),p=instant?1:back((t-t0-i*.09)/.38),q=ei((t-out)/.2);
    let cx=x,g='';
    segs.forEach((sg,j)=>{if(!sg)return;const w=width(sg,size),m=j%2;
      if(m){const h=eo((t-t0-.28)/.3);cx+=size*.05;
        g+=`<text x="${cx}" y="${by}" fill="${fill}" style="${F(size)}">${sg}</text><clipPath id="${id}m"><rect x="${cx-size*.07}" y="${by-size}" width="${(w+size*.12)*h}" height="${size*1.4}"/></clipPath><g clip-path="url(#${id}m)">${R(cx-size*.07,by-size*.79,w+size*.12,size*1.05,mark,size*.05)}<text x="${cx}" y="${by}" fill="${mt}" style="${F(size)}">${sg}</text></g>`}
      else g+=`<text x="${cx}" y="${by}" fill="${fill}" xml:space="preserve" style="${F(size)}">${sg}</text>`;
      cx+=w});
    s+=`<clipPath id="${id}"><rect x="0" y="${by-size*.86}" width="1080" height="${size*1.12}"/></clipPath><g clip-path="url(#${id})"><g transform="translate(0 ${r1((1-p)*size*1.15-q*size*1.2)})">${g}</g></g>`;
  });return s}
const small=(s,x,y,f,size=38,o=1,w=700)=>`<text x="${x}" y="${y}" fill="${f}" opacity="${o}" style="font-family:'Instrument Sans';font-weight:${w>600?600:w};font-size:${size}px">${s}</text>`;
const tick=(x,y,r,p,bg=C.lime,fg=C.green)=>p<=0?'':G(O(0,0,r,bg)+`<path d="M${-r*.42} ${r*.03}L${-r*.1} ${r*.36}L${r*.46} ${-r*.33}" fill="none" stroke="${fg}" stroke-width="${r*.2}" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${r*2}" stroke-dashoffset="${r*2*(1-cl(p*1.6-.6))}"/>`,x,y,back(p*1.5));

/* ---------- figurer ---------- */
function crate(x,y,w,h,label){ // x,y = nederste venstre hjørne
  return R(x,y-h,w,h,C.box,5)+R(x+w*.86,y-h,w*.14,h,C.box2,5)+R(x+w*.4,y-h,w*.18,h*.34,C.tape)+R(x,y-h,w,6,'#ffe3ab',3)+
  (label?`<text x="${x+w*.47}" y="${y-h*.13}" text-anchor="middle" fill="${C.green}" style="font-family:Archivo;font-weight:900;font-stretch:78%;font-size:${h*.56}px">${label}</text>`:
  R(x+w*.1,y-h*.36,w*.27,h*.22,C.cream,3)+R(x+w*.14,y-h*.3,w*.19,h*.04,C.ink)+R(x+w*.14,y-h*.22,w*.12,h*.04,C.ink)+L([[x+w*.67,y-h*.14],[x+w*.67,y-h*.36],[x+w*.62,y-h*.29]],4,C.wood)+L([[x+w*.67,y-h*.36],[x+w*.72,y-h*.29]],4,C.wood))}
const pallet=(x,y,w)=>R(x,y-34,w,12,C.wood,2)+R(x+4,y-22,34,22,'#6f3b27')+R(x+w/2-17,y-22,34,22,'#6f3b27')+R(x+w-38,y-22,34,22,'#6f3b27')+R(x,y-7,w,7,C.wood,2);
const load=(x,y)=>pallet(x,y,236)+crate(x+14,y-34,208,186);
function wheel(x,y,r,a){let n='';for(let i=0;i<14;i++)n+=`<rect x="-7" y="${-r-3}" width="14" height="12" rx="3" fill="${C.ink}" transform="rotate(${i*360/14})"/>`;
  let b='';for(let i=0;i<5;i++)b+=`<circle cx="0" cy="${-r*.33}" r="${r*.065}" fill="${C.green}" transform="rotate(${i*72})"/>`;
  return G(n+O(0,0,r,C.ink)+O(0,0,r*.74,'#2c4744')+O(0,0,r*.56,C.cream)+P(`M0 ${-r*.56}A${r*.56} ${r*.56} 0 0 1 0 ${r*.56}Z`,'#e7dfc2')+O(0,0,r*.15,C.or2)+b,x,y,1,a)}
/* overkrop + hoved, hofte i (0,0) */
function torso({hand=[150,-92],far=[158,-84],helmet=0,showHelmet=true,smile=1,blink=0,lean=0}={}){
  const sh=[16,-112],e=ik(...sh,...hand,74,78,1),e2=ik(26,-110,...far,74,78,1);
  const headg=R(12,-160,30,40,C.skin2,12)+P('M-4 -192C-6 -236 74 -240 76 -196L79 -178Q92 -168 78 -162Q78 -140 54 -138H26Q-2 -142 -4 -192Z',C.skin)+
    P('M-6 -186C-14 -252 70 -254 76 -206Q50 -214 24 -206L18 -178 10 -152Q-4 -164 -6 -186Z',C.ink)+O(19,-178,9,C.skin2)+
    (blink?L([[52,-187],[64,-187]],5,C.ink):O(58,-187,5.5,C.ink))+L([[50,-203],[66,-204]],5,C.ink)+
    `<path d="M50 -157Q62 ${-157+9*smile} 73 -161" fill="none" stroke="${C.ink}" stroke-width="4.5" stroke-linecap="round"/>`;
  const hel=showHelmet?G(P('M-14 -204C-12 -262 88 -266 86 -208H106Q114 -196 100 -194H-14Q-20 -198 -14 -204Z',C.cream)+P('M28 -250Q38 -256 48 -250L50 -208H26Z',C.or)+P('M-14 -204H86L100 -194H-14Q-20 -198 -14 -204Z','#ddd3b0'),0,helmet):'';
  return `<g transform="rotate(${lean})">`+L([[26,-108],e2,far],28,'#256b5c')+O(...far,16,C.skin2)+
   P('M-40 6Q-42 -112 -14 -132Q12 -142 38 -132Q60 -118 56 -60L50 6Z',C.lime)+P('M36 -131Q60 -118 56 -60L50 6H34Q44 -70 36 -131Z','#c5e052')+
   R(-41,-44,95,15,'#fff')+P('M-8 -134H8L4 -44H-12Z','#fff')+headg+hel+
   L([sh,e,hand],32,'#35907b')+O(...hand,18,C.skin)+'</g>'}
const boot=(x,y,a=0)=>G(P('M-17 -26H14V-10Q40 -8 42 4H-17Z',C.ink)+R(-17,2,60,6,C.or2,2),x,y,1,a);
function truck({lift=0,roll=0,drv={},ghost=0,beacon=0,bob=0,ld=true,light=0,steer=0}={}){
  const f=-20-lift,a=roll/74*57.2958;let s='';
  s+=`<ellipse cx="420" cy="4" rx="430" ry="20" fill="#06201c" opacity=".32"/>`;
  s+=G(L([[132,-255],[200,-560]],14,'#0b1c1a')+L([[525,-275],[452,-560]],14,'#0b1c1a')+
    P('M172 -262L160 -388Q160 -408 180 -408Q198 -408 202 -388L222 -262Z',C.ink)+R(172,-276,142,26,C.ink,12)+
    L([[448,-270],[404,-340]],12,C.ink)+
    (ghost?`<g fill="none" stroke="${C.lime}" stroke-width="8" stroke-dasharray="20 15" stroke-dashoffset="${-ghost*60}" stroke-linecap="round"><path d="M196 -268Q190 -384 220 -400H272Q300 -390 292 -268Z"/><circle cx="262" cy="-456" r="46"/></g>`:'')+
    (drv?G(L([[6,-4],[104,4],[146,98]],46,'#24404a')+boot(146,112,0)+torso(drv),232,-270+(drv.dy||0)):'')+
    G(R(-7,-34,14,68,C.ink,7),400,-342,1,-32+steer)+
    P('M28 -100V-215Q28 -264 76 -264H235Q262 -264 274 -240L318 -158H418L450 -264Q456 -282 478 -282H518Q542 -282 542 -258V-100Z',C.or)+
    P('M76 -264H235Q250 -264 260 -254H70Q46 -250 42 -226Q40 -262 76 -264Z','#ffd07e')+
    P('M28 -150H300L318 -158H418L424 -140H542V-96Q542 -70 516 -70H56Q28 -70 28 -98Z',C.or2)+
    [0,1,2].map(i=>R(62,-226+i*19,92,9,C.green,4)).join('')+
    O(150,-62,80,C.ink)+O(470,-74,92,C.ink)+
    L([[106,-262],[172,-565]],20,C.ink)+L([[506,-280],[432,-565]],20,C.ink)+
    R(146,-594,318,34,C.ink,14)+R(160,-590,286,7,'#36534e',3)+
    O(228,-606,70,'url(#glow)',`opacity="${beacon}"`)+P('M210 -594V-612Q228 -634 246 -612V-594Z',beacon>.4?'#ffe0a0':C.or2)+
    P('M448 -560h30v22h-30z','#3a5550')+P('M478 -558L1000 -470V-330L478 -540Z','url(#beam)',`opacity="${light}"`)
  ,0,bob);
  s+=R(582,-630-lift*.62,15,600,'#29443f',3)+R(546,-640,28,620,C.ink,4)+R(554,-620,5,570,'#4c6d66',2);
  s+=R(588,f-128,24,140,C.ink,3)+R(574,f-116,20,14,C.ink)+R(574,f-30,20,14,C.ink);
  s+=(ld?load(616,f+0):'')+P(`M592 ${f-4}h256l18 10v6h-274z`,C.ink);
  s+=wheel(150,-62,62,roll/62*57.2958)+wheel(470,-74,74,a);
  return s}
const cone=(x,y,k=1)=>G(P('M-46 0H46V-14H-46Z',C.or2)+P('M-30 -14L-9 -112H9L30 -14Z',C.or)+P('M-22 -52L-16 -80H16L22 -52Z',C.cream),x,y,k);
/* lagerreol ton i ton */
function wh(off,{bg=C.teal,b1=C.mid,b2='#5d9b87',post='#0f3a33',gy=1340,sh=300,shade=true,skip}={}){
  let s=R(0,0,1080,gy,bg);const W=380,i0=Math.floor(off/W)-1;
  for(let i=i0;i<i0+5;i++){const x=i*W-off;for(let j=0;j<5;j++){const y=gy-70-j*sh;let bx=x+30;
      for(let k=0;k<2;k++){const w=120+hash(i*3+k,j)*42,h=110+hash(i+k*7,j+3)*95;if(!(skip&&skip(bx,j,w)))s+=R(bx,y-h,w,h,b1,3)+R(bx+w*.4,y-h,w*.18,h*.3,b2)+R(bx+w*.88,y-h,w*.12,h,'#286556',3);bx+=w+14}
      s+=R(x,y,W,18,post)}
    s+=R(x-9,0,18,gy,post)}
  if(shade)s+=R(0,0,1080,1000,'url(#shade)');
  return s}
const floor=(off,{gy=1340,c='#8fc7a8',c2='#6ea58a',lane=true}={})=>R(0,gy-22,1080,1920-gy+22,'url(#floor)')+R(0,gy-22,1080,8,'#b5e2c6')+(lane?`<path d="M${-(((off%190)+190)%190)-190} ${gy+130}H1300" stroke="${C.cream}" stroke-width="18" stroke-dasharray="120 70" opacity=".9"/>`:'')+`<path d="M0 ${gy+330}h1080v54H0z" fill="url(#hatch)" opacity=".6"/>`;
const puff=(x,y,a)=>a<0||a>.7?'':O(x-a*130,y-a*70,14+60*a,'#e9f6ea',`opacity="${(.5*(1-a/.7)).toFixed(2)}"`);
const cam=(s,k,cx=540,cy=1000,dx=0,dy=0)=>`<g transform="translate(${r1(cx+dx)} ${r1(cy+dy)}) scale(${k.toFixed(4)}) translate(${-cx} ${-cy})">${s}</g>`;
const blinkOn=t=>Math.pow(Math.max(0,Math.sin(t*Math.PI*2*1.6)),1.5);

/* ---------- 0–3 A: den tomme plads ---------- */
function openA(t){
  const x=mix(-250,45,eo(t/.75))+1500*ei((t-2.4)/.5),land=1.62,drop=t<land?-900*(1-ei((t-1.22)/(land-1.22))):0;
  const hl=2.0,hdrop=t<hl?-620*(1-ei((t-1.66)/(hl-1.66))):0;
  const sq=t>land?Math.exp(-(t-land)*7)*Math.sin((t-land)*26)*16:0,sq2=t>hl?Math.exp(-(t-hl)*9)*Math.sin((t-hl)*30)*7:0;
  const thumb=eo((t-2.08)/.2)*(1-eo((t-2.34)/.1));
  const drv=t>1.2?{dy:drop+sq*.5,helmet:hdrop,showHelmet:t>1.6,hand:[mix(150,140,thumb),mix(-78,-196,thumb)],smile:t>hl?1.3:.5,blink:t>hl&&t<hl+.14}:null;
  const tr=truck({roll:x/1.1,drv,ghost:t<1.55?.3+t:0,beacon:t>2.1?blinkOn(t*1.6):0,bob:sq+sq2,light:0});
  let s=wh(180+x*.1,{gy:1375})+floor(0,{gy:1375})+puff(x+150,1345,t-2.5)+puff(x+110,1355,t-2.58)+G(tr,x,1375,1.1);
  return cam(s,1+.035*t/3,460,900)+head(['Vil du arbejde','på *lager?*'],t,{size:176,y:408,instant:true,t0:-.12})}

/* ---------- 0–3 B: det tomme certifikat ---------- */
function openB(t){
  const z=ei((t-2.42)/.58),k=1+z*4.4,photoIn=back((t-1.55)/.35);
  const typed='Dig?'.slice(0,Math.floor(cl((t-.75)/.6)*4+.01));
  const cur=t<1.6&&Math.floor(t*3.4)%2===0;
  const px=108,py=250; // foto
  let photo=`<clipPath id="ph"><rect x="${px}" y="${py}" width="236" height="286" rx="14"/></clipPath>`+R(px,py,236,286,C.teal,14)+
   (t<1.6?`<rect x="${px+6}" y="${py+6}" width="224" height="274" rx="10" fill="none" stroke="${C.lime}" stroke-width="8" stroke-dasharray="24 16" stroke-dashoffset="${-t*70}"/><text x="${px+118}" y="${py+192}" text-anchor="middle" fill="${C.lime}" style="font-family:Archivo;font-weight:900;font-size:150px">?</text>`:'')+
   `<g clip-path="url(#ph)">${t>1.5?R(px,py,236,286,C.or)+G(torso({hand:[60,10],far:[80,10],smile:1.3,blink:t>2.05&&t<2.18}),px+86,py+300+(1-photoIn)*300,1.08):''}</g>`;
  const card=R(14,22,860,590,'#071f1b',34,'opacity=".35"')+R(0,0,860,590,C.cream,34)+P('M34 0H826Q860 0 860 34V178H0V34Q0 0 34 0Z',C.lime)+
   `<text x="54" y="122" fill="${C.green}" style="${F(98)}">Gaffeltruck B</text>`+photo+
   small('Navn',398,290,'#5b7a70',34)+`<text x="396" y="386" fill="${C.green}" style="${F(104)}">${typed}${cur?'|':''}</text>`+R(398,408,390,5,'#c9d8cd')+
   R(398,452,300,18,'#dfe8dd',9)+R(398,490,220,18,'#dfe8dd',9)+tick(770,500,54,(t-1.95)/.4,C.or,C.green);
  const inx=eo(t/.55),rot=mix(6,-3,inx)*(1-z);
  // zoom ind i fotoet
  const fx=px+118,fy=py+130,gx=mix(110+0,540-fx*k,z),gy=mix(mix(780,680,inx),900-fy*k,z);
  let s=wh(300)+floor(0)+G(card,z?gx:110,gy,k,rot);
  if(z>.5)s+=R(0,0,1080,1920,C.or,0,`opacity="${cl((z-.5)*2).toFixed(2)}"`);
  return s+(z<.5?head(['Mangler du et','*truckcertifikat?*'],t,{size:156,y:415,instant:true,t0:-.12,out:2.4}):'')}

/* ---------- 3–4.5: syv dage ---------- */
function seven(t,g){
  let s=R(0,0,1080,1920,C.or)+R(0,1340,1080,580,C.or2)+R(0,1332,1080,10,'#ffd28a');
  const w=228,h=206;
  for(let i=0;i<7;i++){const row=i<4?0:1,col=row?i-4:i,x=78+col*(w+4)+(row?w/2:0),y=1345-row*(h+1),t0=.02+i*.1,p=cl((t-t0)/.24);if(p<=0)continue;
    const yy=y-1500*(1-p*p),sq=p>=1?Math.exp(-(t-t0-.24)*12)*Math.sin((t-t0-.24)*36)*.09:0;
    s+=`<g transform="translate(${x+w/2} ${r1(yy)}) rotate(${r1((1-p)*(hash(i,2)-.5)*50)}) scale(${(1+sq).toFixed(3)} ${(1-sq).toFixed(3)})">${crate(-w/2,0,w,h,String(i+1))}</g>`}
  const shake=t<1?Math.sin(t*70)*5*(1-t):0;
  return cam(s,1+.03*t,540,1340,0,shake)+head(['*7 dage*'],t,{size:270,y:500,fill:C.green,mark:C.green,mt:C.lime,t0:.02})+
    head(['med teori og praksis'],t,{size:104,y:650,fill:C.green,t0:.22})}

/* ---------- lektioner ---------- */
const lesson=(txt,n,t,fill,mark,mt)=>head([txt],t,{size:txt.length>14?168:184,y:472,fill,mark,mt,t0:0})+small('Du lærer',72,312,fill,42,eo(t/.2));
function check(t){
  const gy=1430,k=1.27,x=mix(20,-20,t/1.45);
  let s=R(0,0,1080,1920,C.cream)+O(700,980,520,'#ffe9bd')+R(0,gy-10,1080,520,'#efdfb8');
  s+=G(truck({drv:null,ld:false,beacon:t>.95?1:0}),x-40,gy,k);
  const pt=(a,b)=>[x-40+a*k,gy+b*k];
  [[...pt(470,-74),.18],[...pt(700,-30),.48],[...pt(330,-577),.8]].forEach(([a,b,t0])=>{const ring=cl((t-t0)/.5);
    if(ring>0&&ring<1)s+=`<circle cx="${a}" cy="${b}" r="${60+80*eo(ring)}" fill="none" stroke="${C.green}" stroke-width="${10*(1-ring)}"/>`;
    s+=tick(a,b,60,(t-t0)/.34,C.green,C.lime)});
  return cam(s,1.0+.02*t,500,1100)+lesson('Tjek *trucken*',1,t,C.green,C.green,C.lime)}
function drive(t){
  const off=t*1500+400,x=mix(-330,30,eo(t/.5))+60*Math.sin(t*2),bob=Math.sin(t*34)*3;
  let s=wh(off*.55,{shade:true})+floor(off);
  for(let i=0;i<7;i++){const y=700+i*88,xx=1400-((t*2600+i*431)%1900);s+=R(xx,y,240,6,C.cream,3,'opacity=".28"')}
  s+=G(truck({roll:off/1.1,bob,beacon:blinkOn(t*1.4),steer:Math.sin(t*7)*8,drv:{smile:1.2,lean:3,dy:-bob*.4}}),x,1340,1.1,-.6);
  [0,1,2].forEach(i=>{const xx=1300+i*900-t*2100;s+=cone(xx,1600,2.1)});
  return s+lesson('Kør *sikkert*',2,t,C.cream,C.lime,C.green)}
function goods(t){
  const k=1.05,up=eio((t-.05)/.62)*352,down=eo((t-.86)/.25)*34,rel=t>.86,bk=-190*eio((t-1.02)/.45);
  const x0=-70,x=x0+bk,gy=1340,top=gy-(20+352)*k;
  const skip=()=>true;
  let s=R(0,0,1080,gy,C.dark)+R(0,0,1080,gy,'url(#spot)')+floor(0,{lane:false});
  const post=C.or2;
  [560,1000].forEach(a=>s+=R(a,520,24,gy-540,post)+[0,1,2,3,4,5].map(i=>R(a+8,560+i*120,8,34,C.dark,3)).join(''));
  s+=R(470,top+2,640,26,C.or)+R(470,top-400,640,26,C.or)+crate(860,top+2,190,150)+crate(890,top-398,170,0.1);
  s+=R(470,gy-46,640,24,C.or)+crate(870,gy-46,170,170);
  if(rel)s+=G(load(616,0),x0,top,k);
  s+=G(truck({lift:up-down,ld:!rel,roll:bk,drv:{smile:t>.9?1.4:.4,lean:-7*cl(up/250),hand:[128,-70]},beacon:blinkOn(t*1.3)}),x,gy,k);
  if(t>.84){const a=(t-.84)/.4;if(a<1)for(let i=0;i<6;i++)s+=L([[720+Math.cos(-i*.63)*(170+60*a),top-150-Math.sin(i*.63)*(150+60*a)],[720+Math.cos(-i*.63)*(200+90*a),top-150-Math.sin(i*.63)*(180+90*a)]],9*(1-a)+1,C.lime)}
  return cam(s,1+.05*eio(t/1),640,900)+lesson('Flyt *gods*',3,t,C.cream,C.lime,C.green)}
function stacker(t){
  const k=1.25,x=mix(-420,235,eo(t/.5))+70*cl(t/1.35),gy=1370,ph=t*8.2,lift=60;
  let s=R(0,0,1080,1920,C.mint)+O(520,900,470,'#c6ebd2')+R(0,gy-8,1080,560,'#7dbd9c')+R(0,gy-8,1080,9,'#d6f2de');
  const bob=Math.abs(Math.sin(ph))*-7,hip=[-60,-238+bob];
  const leg=(p,c)=>{const fx=hip[0]+4+Math.cos(p)*78,fy=-14-Math.max(0,Math.sin(p))*46,kn=ik(...hip,fx,fy-8,120,120,-1);return L([hip,kn,[fx,fy-10]],46,c)+boot(fx,fy+6,Math.sin(p)>0?18*Math.sin(p):0)};
  const f=-24-lift;
  let m=`<ellipse cx="230" cy="4" rx="370" ry="18" fill="#0b3a30" opacity=".22"/>`+leg(ph+Math.PI,'#1b333c')+
   G(torso({hand:[122,-62-bob],far:[130,-56-bob],smile:1.2,lean:4}),hip[0],hip[1])+leg(ph,'#24404a')+
   L([[176,-150],[66,-292]],16,C.ink)+L([[48,-300],[84,-286]],18,C.ink)+
   R(276,-560,24,540,C.ink,4)+R(304,-520-lift*.5,14,480,'#36534e',3)+R(312,f-110,20,122,C.ink)+load(336,f)+P(`M312 ${f-4}h262l14 8v6h-276z`,C.ink)+
   P('M140 -44V-190Q140 -232 182 -232H276V-44Z',C.or)+P('M140 -44V-96H276V-44Z',C.or2)+R(166,-204,70,34,C.green,8)+O(184,-187,7,C.lime)+
   R(280,-34,270,14,C.ink,4)+wheel(180,-30,30,t*700)+wheel(520,-17,17,t*1200);
  s+=G(m,x,gy,k);
  return s+lesson('Styr *stableren*',4,t,C.green,C.green,C.lime)}

/* ---------- 10.3–12.3: prøven ---------- */
function exam(t){
  const k=.95,gy=1375,x=mix(-900,45,eo(t/.75)),low=90*(1-eio((t-.7)/.35)),done=t>1.05,j=done?Math.exp(-(t-1.05)*8)*Math.sin((t-1.05)*30)*8:0;
  const up=eo((t-1.2)/.25);
  let s=wh(120+x*.1,{bg:'#17483f',b1:'#22594d',b2:'#3a7565',post:'#0d302a',gy})+floor(0,{lane:false,gy});
  s+=R(620,gy-6,250,16,done?C.lime:C.cream,4)+cone(585,gy+60)+cone(935,gy+60);
  s+=G(truck({lift:low-14,roll:x,bob:j,beacon:done?blinkOn(t):0,drv:{smile:done?1.6:.3,hand:[mix(150,138,up),mix(-78,-200,up)],blink:t>1.6&&t<1.72}}),x,gy,k);
  if(done){const a=(t-1.05)/.45;if(a<1)s+=`<rect x="${600-40*a}" y="${gy-225-40*a}" width="${290+80*a}" height="${246+40*a}" rx="20" fill="none" stroke="${C.lime}" stroke-width="${12*(1-a)}"/>`}
  const chip=(x,lab,t0,w)=>{const p=back((t-t0)/.3);return p<=0?'':G(R(0,0,w,92,'#0a2723',46)+R(0,0,w,92,'none',46,`stroke="${C.mid}" stroke-width="3"`)+small(lab,96,60,C.cream,42)+O(47,46,28,'#1e554e')+tick(47,46,30,(t-(lab[0]==='T'?.72:1.05))/.3),x,640+(1-p)*40,1,0,`opacity="${cl(p)}"`)};
  return cam(s,1+.03*t,740,1200)+head(['Slut af med','*en prøve*'],t,{size:172,y:404,t0:0})+chip(66,'Teoretisk',.2,320)+chip(402,'Praktisk',.3,300)}

/* ---------- 12.2–15: porten ---------- */
function gate(t){
  const H=1330,p=bounce(t/.62),y=-H*(1-p);let g=R(0,0,1080,H,C.lime);
  for(let i=0;i<19;i++)g+=R(0,i*70,1080,5,'#c9e45c')+R(0,i*70+5,1080,4,'#effea8');
  g+=R(0,H-34,1080,34,C.green)+R(480,H-26,120,18,C.lime,9);
  const it=['7 dage med teori og praksis','Ingen erfaring med truck krævet','Hold flere steder i landet'];
  g+=small('Truckcertifikat B hos DEKRA',68,340,C.green,44)+
   `<text x="60" y="560" fill="${C.green}" style="${F(262)}">Find dit</text><text x="60" y="790" fill="${C.green}" style="${F(262)}">hold</text>`;
  let s=G(g,0,y);
  it.forEach((q,i)=>{const p=eo((t-.62-i*.13)/.3);if(p>0)s+=G(tick(92,-14,26,(t-.62-i*.13)/.35,C.green,C.lime)+small(q,140,0,C.green,48),(1-p)*-60,900+i*78,1,0,`opacity="${p.toFixed(2)}"`)});
  const q=back((t-1.1)/.35),by=t>1.4?Math.abs(Math.sin((t-1.4)*Math.PI*1.25))*16:0;
  if(q>0)s+=G(O(0,0,92,C.green)+L([[0,-40],[0,36]],15,C.lime)+L([[-32,6],[0,38],[32,6]],15,C.lime),900,690+by,q);
  s+=small('Konceptforslag af Sinan Polat',70,1222,C.green,30,.75*eo((t-1.1)/.4),500);
  return s}
function end(t){
  let s=t<.62?exam(2+t*.4):R(0,0,1080,1920,C.green);
  const fl=eo((t-.05)/.5);
  s+=G(R(0,1330,1080,600,'#0d302a')+R(0,1835,1080,120,'#174a40')+`<path d="M0 1868h1080v52H0z" fill="url(#hatch)" opacity=".7"/>`,0,(1-fl)*620);
  s+=gate(t);
  const x=mix(-1000,110,eo((t-.2)/.95)),w=t>1.45?Math.sin((t-1.45)*13)*26*(1-cl((t-2.5)/.3)):0,up=eo((t-1.35)/.2);
  s+=G(truck({roll:x,ld:true,beacon:blinkOn(t*1.2),drv:{smile:1.5,hand:[mix(150,128+w*.7,up),mix(-78,-206,up)],blink:(t>1.9&&t<2.02)}}),x,1850,.84);
  return s}

/* skråt advarselsbånd som klip */
function wipe(p){if(p<=0||p>=1)return'';const x=mix(-1900,1500,p);return `<path d="M${x} 0H${x+1500}L${x+1100} 1920H${x-400}Z" fill="url(#hz)"/>`}
const defs=`<defs><linearGradient id="shade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.dark}" stop-opacity=".97"/><stop offset=".58" stop-color="${C.dark}" stop-opacity=".82"/><stop offset="1" stop-color="${C.dark}" stop-opacity="0"/></linearGradient>
<linearGradient id="floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#93cbad"/><stop offset="1" stop-color="#69a187"/></linearGradient>
<radialGradient id="glow"><stop offset="0" stop-color="#fff6cf"/><stop offset=".35" stop-color="#ffb448" stop-opacity=".6"/><stop offset="1" stop-color="#ffb448" stop-opacity="0"/></radialGradient>
<radialGradient id="spot" cx=".68" cy=".62" r=".6"><stop offset="0" stop-color="#2b6c5e"/><stop offset="1" stop-color="#0f332d" stop-opacity="0"/></radialGradient>
<linearGradient id="beam"><stop offset="0" stop-color="#fff3c4" stop-opacity=".75"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/></linearGradient>
<pattern id="hatch" width="76" height="76" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0h38v76H0z" fill="${C.lime}"/><path d="M38 0h38v76H38z" fill="${C.green}"/></pattern>
<pattern id="hz" width="300" height="300" patternUnits="userSpaceOnUse" patternTransform="rotate(-24)"><path d="M0 0h150v300H0z" fill="${C.lime}"/><path d="M150 0h150v300H150z" fill="${C.green}"/></pattern></defs>`;
let svg,layer;
function frame(t,v){uid=0;let s;
  if(t<3)s=(v?openB:openA)(t);
  else if(t<4.5)s=seven(t-3);
  else if(t<6)s=check(t-4.5);
  else if(t<7.25)s=drive(t-6);
  else if(t<8.75)s=goods(t-7.25);
  else if(t<10)s=stacker(t-8.75);
  else if(t<12)s=exam(t-10);
  else s=end(t-12);
  if(!v&&t<3){const w=(t-2.5)/.49;if(w>.56)s=seven(0);s+=wipe(w)}
  layer.innerHTML=s}
window.Film={truck,torso,defs,init(el){svg=el;svg.setAttribute('viewBox','0 0 1080 1920');svg.innerHTML=defs+'<text style="visibility:hidden"></text><g></g>';probe=svg.querySelector('text');layer=svg.lastElementChild},frame,length:15};
})();
