(() => {
  const one=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
  const topics=[
    ['Kristian Vengsgaard','Administrerende direktør','Kan vi stadig stole på offentlig it?','Hvad skal jeg som borger kunne se, når en kommune bruger mine data?'],
    ['Søren Kromann','Operations- og finansdirektør','Hvad skal offentlig og privat kunne sammen i AI-alderen?','Hvem tager ansvaret, hvis en AI-løsning giver en forkert anbefaling?'],
    ['Poul Ditlev Christiansen','Direktør for Velfærd, Udvikling og Data','Hvordan gør data og AI velfærden bedre?','Hvor kan bedre brug af data give medarbejderne mere tid med borgerne?'],
    ['Mikkel Tang Hedegaard','Direktør for Borgernære løsninger, Klima og Samfund','Kan digitalisering drive den grønne omstilling?','Hvordan kan en kommune se, om et digitalt tiltag faktisk sparer energi?'],
    ['Christina Bornhøft','Direktør for Organisation og Stab','Hvordan holder vi på de dygtige medarbejdere?','Hvad kan få en erfaren medarbejder til at vælge endnu et år på samme arbejdsplads?'],
    ['Johanne Strabo Svendsen','Direktør for Compliance, Kvalitet og Sikkerhed','Er lovgivningen klar til digitaliseringen?','Hvornår bør dem, der skal bygge en digital løsning, inddrages i lovarbejdet?']
  ];
  const formats=[
    ['Originalt LinkedIn-kort','I LinkedIn-feedet skal ét stort ord fange blikket. Spørgsmålet giver læseren en grund til at stoppe op eller bladre videre til et andet emne.','Se mobilinvitationen →'],
    ['Mobilinvitation · Ny prototype','På mobilen kan gæsten forberede sig. Tryk på knappen i invitationen for at få mit bud på et opfølgende spørgsmål at tage med til samtalen.','Se skiltet på pladsen →'],
    ['Original A4 · AI-genereret miljø','På pladsen skal gæsten kunne genkende ansigtet fra opslaget. Rammen på den flade plakat viser, hvor det valgte emne står.','Tilbage til LinkedIn ↺']
  ];
  const topic=one('#fm-topic'), movie=one('#fm-movie'), steps=all('.fm-steps button'), scenes=all('[data-scene]');
  const open=one('#fm-open'), prompt=one('#fm-prompt'), back=one('#fm-return');
  const pic=n=>'/work/folkemoedet-2026-karrusel/'+((n+6)%6+2)+'.jpg';
  let step=0;
  movie.replaceChildren(...Array.from(topic.options,o=>o.cloneNode(true)));
  function reveal(show,focus=false){
    prompt.hidden=!show;
    open.setAttribute('aria-expanded',String(show));
    open.inert=show;
    if(focus)(show?back:open).focus({preventScroll:true});
  }
  open.onclick=()=>reveal(true,true);
  back.onclick=()=>reveal(false,true);
  function format(n){
    step=n;
    steps.forEach((s,i)=>s.setAttribute('aria-pressed',String(i===n)));
    scenes.forEach((s,i)=>s.hidden=n!==i);
    const [credit,why,next]=formats[n];
    one('#fm-credit').textContent=credit;
    one('#fm-why').textContent=why;
    one('#fm-next').textContent=next;
    one('#fm-source').hidden=n!==0;
    reveal(false);
  }
  steps.forEach((s,i)=>s.onclick=()=>format(i));
  one('#fm-next').onclick=()=>{
    format((step+1)%3);
    steps[step].focus({preventScroll:true});
    one('#formater').scrollIntoView({block:'start'});
  };
  function choose(n){
    topic.selectedIndex=movie.selectedIndex=n;
    const label=topic.value,[name,role,q,follow]=topics[n];
    for(const [key,val] of [['question',q],['name',name],['label',label]]){
      all('[data-'+key+']').forEach(el=>el.textContent=val);
    }
    one('#fm-role').textContent=role;
    one('#fm-prompt p').textContent=follow;
    one('#fm-current').dataset.start=n+2;
    one('#fm-current img').alt=label+' · '+name;
    one('#fm-prev img').src=pic(n-1);
    one('#fm-more img').src=pic(n+1);
    all('#fm-current img,[data-portrait]').forEach(im=>im.src=pic(n));
    const mark=one('.fm-flat span');
    mark.style.left=n%2?'50.5%':'5%';
    mark.style.top=(49.8+15.13*Math.floor(n/2))+'%';
    one('#fm-transcript').textContent='Tre røde firkanter. '+q+' '+name+' · '+label+'. Tag debatten med os. KOMBIT på Folkemødet 2026.';
    reveal(false);
    still();
  }
  topic.onchange=()=>choose(topic.selectedIndex);
  movie.onchange=()=>choose(movie.selectedIndex);
  one('#fm-prev').onclick=()=>choose((topic.selectedIndex+5)%6);
  one('#fm-more').onclick=()=>choose((topic.selectedIndex+1)%6);

  // Manual playback. The sequence only moves type and panels, leaving the photograph intact.
  const play=one('#fm-play'),range=one('#fm-range'),frames=all('.fm-frame'),dots=all('.fm-leader i');
  let raf=null,start=0,position=0,poster=true;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const progress=(t,a,b)=>Math.max(0,Math.min(1,(t-a)/(b-a)));
  function render(t){
    position=t;
    range.value=t;
    one('.fm-console output').textContent=t.toFixed(1).replace('.',',')+' / 8 s';
    let index=t<1.15?0:t<3.95?1:t<6.32?2:3;
    frames.forEach((el,i)=>el.style.visibility=i===index?'visible':'hidden');
    const phase=progress(t,[0,1.15,3.95,6.32][index],[.9,1.55,4.35,6.7][index]);
    const frame=frames[index];
    const offset=reduced.matches?0:Math.pow(1-phase,3);
    frame.style.clipPath=index===2?'inset(0 '+offset*100+'% 0 0)':'none';
    if(index!==0)frame.querySelector('strong').style.transform='translateY('+offset*38+'%)';
    dots.forEach((d,i)=>{
      d.style.opacity=t>=i*.22?'1':'.14';
      d.style.transform=i===1&&!reduced.matches?'scale('+(1+40*progress(t,.73,1.15)**3)+')':'none';
    });
  }
  function status(label){
    play.textContent=label;
    play.setAttribute('aria-label',label+' sekvens');
  }
  function pause(){
    cancelAnimationFrame(raf);raf=null;
    status(position>=8?'Afspil igen':position>0&&!poster?'Fortsæt':'Afspil');
  }
  function still(){poster=true;render(1.8);pause()}
  function tick(now){
    render(Math.max(0,Math.min(8,(now-start)/1000)));
    if(position===8)pause();else raf=requestAnimationFrame(tick);
  }
  play.onclick=()=>{
    if(raf!==null)return pause();
    start=performance.now()-(poster||position>=8?0:position*1000);
    poster=false;
    status('Pause');
    raf=requestAnimationFrame(tick);
  };
  range.oninput=()=>{poster=false;render(+range.value);pause()};
  one('#fm-still').onclick=still;
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
  const bot=one('.bot');if(bot)one('.ct-intro').append(bot);
  choose(topic.selectedIndex);
})();