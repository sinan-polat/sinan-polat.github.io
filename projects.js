(() => {
'use strict';
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],by=id=>document.getElementById(id);
function choose(a,b,v){by(a).setAttribute('aria-pressed',String(v));by(b).setAttribute('aria-pressed',String(!v))}
function model(svg,angle,id){
const a=angle*Math.PI/180,cp=Math.cos(a),sp=Math.sin(a);
function xy(x,y,z){return [203+x*1.03-y*.87,178+x*.44+y*.52-z*1.04]}
const at=(s,t)=>xy(s>=0?s:s*cp,t,s>=0?0:-s*sp);
const curve=pts=>'M'+pts.map(([x,y])=>at(x,y).join(',')).join('L')+'Z';
const hole=(x,y,r)=>curve(Array.from({length:48},(_,i)=>[x+r*Math.cos(i*Math.PI/24),y+r*Math.sin(i*Math.PI/24)]));
const panel=(coords,holes,g)=>{const d=curve(coords)+holes.map(h=>hole(...h)).join('');return '<path d="'+d+'" fill="#535c68" fill-rule="evenodd" transform="translate(0 5)"/><path d="'+d+'" fill="url(#'+g+id+')" stroke="#67727d" stroke-width=".85" fill-rule="evenodd"/>'}
svg.innerHTML='<defs><linearGradient id="top'+id+'" x2=".95" y2=".3"><stop stop-color="#98a2ad"/><stop offset=".48" stop-color="#f8fafc"/><stop offset="1" stop-color="#abb4bd"/></linearGradient><linearGradient id="back'+id+'" x1="0" x2="1" y2=".9"><stop stop-color="#f2f5fa"/><stop offset=".36" stop-color="#b0bdc9"/><stop offset="1" stop-color="#717d8c"/></linearGradient></defs>'+panel([[-115,-56],[0,-56],[0,56],[-115,56]],[[-65,0,13]],'back')+panel([[0,-56],[156,-56],[156,56],[0,56]],[[114,-28,8],[114,28,8]],'top')+'<path d="M'+at(0,-56)+' L'+at(0,56)+'" stroke="#f68232" stroke-width="2.1" stroke-dasharray="6 3"/>';
}
if($('.tile svg')){model($('.tile svg'),90,1);
for(let i=0;i<58;i++){let el=document.createElement('i');el.style.height=(9+88*Math.abs(Math.sin(.41*i)*Math.cos(.16*i))*(1-i/74))+'%';$('.signal').append(el)}
}
if (!by('comparison')) return;
function compare(old){choose('before','after',old);by('comparison').classList.toggle('before',old);by('comparison').querySelector('img').alt=old?'Før. Ishøj kan kun sammenlignes med et andet område.':'Efter. Ishøj kan sammenlignes med samme kommune ved et tidligere valg.';by('state').textContent=old?'Før · Deltageren kunne kun sammenligne Ishøj med et andet område. Kort og liste delte pladsen.':'Efter pilottesten · To år står ved siden af hinanden. Eksempeldata fra designprocessen.'}
by('before').onclick=()=>compare(true);by('after').onclick=()=>compare(false);
let k=1;const texts=['Tag debatten med os · Seks emner på Folkemødet','Tillid · Kan vi stadig stole på offentlig it?','Drift · Hvad skal offentlig og privat kunne sammen i AI-alderen?','Data · Hvordan gør data og AI velfærden bedre?','Klima · Kan digitalisering drive den grønne omstilling?','Arbejdsliv · Hvordan holder vi på de dygtige medarbejdere?','Sikkerhed · Er lovgivningen klar til digitaliseringen?','Find os på Folkemødet · Kontakt og booking'];
function slide(n){k=(k+n+8)%8;all('#slides img').forEach((el,i)=>el.hidden=i!==k);by('folktext').textContent=texts[k];by('counter').textContent='0'+(k+1)+' / 08'}
by('prev').onclick=()=>slide(-1);by('next').onclick=()=>slide(1);
const dlg=$('.sp dialog');let pages=[],index=0,nameOf='';
function render(n){index=(n+pages.length)%pages.length;let item=pages[index].cloneNode(true);item.hidden=false;item.removeAttribute('id');item.querySelectorAll('img').forEach(im=>im.loading='eager');by('view').replaceChildren(item);by('modalName').textContent=nameOf+(pages.length>1?' · '+(index+1)+' / '+pages.length:'');by('back').hidden=by('forward').hidden=pages.length===1}
function show(list,title){pages=list;nameOf=title;render(0);dlg.showModal();by('close').focus()}
by('back').onclick=()=>render(index-1);by('forward').onclick=()=>render(index+1);by('close').onclick=()=>dlg.close();dlg.onkeydown=e=>{if(e.key==='ArrowRight')render(index+1);if(e.key==='ArrowLeft')render(index-1)};
by('expand').onclick=()=>show([by('comparison')],by('comparison').classList.contains('before')?'Før pilottesten':'Runde 10');
by('screen').onclick=()=>{let img=new Image();img.src='/work/procad/forside.jpg';img.alt='ProCAD med knappen Send fil – få fast pris og en model af et beslag';show([img],'ProCAD · Forside')};
function fold(){let v=+by('angle').value;model($('#procad svg'),v,2);$('output').value=v+'°';by('angle').setAttribute('aria-valuetext',v+' grader')}fold();by('angle').oninput=fold;
function cadMode(isModel){choose('mod','formDemo',isModel);by('foldDemo').hidden=!isModel;$('.quoteDemo').hidden=by('disclaimer').hidden=isModel}
by('mod').onclick=()=>cadMode(true);by('formDemo').onclick=()=>cadMode(false);
$('.options').onchange=e=>by('quoteHelp').textContent=e.target.parentNode.textContent==='Ved ikke'?'Med »Ved ikke« kan kunden gå videre uden at kende fagudtrykkene.':'Du har valgt '+e.target.parentNode.textContent.toLowerCase()+'. Der er stadig plads til at vise opgaven med et foto.';
})();
