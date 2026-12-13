(()=>{
const el=id=>document.getElementById(id);
let seconds=0,last=0,frame=0,version=0;
function draw(t){
 seconds=t;
 const ease=v=>.5-.5*Math.cos(Math.PI*Math.min(1,Math.max(0,v)));
 const steps=[['Klar til<br>lagerjob?',15.5,'7 DAGE · TEORI OG PRAKSIS'],['Truckcertifikat<br>på syv dage?',12.1,'7 DAGE · TEORI OG PRAKSIS'],['Fra teori<br>til praksis.',15.5,'DU ØVER DIG PÅ TRUCKEN'],['Afslut med en<br>certifikatprøve.',11.9,'7 DAGE · TEORI OG PRAKSIS'],['Find dit<br>hold.',16,'SE STED OG DATO  →']];
 const s=t<3?version:t<6.5?2:t<10?3:4;
 const [headline,size,stripe]=steps[s];
 if(el('headline').dataset.step!==String(s)){
 el('headline').dataset.step=s;el('headline').innerHTML=headline;el('headline').style.fontSize=size+'cqw';el('stripe').textContent=stripe;
 }
 const age=t-[0,0,3,6.5,10][s];
 el('headline').style.transform='translateY('+((1-ease(age/.4))*9)+'%)';
 el('vehicle').setAttribute('transform','translate('+(-34+46*ease(t/2.5)-32*ease((t-10)/3))+',0)');
 el('load').setAttribute('transform','translate(0,'+(-117*(ease((t-3)/3)-ease((t-7)/2.8)))+')');
 el('seek').value=t;el('clock').value='0:'+String(Math.floor(t)).padStart(2,'0')+' / 0:15';
}
function stop(){cancelAnimationFrame(frame);frame=0;el('play').textContent=seconds>=15?'Se igen':'Afspil'}
function tick(now){draw(Math.min(15,seconds+(now-last)/1000));last=now;if(seconds>=15)stop();else frame=requestAnimationFrame(tick)}
function play(){if(seconds>=15)draw(0);el('play').textContent='Pause';last=performance.now();frame=requestAnimationFrame(tick)}
el('play').onclick=()=>frame?stop():play();
el('seek').oninput=e=>{draw(+e.target.value);stop()};
function group(id,fn){
 const buttons=[...el(id).querySelectorAll('button')];
 buttons.forEach((b,i)=>{b.setAttribute('aria-pressed',String(!i));b.onclick=()=>{buttons.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));fn(i)}});
}
group('version',i=>{version=i;el('variant').textContent=i?'B åbner med kursets længde og det konkrete mål.':'A åbner med det, modtageren gerne vil opnå.';el('hook').textContent=i?'Truckcertifikat på syv dage?':'Klar til lagerjob?';draw(0);stop();el('ad').parentElement.scrollIntoView({block:'center'})});
[...el('shots').children].forEach((b,i)=>b.onclick=()=>{stop();draw([0,3,10][i]);el('play').focus({preventScroll:true});el('ad').scrollIntoView({block:'center'});play()});
const messages=[
['Dag 0 · Første mail','Hvad lærer du på syv dage?','På truckkurset kommer du fra teori til praktiske øvelser. Du øver dig i at håndtere gods og afslutter med en certifikatprøve. Hvor vil du helst tage kurset?','Se hold og datoer'],
['Dag 2 · Klik på holdlisten','Passer datoerne i din kalender?','Det kan kræve lidt planlægning at finde syv kursusdage. Prøv at sammenligne hold i to nærliggende byer. Måske passer nabobyens datoer bedre.','Sammenlign hold'],
['Dag 2 · Intet klik','Hvad sker der på øvelsespladsen?','På kurset får du mulighed for at arbejde med både gaffeltruck og selvkørende gaffelstabler. Læs om øvelserne og prøven, før du vælger et hold.','Læs om kurset'],
['Stop · Tilmeldt','Ingen salgsmail','Kursisten har allerede valgt et hold. En registreret tilmelding stopper kampagnen, også hvis personen har klikket i første mail. Praktisk kursusinformation hører til i et separat forløb.'],
['Stop · Afmeldt','Ingen flere kampagnemails','Et tilbagetrukket samtykke stopper udsendelsen. Tjek status igen lige inden hver planlagt mail.']];
function mail(i){const [day,title,body,cta]=messages[i];el('letter').innerHTML='<small>'+day+'</small><h3>'+title+'</h3><p>'+body+'</p>'+(cta?'<a class="mailLink" href="https://www.dekra.dk/amu-kurser/gaffeltruck">'+cta+' ↗</a>':'')}
function costs(){const n=+el('orders').value;el('qty').value=n;el('price').textContent=n?(3000/n).toLocaleString('da-DK',{maximumFractionDigits:2})+' kr. pr. tilmelding':'Ingen tilmeldinger';el('verdict').textContent=n>10?'B har færre klik, men en lavere pris pr. tilmelding.':n===10?'Prisen er ens, selv om A har fået flere klik.':n?'A giver den laveste pris pr. tilmelding.':'Prisen for B kan ikke beregnes uden tilmeldinger.'}
el('orders').oninput=costs;group('flow',mail);mail(0);draw(0);costs();
})();