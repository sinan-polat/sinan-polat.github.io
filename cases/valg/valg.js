(() => {
  'use strict';
  const one = selector => document.querySelector(selector);
  const lab = one('.v-lab');
  const shot = one('.v-panel .v-shot');
  const dialog = one('.v-dialog');
  const scroll = one('.v-scroll');
  const story = one('.v-story');
  const modes = [...lab.querySelectorAll('[data-era]')];
  const points = [...lab.querySelectorAll('[data-point]')];
  const labels = ['Valgår', 'Resultat', 'Ændring'];
  // Coordinates use the original T3 frames on sheet 7, in pixels (844 × 529).
  // Each rectangle is followed by the centre of its numbered button.
  const versions = {
    before: {
      label: 'Før testen',
      alt: 'Pilottesten. Ishøj sammenlignes med hele landet i 2025. Grafen viser stemmeandele. Der er intet felt til 2021.',
      notes: [
        {
          area: [184,98,345,34,547,115],
          title: 'Kun ét valgår',
          text: 'I sætningen kunne deltageren skifte mellem områder. Feltet “hele landet” kunne erstattes med en anden kommune, men ikke med et tidligere valg.',
          example: '<b>Ishøj</b> <span>mod</span> <b>hele landet</b> <span>· 2025</span>'
        },
        {
          area: [60,182,420,72,506,230],
          title: 'To steder på samme graf',
          text: 'Søjlerne sammenlignede stemmeandele i Ishøj og hele landet. Selv med “Mandater” valgt manglede deltageren stadig resultatet fra 2021.',
          example: '<span>Ishøj</span><b>44,0 %</b><span>Hele landet</span><b>24,1 %</b>'
        },
        {
          area: [59,141,610,37,704,158],
          title: 'En anden forskel',
          text: 'Den første sætning fremhævede den største forskel mellem områderne. Deltageren skulle selv finde et andet valg for at se, hvad der havde ændret sig i Ishøj.',
          example: '<b>2025</b> <span>Ét valg · to områder</span>'
        }
      ]
    },
    after: {
      label: 'Runde 10',
      alt: 'Runde 10. Ishøj kan sammenlignes med sig selv over tid. Socialdemokratiet har 9 mandater i 2025 mod 10 i 2021 i eksemplet.',
      notes: [
        {
          area: [71,325,188,126,287,389],
          title: 'Samme kommune, to valg',
          text: 'Jeg delte valget i tre trin. Vælg kommunalvalget i 2025, vælg “Udvikling over tid”, og sammenlign Ishøj med 2021.',
          example: '<span>Ishøj</span> <b>2025</b> <span>og</span> <b>2021</b>'
        },
        {
          area: [277,238,505,32,743,294],
          title: 'Et år i hver kolonne',
          text: 'Jeg stillede mandaterne ved siden af hinanden. På samme linje kan man nu læse Socialdemokratiets resultat i begge år og se ændringen yderst til højre.',
          example: '<span>2025</span><b>9</b><span>2021</span><b>10</b><span>Ændring</span><b>−1</b>'
        },
        {
          area: [275,119,380,45,696,145],
          title: 'Svaret står øverst',
          text: 'Jeg samlede parti, sted og ændring i den første sætning. Tabellen nedenunder lader læseren tjekke tallene og sammenligne med de øvrige partier.',
          example: '<b>Socialdemokratiet fik 9 af 15 mandater i Ishøj Kommune – 1 mandat færre end i 2021.</b>'
        }
      ]
    }
  };
  let era = 'after';
  let active = 0;
  const x = n => (100*n/844)+'%';
  const y = n => (100*n/529)+'%';
  function draw(animate=true) {
    const current = versions[era], item = current.notes[active];
    shot.dataset.version = era;
    shot.querySelector('img').alt = current.alt;
    for(const button of modes)button.setAttribute('aria-pressed',String(button.dataset.era===era));
    for(const button of points){
      const index = Number(button.dataset.point);
      button.setAttribute('aria-pressed',String(index===active));
      if(shot.contains(button)){
        const rect = current.notes[index].area;
        button.style.left=x(rect[4]);button.style.top=y(rect[5]);
      }
    }
    const [left,top,width,height] = item.area;
    Object.assign(one('.v-mark').style,{left:x(left),top:y(top),width:x(width),height:y(height)});
    one('.v-label').textContent=current.label+' · '+labels[active];
    story.querySelector('h3').textContent=item.title;
    one('.v-explain').textContent=item.text;
    one('.v-example').innerHTML=item.example;
    if(animate){story.classList.remove('changed');void story.offsetWidth;story.classList.add('changed')}
  }
  for(const button of [...points,...modes])button.addEventListener('click',()=>{
    if(button.dataset.era)era=button.dataset.era;
    else active=Number(button.dataset.point);
    draw();
  });
  lab.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||!['ArrowRight','ArrowLeft','ArrowUp','ArrowDown','Home','End'].includes(e.key))return;
    const group=e.target.closest('[role=group]');
    if(!group)return;
    const buttons=[...group.querySelectorAll('button')],i=buttons.indexOf(e.target);
    if(i===-1)return;
    e.preventDefault();
    let next=i+(['ArrowRight','ArrowDown'].includes(e.key)?1:-1);
    if(e.key==='Home')next=0;
    if(e.key==='End')next=buttons.length-1;
    const choice=buttons[(next+buttons.length)%buttons.length];
    choice.focus({preventScroll:true});choice.click();
  });
  function zoom(enlarge){
    scroll.classList.toggle('zoomed',enlarge);
    one('#v-size').setAttribute('aria-pressed',String(enlarge));
    one('#v-size').textContent=enlarge?'Vis hele billedet':'Zoom ind';
    const [left,top,w,h]=versions[era].notes[active].area;
    const cx=active===0&&era==='after'?left+45:left+w/2;
    scroll.scrollLeft=(enlarge?cx/844:.5)*scroll.scrollWidth-scroll.clientWidth/2;
    scroll.scrollTop=(enlarge?(top+h/2)/529:.5)*scroll.scrollHeight-scroll.clientHeight/2;
  }
  one('.v-zoom').addEventListener('click',()=>{
    const full=shot.cloneNode(true);
    full.querySelector('.v-mark').remove();
    full.querySelector('.v-pins').remove();
    scroll.replaceChildren(full);
    one('#v-enlarge-title').textContent=versions[era].label+' · '+labels[active]+' · Eksempeldata';
    dialog.showModal();
    zoom(scroll.clientWidth<760);
  });
  one('#v-size').addEventListener('click',()=>zoom(!scroll.classList.contains('zoomed')));
  one('#v-close').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',e=>{if(e.target!==dialog)return;const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()});
  const bot=one('.bot');if(bot)one('.ct-intro').append(bot);
  draw(false);
})();

