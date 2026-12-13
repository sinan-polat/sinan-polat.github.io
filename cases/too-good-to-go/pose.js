/* Self-contained, voluntary nudges. No accounts, tracking or notification permissions. */
(() => {
  'use strict';
  const screen = document.querySelector('#bag-screen');
  const reminder = document.querySelector('#bag-reminder');
  const live = document.querySelector('#bag-live');
  const items = ['Brød', 'Tomat', 'Gulerod', 'Salat'];
  const words = ['ristet brød', 'tomat i tern', 'revet gulerod', 'sprøde salatblade'];
  const icons = [
    '<g transform="rotate(42 22 22)"><rect x="13" y="1" width="18" height="42" rx="9" fill="#e38b35"/><path d="m15 12 12-4m-12 13 12-4m-12 13 12-4" stroke="#ffe8aa" stroke-width="4" stroke-linecap="round"/></g>',
    '<path fill="#f35a36" d="M22 10C-2 2-4 41 22 40 48 41 46 2 22 10"/><path fill="#006657" d="m20 10-5-7 9 5 7-5-3 7 9 3-10 1-3 6-4-7-11-1z"/><path d="M10 22q0-4 4-5" fill="none" stroke="#ffbea5" stroke-width="3"/>',
    '<path fill="#229454" d="M26 17Q18 0 25 3l3 8q7-17 8-7l-4 8q17-7 9 1z"/><path fill="#ff8238" d="M5 41Q12 7 24 11t8 13Q25 34 5 41"/><path d="m15 20 5 4m-4 4 3 2" stroke="#bc541c" stroke-width="2"/>',
    '<path fill="#208955" d="M20 42Q-8 12 10 5 22 14 20 42"/><path fill="#92c74b" d="M17 41Q10 1 32 1 40 26 17 41"/><path fill="#08745b" d="M16 42Q26 12 43 15 43 34 16 42"/><path d="M18 40 27 11m-8 27 16-16" stroke="#fcf6db" stroke-width="2"/>'
  ];
  const icon = i => `<svg aria-hidden="true" viewBox="0 0 44 44">${icons[i]}</svg>`;
  const join = a => new Intl.ListFormat('da').format(a);
  const selected = new Set(), used = new Set();
  const names = () => [...selected].sort().map(i => items[i].toLowerCase());
  let recipes = [], current = 0, alarm = null, timer = null, page = 'bag';
  const button = (action, text, cls = 'solid') => `<button type="button" class="${cls}" data-do="${action}">${text}</button>`;
  const back = target => button(target, '← Tilbage', 'minor');
  function ideas() {
    const all = [...selected].sort();
    const mix = join(all.map(i => words[i]));
    const salad = {
      title: selected.size === 1 ? ['Sprøde urtecroutoner','Tomatsalat','Råkost med citron','Grøn salat med citron'][all[0]] : (selected.has(0)?'Lun brødsalat':'Sprød salat'),
      time: selected.has(0) ? 12 : 7, extra: 'Olie, citron og salt',
      steps: [selected.has(0) ? 'Riv brødet i bidder. Rist det i lidt olie på en pande, til det er gyldent.' : 'Skyl grøntsagerne, og lad dem dryppe af.',
        'Rør lidt citronsaft med olie og et nip salt.', 'Vend '+mix+' med dressingen lige inden servering.']
    };
    if (selected.size===1 && selected.has(0)) {
      salad.extra = 'Olie, oregano og salt';
      salad.steps.splice(1,2,'Drys oregano og salt over, og vend det hele et øjeblik.','Brug croutonerne som sprødt drys på en suppe eller salat.');
    }
    const wrap = {title: selected.has(0) ? 'Åben sandwich med hummus' : 'Hurtig hummuswrap', time: 8,
      extra: (selected.has(0)?'':'Tortilla, ')+'hummus og peber',
      steps:[selected.has(0)?'Skær brødet i skiver, og rist det kort.':'Varm en tortilla let på en pande.',
        'Smør et godt lag hummus på, og kværn lidt peber over.',
        all.some(i=>i!==0)?'Fordel '+join(all.filter(i=>i!==0).map(i=>words[i]))+' ovenpå.'+(selected.has(0)?'':' Rul sammen, og del på skrå.'):'Skær brødet i små trekanter, og servér.']};
    const bowl = {title:'Kikærteskål med yoghurt',time:10,extra:'Kikærter fra dåse, yoghurt, spidskommen og olie',
      steps:['Skyl kikærterne, og rist dem i olie med spidskommen i fem minutter.',
        'Gør fyldet klar. Du skal bruge '+mix+'.','Læg kikærter og fyld i en skål, og top med en skefuld yoghurt.']};
    return [salad,wrap,bowl];
  }
  function show(next, first=false) {
    page = next;
    const r = recipes[current];
    let html = '';
    if (page==='bag') {
      html = `<div class="bag-picture"><img src="pose.svg" width="400" height="310" alt=""></div>
      <h2>Hvad har du i posen?</h2><p>Vælg det, du vil bruge i dag.</p><div class="food-grid">${items.map((label,i)=>`<button data-food="${i}" aria-pressed="${selected.has(i)}">${icon(i)}${label}<span aria-hidden="true">✓</span></button>`).join('')}</div>
      ${button('ideas','Vis opskrifter →')}${button('skip','Ikke nu','minor')}`;
    } else if (page==='ideas') {
      html = back('bag')+`<h2>Tre idéer til i dag</h2><p>Med ${join(names())}. Du kan altid ændre dit valg.</p>
      <div class="ideas">${recipes.map((rec,i)=>`<button data-recipe="${i}"><span class="plate">${icon([...selected][i%selected.size])}</span><span>${rec.title}<small>${rec.time} min · 1 person</small></span><b>→</b></button>`).join('')}</div>`+button('bag','Vælg andre varer','minor');
    } else if (page==='recipe') {
      html = back('ideas')+`<div class="mini-plate">${[...selected].map(icon).join('')}</div><h2>${r.title}</h2><p>${r.time} min · 1 person</p>
        <p><b>Fra posen</b> · ${join(names())}<br><b>Derudover</b> · ${r.extra}</p><ol>${r.steps.map(s=>'<li>'+s+'</li>').join('')}</ol>`+
        button('feedback','Hvad fik jeg brugt?')+button('time',alarm?'Skift påmindelsen':'Mind mig om retten','outline');
    } else if (page==='time') {
      html = back('recipe')+`<h2>Hvornår passer det?</h2><p>Vælg et tidspunkt i dag. Lad siden stå åben. Påmindelsen vises kun her i prototypen.</p>
        <label for="bag-time">Klokkeslæt i dag</label><input id="bag-time" type="time" required><p role="alert" id="time-error"></p>`+
        button('schedule','Gem påmindelse')+button('test','Prøv om 10 sekunder','outline')+button('recipe','Nej tak','minor');
    } else if (page==='feedback') {
      html = back('recipe')+`<h2>Hvad fik du brugt?</h2><p>Markér de varer, du brugte. Du kan også lade felterne stå tomme.</p><div class="used">${[...selected].map(i=>`<label>${icon(i)}${items[i]}<input type="checkbox" value="${i}" ${used.has(i)?'checked':''}></label>`).join('')}</div>`+button('result','Se min oversigt')+button('recipe','Spring over','minor');
    } else if (page==='result') {
      const remaining = names().filter(n=>![...used].some(i=>items[i].toLowerCase()===n));
      html = `<div class="progress-ring" style="--pct:${100*used.size/selected.size}%"><b>${used.size} af ${selected.size}</b></div>
        <h2>Din pose</h2><p>${used.size?'Du har markeret '+join([...used].map(i=>items[i].toLowerCase()))+' som brugt.':'Du har ikke markeret nogen varer som brugt endnu.'}</p>
        <p>${remaining.length?'Tilbage i posen · '+join(remaining):'Du har brugt alle de valgte varer.'}</p>`+(remaining.length?button('left','Find idéer til resten'):button('reset','Prøv en ny pose'))+button('feedback','Ret mine svar','minor');
    } else {
      html = `<div class="bag-picture"><img src="pose.svg" width="400" height="310" alt=""></div><h2>Helt i orden.</h2><p>Du kan altid vende tilbage til din pose.</p>`+button('bag','Tilbage til posen');
    }
    screen.innerHTML = html;
    const heading=screen.querySelector('h2');
    heading.tabIndex=-1;
    updateButton();
    if (!first) {
      heading.focus({preventScroll:true});
      const shell = screen.closest('.bag-phone');
      if(shell.getBoundingClientRect().top<72 || shell.getBoundingClientRect().top>innerHeight*.45) shell.scrollIntoView({block:'start',behavior:'instant'});
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
        screen.animate([{opacity:.3,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:210,easing:'ease-out'});
    }
  }
  function updateButton(){
    const btn=screen.querySelector('[data-do="ideas"]');
    if(btn){btn.disabled=!selected.size;btn.textContent=selected.size?'Vis 3 opskrifter →':'Vælg mindst én vare'}
  }
  function clearAlarm(){
    clearTimeout(timer);alarm=null;reminder.hidden=true;reminder.replaceChildren();
    const timeBtn=screen.querySelector('[data-do="time"]');
    if (timeBtn) timeBtn.textContent='Mind mig om retten';
  }
  function checkTime(){
    if(!alarm || Date.now()<alarm.when) return;
    reminder.innerHTML=`<b>Har du tid til ${alarm.title.toLowerCase()}?</b>${button('open','Se retten','minor')}${button('cancel','Luk','minor')}`;
  }
  function schedule(when, label){
    clearAlarm();
    alarm={when, title:recipes[current].title, ingredients:[...selected], index:current};
    reminder.innerHTML=`<span>${alarm.title} · ${label}</span>${button('cancel','Fjern','minor')}`;
    reminder.hidden=false;
    timer=setTimeout(checkTime,Math.max(0,when-Date.now()));
    show('recipe');
  }
  function reset(){
    clearAlarm();selected.clear();used.clear();recipes=[];current=0;show('bag');
    live.textContent='Posen er nulstillet.';
  }
  document.addEventListener('visibilitychange',checkTime);
  document.querySelector('#bag-reset').addEventListener('click',reset);
  screen.addEventListener('change',e=>{
    if(e.target.type==='checkbox'){
      const id=Number(e.target.value);
      if(e.target.checked) used.add(id); else used.delete(id);
    }
  });
  document.querySelector('.bag-phone').addEventListener('click',e=>{
    const b=e.target.closest('button');
    if(!b) return;
    if(b.hasAttribute('data-food')){
      const i=Number(b.dataset.food);
      if(selected.has(i)) {selected.delete(i);used.delete(i)} else selected.add(i);
      b.setAttribute('aria-pressed',String(selected.has(i)));updateButton();return;
    }
    if(b.hasAttribute('data-recipe')){current=Number(b.dataset.recipe);show('recipe');return}
    const action=b.dataset.do;
    if(!action) return;
    if(action==='reset') return reset();
    if(action==='cancel'){
      clearAlarm();live.textContent='Påmindelse fjernet.';screen.querySelector('h2').focus({preventScroll:true});return;
    }
    if(action==='open'){
      selected.clear();used.clear();alarm.ingredients.forEach(i=>selected.add(i));current=alarm.index;
      recipes=ideas();clearAlarm();return show('recipe');
    }
    if(action==='test') return schedule(Date.now()+10000,'om 10 sekunder');
    if(action==='schedule'){
      const input=document.querySelector('#bag-time'), d=new Date();
      const [h,m]=input.value.split(':').map(Number);
      d.setHours(h,m,0,0);
      if(!input.value || !(d.getTime()>Date.now())){
        document.querySelector('#time-error').textContent='Vælg et senere tidspunkt i dag, eller prøv demoen på 10 sekunder.';
        input.focus();return;
      }
      return schedule(d.getTime(),'kl. '+input.value);
    }
    if(action==='left'){
      used.forEach(i=>selected.delete(i));used.clear();recipes=ideas();current=0;show('ideas');return;
    }
    if(action==='ideas'){recipes=ideas();current=0}
    if(action==='result' && alarm && alarm.ingredients.every(i=>used.has(i))) clearAlarm();
    show(action);
  });
  show('bag',true);
})();
