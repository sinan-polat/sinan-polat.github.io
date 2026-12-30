// Samme lærred bruges til forhåndsvisning og eksport. Alt tegnes lokalt.
(() => {
  'use strict';
  function surface(canvas, width, height) {
    canvas.width = width;
    canvas.height = height;
    const c = canvas.getContext('2d', {alpha: false});
    const box = (x,y,w,h,ink) => { c.fillStyle=ink; c.fillRect(x,y,w,h); };
    const disc = (x,y,r,ink) => {
      c.beginPath(); c.arc(x,y,r,0,Math.PI*2); c.fillStyle=ink; c.fill();
    };
    function shape(ink, ...points) {
      c.beginPath();
      for (let i=0; i<points.length; i+=2) c.lineTo(points[i],points[i+1]);
      c.closePath(); c.fillStyle=ink; c.fill();
    }
    function text(s,x,y,font,ink,align='left',max=width) {
      c.fillStyle=ink; c.textAlign=align; c.font=font; c.fillText(s,x,y,max);
    }
    return {c,box,disc,shape,text};
  }

  function chart(canvas, name, rows, en) {
    const {c,box,disc,shape,text}=surface(canvas,1600,1140);
    const navy='#102e46', blue='#467998', paper='#e5eff5', red='#e7532c';
    box(0,0,1600,1140,paper);
    text(name,86,165,'620 119px Fraunces, Georgia',navy,'left',1120);
    text(en?'Turnout in municipal elections':'Valgdeltagelse ved kommunalvalg',90,250,'550 53px Instrument, Arial',navy);
    // Stemmeurne med en seddel, set en smule oppefra.
    c.save(); c.translate(1382,151);
    shape(navy,-90,-10,20,-42,104,-4,104,75,-5,109,-90,68);
    shape(blue,-90,-10,-5,29,-5,109,-90,68);
    shape('#fff',-90,-10,20,-42,104,-4,-5,29);
    shape(navy,-40,-1,37,-24,49,-18,-28,5);
    shape(red,-23,-5,28,-20,-7,-107,-63,-86);
    c.rotate(-.37); box(-25,-80,6,36,'white');box(-40,-65,36,6,'white');c.restore();
    // Alle fem søjler starter ved 0 og bruger samme skala fra 0 til 100 %.
    const bottom=891, step=5.1;
    for(let n=0;n<=100;n+=25){
      const y=bottom-n*step;
      box(92,y,1416,2,n===0?navy:'#b9ceda');
      if(n>0) text(n+'',93,y-12,'530 31px Instrument, Arial','#415d70');
    }
    rows.forEach(({year,rate,label},i)=>{
      const x=298+259*i, h=rate*step, y=bottom-h, ink=i===4?red:blue;
      box(x-87,y,174,h,ink);
      if(i<4) {
        c.save(); c.beginPath(); c.rect(x-87,y,174,h); c.clip();
        c.strokeStyle='#c1e0f154'; c.lineWidth=4;
        c.beginPath();
        for(let dy=-174;dy<h;dy+=18){c.moveTo(x-88,y+dy+175);c.lineTo(x+88,y+dy-1);}
        c.stroke(); c.restore();
      }
      text(label,x,y-25,'700 51px Instrument, Arial',navy,'center');
      text(year,x,bottom+62,'600 46px Instrument, Arial',navy,'center');
    });
    box(92,1000,1416,2,'#b9ceda');
    text(en?'Source · Statistics Denmark, KVRES':'Kilde · Danmarks Statistik, KVRES',92,1080,'530 37px Instrument, Arial',navy);
    text('Sinan Polat',1474,1080,'650 40px Fraunces, Georgia',navy,'right');disc(1490,1074,7,red);
  }

  window.proeveGrafik={chart};
})();
