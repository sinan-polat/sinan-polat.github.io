(() => {
  'use strict';
  const root=document.querySelector('#kampagne'), g=window.proeveGrafik;
  if(!root || !g) return;
  const $=s=>root.querySelector(s);
  const title=$('[data-title]'), details=$('[data-byline]'), canvas=$('canvas'), save=$('.ar-get button');
  let format=0,ink=0,frame;
  const draw=()=>{
    const [w,h]=g.formats[format], s=title.value.trim(), note=details.value.trim();
    const label=s||'Din overskrift';
    g.poster(canvas,format,ink,label,note);
    canvas.setAttribute('aria-label',label+'. '+note+'. Illustration af en by ved vandet.');
    $('.ar-get span').textContent=s?w+' × '+h+' px':'Skriv en overskrift';
    save.disabled=!s;
  };
  function bind(sel,set){
    const choices=root.querySelectorAll(sel+' button');
    choices.forEach((b,i)=>b.onclick=()=>{
      choices.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
      set(i);draw();
    });
  }
  bind('.ar-size',i=>format=i);
  bind('.ar-ink',i=>ink=i);
  root.oninput=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(draw);};
  save.onclick=()=>{
    draw();
    if(save.disabled)return;
    const name='byplakat-'+canvas.width+'x'+canvas.height+'.png';
    canvas.toBlob(blob=>{
      if(!blob){$('.ar-get span').textContent='Kunne ikke gemme. Prøv igen.';return;}
      const a=document.createElement('a');
      a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();a.remove();
      setTimeout(()=>URL.revokeObjectURL(a.href),30000);
    });
  };
  root.hidden=false;
  const start=()=>{draw();document.fonts.ready.then(draw);};
  if('IntersectionObserver' in window){
    const observer=new IntersectionObserver(items=>{
      if(items.some(x=>x.isIntersecting)){observer.disconnect();start();}
    },{rootMargin:'500px'});
    observer.observe(root);
  }else start();
})();
