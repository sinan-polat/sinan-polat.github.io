'use strict';
const $=s=>document.querySelector(s), main=$('main'), dialog=$('dialog');
const paths={
 bag:'M4 8h16l1 13H3L4 8Zm5 2V6a3 3 0 0 1 6 0v4',
 book:'M12 6Q8 3 2 5v15q6-2 10 1 4-3 10-1V5q-6-2-10 1v15',
 save:'M6 3h12v18l-6-4-6 4z',tick:'M5 12l4 4L19 6',back:'M19 12H5m7-7-7 7 7 7',next:'M5 12h14m-7-7 7 7-7 7',
 bell:'M9 19a3 3 0 0 0 6 0M5 10a7 7 0 0 1 14 0c0 6 2 5 2 7H3c0-2 2-1 2-7',
 clock:'M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20M12 6v6l4 2',
 reset:'M3 4v6h6M3 10a9 9 0 1 1 1 7',
 minus:'M5 12h14',plus:'M5 12h14m-7-7v14'
};
const icon=k=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[k]}"/></svg>`;
const btn=(a,k,title,extra='')=>`<button class="icon ${k}" data-act="${a}" aria-label="${title}" title="${title}" ${extra}>${icon(k)}</button>`;
const action=(a,t,c='primary')=>`<button class="${c}" data-act="${a}">${t}</button>`;
const items=['Surdejsbrød','Tomater','Gulerødder','Salatblade'],qty=['4 skiver','4 stk.','2 stk.','1 håndfuld'];
const recipes=[
 {name:'Brødsalat med tomater',photo:'salad',time:15,base:[0,1],extra:[[1,'spsk. olivenolie'],[1,'tsk. eddike'],[4,'basilikumblade']],steps:[['Rist brødet','Skær brødet i grove tern. Rist dem i halvdelen af olien på en pande, til kanterne er gyldne.'],['Gør tomaterne klar','Skær tomaterne i både. Vend dem med eddike, resten af olien og lidt salt. Lad dem trække i fem minutter.'],['Vend salaten','Vend brødtern og basilikum i tomaterne lige inden servering.']]},
 {name:'Tomattoast med hummus',photo:'toast',time:10,base:[0,1],extra:[[2,'spsk. hummus'],[1,'tsk. olivenolie']],steps:[['Rist brødet','Rist skiverne på begge sider, til de er sprøde.'],['Skær tomaterne','Skær tomaterne i små stykker. Vend dem med olivenolie og lidt salt.'],['Anret toasten','Smør hummus på brødet og fordel tomaterne ovenpå.']]},
 {name:'Kikærter med sprødt grønt',photo:'bowl',time:20,base:[2,3],extra:[[120,'g kogte kikærter'],[2,'spsk. yoghurt'],[1,'tsk. citronsaft']],steps:[['Rist kikærterne','Lad kikærterne dryppe af. Rist dem på en varm pande med lidt olie og salt i otte minutter.'],['Klargør det grønne','Skyl salatbladene, og riv gulerødderne på den grove side af rivejernet.'],['Saml skålen','Rør yoghurt med citronsaft. Kom salat og gulerod i en skål, og top med kikærter og dressing.']]}
];
const key='sinan.minpose.v2';
let saved=[];
try{saved=JSON.parse(localStorage.getItem(key)||'[]').filter(i=>Number.isInteger(i)&&recipes[i])}catch{}
let started=false;
let chosen=[0,1,2,3],used=[],marked=[],view='bag',tab='bag',id=0,servings=2,step=0,reminder=0,timer,toastTimer,scroll=0;
const clock=d=>new Date(d).toLocaleTimeString('da-DK',{hour:'2-digit',minute:'2-digit',hour12:false});
function notify(t,duration=2300){clearTimeout(toastTimer);$('#notice').textContent=t;toastTimer=setTimeout(()=>$('#notice').textContent='',duration)}
const fav=i=>btn('save:'+i,'save',saved.includes(i)?'Fjern fra gemte':'Gem opskrift',`aria-pressed="${saved.includes(i)}"`);
const bell=()=>btn('alarm','bell',reminder?'Skift påmindelse':'Påmindelse');
const start=()=>window.top===self?`<a href="../" class="icon" aria-label="Tilbage til casen">${icon('back')}</a>`:btn('restart','reset','Start forfra');
const bar=(title,left='',right='')=>`<header>${left}<strong>${title}</strong>${right}</header>`;
const rows=(list,indices)=>indices.map(i=>`<button class="food" aria-pressed="${list.includes(i)}" data-act="toggle:${i}"><i>${icon('tick')}</i>${items[i]}<small>${qty[i]}</small></button>`).join('');
const match=r=>r.base.filter(i=>chosen.includes(i)).length;
const matches=()=>recipes.map((_,i)=>i).filter(i=>match(recipes[i])).sort((a,b)=>match(recipes[b])-match(recipes[a]));
const meta=r=>`<div class="meta">${icon('clock')} ${r.time} min · ${match(r)} af ${r.base.length} råvarer valgt fra posen</div>`;
const cover=r=>`<img class="cover" src="../${r.photo}.webp" alt="${r.name}">`;
const cta=()=>view==='feedback'?'Bekræft valg':chosen.length?'Se '+matches().length+(matches().length===1?' opskrift':' opskrifter'):'Vælg en råvare';
function list(ids){return ids.map(i=>{
 const r=recipes[i];
 return `<article class="recipe"><button data-act="open:${i}"><img src="../${r.photo}.webp" alt=""><h2>${r.name}</h2>${meta(r)}</button>${fav(i)}</article>`
}).join('')}
function render(next,position=0){
 view=next;
 if(['bag','book','saved'].includes(view))tab=view;
 $('nav').innerHTML=[['bag','bag','Min pose'],['book','book','Opskrifter'],['saved','save','Gemte']].map(([a,k,t])=>`<button data-act="${a}" ${a===tab?'aria-current="page"':''}>${icon(k)}${t}</button>`).join('');
 const r=recipes[id],back=btn('back','back','Tilbage');
 let html='';
 if(view==='bag'){
 const remaining=items.map((_,i)=>i).filter(i=>!used.includes(i));
 html=`<div class="hero"><div class="tools">${start()}${bell()}</div><div><h1>Min pose</h1><p>Eksempelpose · ${remaining.length} af 4 varer tilbage</p></div></div><div class="content">${remaining.length?`<h2>Hvad vil du bruge?</h2><p>Vælg de råvarer, du har lyst til i dag.</p>${rows(chosen,remaining)}<button class="primary" data-act="book" ${chosen.length?'':'disabled'}>${cta()}</button>`:'<h2>Du fik brugt hele posen</h2><p>Du kan stadig finde dine favoritter under Gemte.</p>'}${window.top===self||!remaining.length?action('restart','Start forfra','text center'):action('alarm',reminder?'Skift påmindelse':'Mind mig om det','text center')}</div>`
 }else if(view==='book'||view==='saved'){
 const isBook=view==='book',ids=isBook?matches():saved;
 html=bar(isBook?'Opskrifter':'Gemte',isBook?btn('bag','back','Min pose'):'',bell())+`<div class="content">${ids.length?(isBook?`<p>Forslag til ${chosen.map(i=>items[i].toLowerCase()).join(', ')}. De bedste match vises først.</p>`:'')+list(ids):isBook?'<h2>Vælg noget fra posen</h2><p>Så finder vi opskrifter med det, du har.</p>'+action('bag','Gå til min pose'):'<h2>Ingen gemte opskrifter endnu</h2><p>Tryk på bogmærket ved en opskrift for at gemme den her på enheden.</p>'+action('book','Find opskrifter')}</div>`
 }else if(view==='detail'){
 html=bar('Opskrift',back,fav(id))+cover(r)+`<div class="content"><h1>${r.name}</h1>${meta(r)}${action('cook',(step?'Fortsæt madlavning ':'Start madlavning ')+icon('next'))}${action('alarm',icon('bell')+(reminder?'Påmindelse kl. '+clock(reminder):'Mind mig om det'),'text center')}<div class="row"><h3>Ingredienser</h3><div class="count">${btn('less','minus','Færre personer',servings===1?'disabled':'')}<span id="servings" aria-live="polite"></span>${btn('more','plus','Flere personer',servings===6?'disabled':'')}</div></div><div id="ingredients"></div><p>Brug også lidt salt${id===2?' og olie':''}.</p></div>`
 }else if(view==='cook'){
 html=bar('Trin '+(step+1)+' af 3',back)+cover(r)+`<div class="content cooking"><div class="progress">${r.steps.map((_,i)=>`<i class="${i<=step?'done':''}"></i>`).join('')}</div><h1>${r.steps[step][0]}</h1><p>${r.steps[step][1]}</p>${action('next',step===2?'Færdig '+icon('tick'):'Næste trin '+icon('next'))}${action('ingredients','Se ingredienser','text center')}</div>`
 }else if(view==='feedback'){
 html=bar('Min pose',back)+`<div class="content"><h1>Hvad fik du brugt?</h1><p>Markér de varer, du har brugt op. Resten bliver i posen til næste gang.</p>${rows(marked,r.base.filter(i=>chosen.includes(i)))}<button data-act="finish" class="primary" disabled>Bekræft valg</button>${action('bag','Spring over','text center')}</div>`
 }
 main.innerHTML=html;
 if(view==='detail')quantities();
 if(reminder)main.querySelector('.bell')?.classList.add('on');
 main.scrollTop=position;
 main.classList.remove('enter');void main.offsetWidth;main.classList.add('enter');
 if(started)main.focus({preventScroll:true});started=true;
}
function quantities(){
 $('#servings').textContent=servings+' pers.';
 $('.minus').disabled=servings===1;$('.plus').disabled=servings===6;
 const r=recipes[id];
 const line=(t,tag='')=>`<div class="ingredient">${t}<small>${tag}</small></div>`;
 $('#ingredients').innerHTML=r.base.map(i=>line([servings*2+' skiver brød',servings*2+' tomater',servings+(servings===1?' gulerod':' gulerødder'),(servings*.5).toLocaleString('da')+(servings>2?' håndfulde salat':' håndfuld salat')][i],chosen.includes(i)?'Fra posen':'Skal tilføjes')).join('')+r.extra.map(([n,t])=>line(n*servings+' '+t)).join('')
}
function modal(title,body){dialog.innerHTML='<h2 id="modal">'+title+'</h2>'+body+action('close','Luk','text center');dialog.showModal()}
function schedule(time){
 clearTimeout(timer);reminder=time;dialog.close();main.querySelector('.bell')?.classList.toggle('on',!!time);
 if(view==='bag'&&main.querySelector('.text[data-act=alarm]'))main.querySelector('.text[data-act=alarm]').textContent=time?'Skift påmindelse':'Mind mig om det';
 if(view==='detail')$('[data-act=alarm]').innerHTML=icon('bell')+(time?'Påmindelse kl. '+clock(time):'Mind mig om det');
 if(!time){notify('Påmindelsen er fjernet');return}
 notify('Påmindelse sat til kl. '+clock(time));
 timer=setTimeout(()=>{schedule(0);notify('Husk din pose. Hvad vil du lave i dag?',9000)},time-Date.now())
}
function toggle(arr,i){if(arr.includes(i))arr.splice(arr.indexOf(i),1);else arr.push(i)}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-act]');if(!b)return;
 const [a,v]=b.dataset.act.split(':'),i=Number(v);
 switch(a){
 case 'toggle':{
 const arr=view==='feedback'?marked:chosen;toggle(arr,i);b.setAttribute('aria-pressed',arr.includes(i));$('.primary').disabled=!arr.length;$('.primary').textContent=cta();break}
 case 'save':{
 toggle(saved,i);let msg=saved.includes(i)?'Opskriften er gemt':'Fjernet fra gemte';
 try{localStorage.setItem(key,JSON.stringify(saved))}catch{msg+=' · kun i denne visning'}
 if(view==='saved')render('saved',main.scrollTop);else{b.setAttribute('aria-pressed',saved.includes(i));b.title=saved.includes(i)?'Fjern fra gemte':'Gem opskrift';b.setAttribute('aria-label',b.title)}
 notify(msg);break}
 case 'ingredients':render('detail');$('#ingredients').scrollIntoView({block:'center'});break;
 case 'open':scroll=main.scrollTop;id=i;step=0;servings=2;render('detail');break;
 case 'less':case 'more':servings+=a==='less'?-1:1;quantities();break;
 case 'back':if(view==='cook'&&step>0){step--;render('cook')}else if(view==='cook')render('detail');else if(view==='feedback')render('cook');else render(tab,scroll);break;
 case 'next':if(step<2){step++;render('cook')}else if(!match(recipes[id]))render('bag');else{marked=[];render('feedback')}break;
 case 'finish':used.push(...marked);chosen=items.map((_,i)=>i).filter(i=>!used.includes(i));render('bag');notify('Du har brugt '+used.length+' af 4 varer.');break;
 case 'alarm':modal('Påmindelse','<p>Påmindelsen vises kun her, mens prototypen er åben. Vælg et tidspunkt i dag eller inden for det næste døgn.</p><label>Klokkeslæt<input type="time" required></label><p id="error" role="alert"></p>'+action('schedule','Gem tidspunkt')+action('demo','Prøv om 10 sekunder','secondary')+(reminder?action('cancel','Fjern påmindelse kl. '+clock(reminder),'text center'):''));break;
 case 'schedule':{
 const input=$('input');if(!input.reportValidity())return;
 const [h,m]=input.value.split(':').map(Number),date=new Date();date.setHours(h,m,0,0);
 if(date.getTime()<=Date.now()){date.setDate(date.getDate()+1)}
 schedule(+date);if(date.getDate()!==new Date().getDate())notify('I morgen kl. '+clock(date));break}
 case 'demo':schedule(Date.now()+10000);break;
 case 'cancel':schedule(0);break;
 case 'close':dialog.close();break;
 case 'restart':modal('Start forfra?','<p>Posen fyldes igen, og påmindelsen fjernes. Du beholder dine gemte opskrifter.</p>'+action('reset','Fyld posen igen'));break;
 case 'reset':chosen=[0,1,2,3];used=[];dialog.close();clearTimeout(timer);reminder=0;notify('Posen er fyldt igen');render('bag');break;
 default:render(a)
 }
});
render('bag');
