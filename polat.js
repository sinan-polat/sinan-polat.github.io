(()=>{
const el=(tag,text)=>{const a=document.createElement(tag);a.textContent=text;return a}
const ref=document.querySelector('#citater')
if(ref){
 const section=el('section','');section.className='sec cv1'
 section.append(el('h2','Anbefalinger'))
 ref.closest('section').after(section);section.append(ref)
 for(const x of window.anbefalinger.filter(x=>x.tekst.trim())){
 const q=el('blockquote','»'+x.tekst+'«');q.append(el('cite',x.navn+', '+x.rolle));ref.append(q)
 }
}
const filter=document.querySelector('#filter')
if(filter){
 const gallery=document.querySelector('.gallery')
 for(const p of [...window.nyeProjekter].reverse()){
 const a=el('a','');a.className='pj';a.href="../"+p.link.replace(/^\//,"").replace(/\/$/,"/index.html");a.dataset.fag=p.fag
 const st=el('span','');st.className='st s-lydo';const img=new Image();img.src="../"+p.billede.replace(/^\//,"");img.alt='';st.append(img)
 const tx=el('span','');tx.className='tx';let k=el('span',p.type);k.className='kind';tx.append(el('h2',p.titel),k,el('p',p.tekst));a.append(st,tx);gallery.prepend(a)
 }
 const extra=document.querySelector('#flere')
// Hvert udvalg kan åbnes direkte, deles og udskrives. Et projekt kan have flere roller.
 const groups=[
   {id:'alle',name:'Alle',text:'Jeg undersøger, hvor en opgave går i stå, og bygger en løsning, som brugere kan prøve. Her kan du vælge de dele af mit arbejde, der er mest relevante for dig.',link:'test',cta:'Se en brugertest'},
   {id:'ux',name:'UX og research',items:['valg','procad','too-good-to-go'],fag:'Web',
    text:'Jeg undersøger, hvad brugerne prøver at gøre, og hvor de bliver i tvivl. På Valg.dk fik en pilottest mig til at skille sammenligning af steder fra sammenligning af år.',link:'test',cta:'Se designet før og efter'},
   {id:'analyse',name:'Forretningsanalyse',items:['procad','dekra'],
    text:'Hvornår er en ændring en forbedring? For ProCAD ville jeg måle, hvor mange henvendelser der kan blive til et tilbud. I mit DEKRA-koncept sammenligner jeg prisen pr. tilmelding.',link:'analyse',cta:'Prøv min beregning for ProCAD'},
   {id:'udvikling',name:'Udvikling',items:['valg','procad','danmark','lydo','too-good-to-go','folk'],fag:'Web',
    text:'Jeg omsætter skitser til prototyper med hjælp fra AI. Så kan vi afprøve et valg, en formular eller en datavisning i browseren, før en løsning sættes i drift.',link:'valgdata',cta:'Byg en figur med kommunetal'},
   {id:'kommunikation',name:'Grafik og indhold',items:['folk','tryk','danmark','nyhedsbreve'],fag:'Grafik',
    text:'Hos KOMBIT formidler jeg fagligt stof til kommunerne. Her kan du se, hvordan et spørgsmål bliver til en kampagne, en plakat eller en konkret opgave til et møde.',link:'cases/folkemoedet/index.html#kampagne',cta:'Prøv min grafikskabelon'},
   {id:'film',name:'Film',items:['hika','lydo','dekra'],fag:'Film',
    text:'Jeg arbejder med samspillet mellem billede, tekst og lyd. I de korte annonceformater skal man også kunne forstå pointen på en telefon med lyden slået fra.',link:'motion/index.html',cta:'Se film og motion'}
 ];
 const items=[...gallery.children,...extra.querySelectorAll('li')];
 const key=item=>item.id||item.querySelector('a')?.pathname.replace(/index\.html$/,'').split('/').filter(Boolean).pop();
 const tags=new Set(groups.map(g=>g.fag));
 for(const item of items){
   const f=item.dataset.fag;
   if(f&&!tags.has(f)){
     tags.add(f);groups.push({name:f,id:'fag-'+groups.length,items:[],fag:f,text:'Projekter inden for '+f+'.'});
   }
 }
 const intro=el('div','');intro.className='fokus-intro';
 const copy=el('button','Kopiér link'), print=el('button','Udskriv udvalg');
 const msg=el('span','');msg.setAttribute('role','status');
 const info=el('div',''), description=el('p',''), cta=el('a','');cta.className='link';
 const actions=el('div',''); actions.className='fokus-actions';
 const sheet=el('section','');sheet.className='ark';
 const fallback=el('input','');fallback.readOnly=true;fallback.hidden=true;fallback.setAttribute('aria-label','Link til udvalg');
 actions.append(copy,print,msg,fallback);info.append(description,cta);intro.append(info,actions);
 filter.after(intro);extra.after(sheet);
 const illustrations={
   valg:'img/s/valg-1400.webp',procad:'img/s/procad-1400.webp',folk:'img/s/kuber-1400.webp',tryk:'img/s/flis-1400.webp',
   hika:'img/p/hika-plakat.webp',lydo:'img/p/lydo-by.webp',danmark:'img/s/dk-1400.webp',
   'too-good-to-go':'img/p/tgtg-opskrifter.webp',dekra:'cases/dekra/truck.svg',nyhedsbreve:'cases/nyhedsbreve/learnmark-horsens.webp'
 };
 const titles={
   valg:'Bachelorprojekt med KOMBIT',procad:'Kundeprojekt · testversion',folk:'Kampagnekoncept for KOMBIT',tryk:'Grafik hos KOMBIT og egne koncepter',
   hika:'Film og plakat',lydo:'Selvvalgt koncept',danmark:'Eget koncept ud fra KOMBIT-plakat',
   'too-good-to-go':'Studieprojekt',dekra:'Selvvalgt koncept',nyhedsbreve:'Egne koncepter'
 };
 const evidence={
   valg:'Jeg ændrede sammenligningen efter en pilottest. En opgave krævede hjælp og 21 klik. De næste to deltagere klarede den selv med 5 og 3 klik.',
   procad:'En smed kan begynde med et foto. Jeg designede vejen fra skitse til tilbud og foreslår at måle, om tegneren kan give en pris uden at bede om flere oplysninger.',
   dekra:'To åbningsscener og et mailforløb. Med et regneeksempel viser jeg, hvordan den billigste annonce pr. klik kan blive den dyreste pr. tilmelding.',
   'too-good-to-go':'Jeg undersøgte, hvad der sker efter afhentning. I prototypen vælger man de råvarer, man har fået. Opskrifterne, der bruger flest af dem, vises først.',
   nyhedsbreve:'Hvad har modtageren brug for at vide? Tre eksempler på emnelinje, indhold og rækkefølge til undervisere, økonomifolk og pendlere.'
 };
 function printSheet(group,visible){
   // Kun links til den offentlige portefølje i udskriften, også ved lokal visning.
   const host='https://portfolio.sinanp.dk/';
   sheet.replaceChildren();
   sheet.className='ark '+(visible.length<5?'kort-ark':visible.length<8?'mellem-ark':'langt-ark');
   const top=el('header','');top.append(el('b','Sinan Polat'),el('span','UX/UI · Brugerresearch · Udvikling'));sheet.append(top);
   sheet.append(el('h1',group===groups[0]?'Udvalgte projekter':group.name),
     el('p',group===groups[0]?'Jeg undersøger, hvor brugere går i stå, og bygger prototyper, så vi kan afprøve en anden vej. Her er mit arbejde med digitale løsninger og kommunikation.':group.text));
   for(const item of visible){
     const project=key(item), link=item.matches('a')?item:item.querySelector('a');
     const a=el('a',''), part=el('div','');
     const target=new URL(link.getAttribute('href'),host+'cases/');
     if(target.origin===new URL(host).origin)a.href=target.href;
     const src=illustrations[project];
     if(src&&visible.length<8){
       const picture=new Image();picture.src='../'+src;picture.alt='';a.append(picture);
     }
     if(visible.length<8)part.append(el('small',titles[project]||item.querySelector('.kind')?.textContent||'Projekt'));
     const focusCopy=group.id==='udvikling'&&{
       valg:'I mit interaktive eksempel kan man skifte mellem 98 kommuner og hente fem valgår som figur eller regneark.',
       procad:'En 3D-model skifter mellem tegning, flad plade og færdigt beslag. Brugeren kan selv ændre bukkevinklen.',
       folk:'I en selvstændig skabelon kan du ændre tekst og farve og hente det samme motiv i tre forskellige formater.'
     }[project];
     part.append(el('h2',item.querySelector('h2,b').textContent),el('p',focusCopy||visible.length<8&&evidence[project]||item.querySelector('.tx p,.row span').textContent));
     a.append(part);sheet.append(a);
   }
   const contact=el('footer',''), home=el('a','portfolio.sinanp.dk');
   home.href=host;contact.append(el('b','Sinan Polat'),el('span','sinanp2020@hotmail.com'),el('span','50 58 42 45'),home);
   sheet.append(contact);
 }
 const choices=groups.map(g=>{
   const b=el('button',g.name);b.type='button';b.onclick=()=>choose(g,true);filter.append(b);return b;
 });
 function choose(group,persist=false){
   const all=group===groups[0];
   choices.forEach((b,i)=>b.setAttribute('aria-pressed',String(groups[i]===group)));
   for(const item of items)item.hidden=!(all||group.items.includes(key(item))||group.fag&&group.fag===item.dataset.fag);
   extra.hidden=!extra.querySelector('li:not([hidden])');
   extra.querySelector('h2').textContent=gallery.querySelector('.pj:not([hidden])')?'Flere projekter':'Projekter i udvalget';
   gallery.hidden=!gallery.querySelector('.pj:not([hidden])');
   fallback.hidden=true;
   const count=items.filter(x=>!x.hidden).length;
   msg.textContent=count===1?'1 projekt':count+' projekter';
   description.textContent=group.text;
   cta.hidden=!group.link;cta.textContent=group.cta||'';
   cta.href='../'+(group.link?.includes('/')?group.link:'index.html#'+(group.link||'proever'));
   printSheet(group,items.filter(x=>!x.hidden));
   gallery.classList.toggle('en-case',gallery.querySelectorAll('.pj:not([hidden])').length===1);
   const dekra=extra.querySelector('a[href*="/dekra/"]');
   if(dekra){
     dekra.href='../cases/dekra/index.html'+(group.id==='analyse'?'#test':'');
     dekra.querySelector('span').textContent=group.id==='analyse'?'Hvilken annonce giver lavest pris pr. tilmelding?':'Annoncevideo i to versioner og et mailforløb';
   }
   document.title=(all?'Projekter':group.name)+' – Sinan Polat';
   if(persist){
     const u=new URL(location.href);u.hash='';
     if(all)u.searchParams.delete('fokus');else u.searchParams.set('fokus',group.id);
     try{history.replaceState(history.state,'',u.href);}catch{}
   }
 }
 function restore(){
   const id=new URL(location.href).searchParams.get('fokus');
   const group=groups.find(g=>g.id===id)||groups[0];
   choose(group);
 }
 copy.onclick=async()=>{
   const address=new URL(location.href);address.search='';address.hash='';
   const active=groups[choices.findIndex(b=>b.getAttribute('aria-pressed')==='true')];
   if(active!==groups[0])address.searchParams.set('fokus',active.id);
   try{await navigator.clipboard.writeText(address.href);msg.textContent='Link kopieret';}
   catch{fallback.value=address.href;fallback.hidden=false;fallback.focus();fallback.select();msg.textContent='Kopiér linket i feltet';}
 };
 print.onclick=async()=>{
   await Promise.all([...sheet.querySelectorAll('img')].map(img=>img.decode().catch(()=>{})));
   window.print();
 };
 window.addEventListener('popstate',restore);restore();

}
const pics=[...document.querySelectorAll('main .fig img,main .trin img,main .pair img')].filter(i=>!i.closest('a,button')&&i.alt)
if(pics.length){
 const d=el('dialog','');d.id='detail';d.setAttribute('aria-label','Billedvisning')
 const top=el('header',''),label=el('p',''),close=el('button','Luk'),prev=el('button','←'),next=el('button','→'),image=new Image()
 prev.setAttribute('aria-label','Forrige billede');next.setAttribute('aria-label','Næste billede');label.setAttribute('aria-live','polite')
 top.append(label,prev,next,close);d.append(top,image);document.body.append(d)
 let n=0,list=pics
 function show(i){d.classList.remove('enlarged');n=(i+list.length)%list.length;image.src=list[n].src;image.alt=list[n].alt;label.textContent=(n+1)+' / '+list.length+' · '+image.alt;prev.hidden=next.hidden=list.length===1}
 function open(i){show(i);d.showModal();close.focus()}
 pics.forEach((img,i)=>{img.tabIndex=0;img.setAttribute('role','button');img.setAttribute('aria-label','Forstør '+img.alt);img.classList.add('zoomable');img.onclick=()=>{list=pics;open(i)};img.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();img.click()}}})
 image.title='Tryk for at zoome'
 image.tabIndex=0;image.setAttribute('role','button')
 const frame=el('div','');frame.className='frame';d.append(frame);frame.append(image)
 image.onclick=()=>{d.classList.toggle('enlarged');frame.scrollTo(0,0)}
 image.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();image.click()}}
 next.onclick=()=>show(n+1);prev.onclick=()=>show(n-1);close.onclick=()=>d.close()
 d.onkeydown=e=>{if(e.key==='ArrowRight')next.click();if(e.key==='ArrowLeft')prev.click()}
 d.onclick=e=>{if(e.target===d)d.close()}
 const demo=document.querySelector('[data-demo]')
 if(demo)demo.onclick=()=>{list=pics.filter(i=>/valg-(forside|sammenlign|storskaerm)\.webp/.test(i.src));open(0)}
}
})()
