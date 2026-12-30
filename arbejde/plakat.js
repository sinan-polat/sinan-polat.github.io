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

  // Paletter til en selvstændig plakatserie. Lys og skygge er to trykfarver.
  const inks=[
    ['#ff784d','#19193f','#fff0bc','#d64732','#483e78'],
    ['#142854','#fff4d8','#ffb43e','#ed5846','#347386'],
    ['#c5ed97','#103f38','#fff8dc','#19927d','#60b690']
  ];
  const formats=[[1080,1350],[1080,1920],[1920,1080]];
  function waterfront(p, width,height, palette, landscape) {
    const {c,box,disc,shape}=p;
    const [,type,sun,front,back]=inks[palette];
    const dark=palette===1?'#070f27':type;
    const scale=landscape?1.32:1;
    c.save(); c.translate(width/2,height); c.scale(scale,landscape?1.09:scale);
    const sea=-148, cx=landscape?426:224;
    disc(cx,sea-255,landscape?219:225,sun);
    function house(x,w,h,wall,roof,gable,cols,lit,roofH=46){
      const top=sea-h;
      box(x,top,w,h,wall);
      if(gable){
        shape(wall,x,top+1,x+w*.5,top-roofH,x+w,top+1);
        shape(roof,x-4,top,x+w*.5,top-roofH-8,x+w+4,top,x+w+2,top+6,x+w*.5,top-roofH,x-1,top+6);
        box(x+w/2-6,top-roofH*.45,12,16,roof);
      }else{
        shape(roof,x-5,top+2,x+10,top-roofH,x+w-10,top-roofH,x+w+4,top+2);
        box(x+w*.7,top-roofH-15,12,24,roof);
      }
      const dx=w/(cols+1), rows=Math.max(1,Math.floor(h/44));
      for(let r=0;r<rows;r++)for(let j=1;j<=cols;j++){
        const wx=x+j*dx-7,wy=top+(r+.5)*h/rows-11;
        const col=((r*7+j*3+Math.floor(x))%5===0||lit&&r===0&&j%2)?sun:roof;
        box(wx,wy,14,23,col);box(wx+6,wy,2,23,wall);box(wx,wy+8,14,2,wall);
      }
    }
    for(let i=0;i<16;i++){
      const x=-836+i*109;
      house(x,110,110+(i*73)%114,back,back,i%3,3,false);
    }
    // Tårn, kobberspir og havnefront.
    const tx=landscape?251:75;
    box(tx,sea-279,62,282,dark);
    shape(dark,tx-7,sea-274,tx+15,sea-317,tx+46,sea-317,tx+69,sea-274);
    box(tx+16,sea-346,30,31,dark);
    shape(dark,tx+11,sea-345,tx+31,sea-455,tx+51,sea-345);
    disc(tx+31,sea-418,6,sun);disc(tx+31,sea-247,12,sun);
    box(tx+29,sea-256,3,11,dark);box(tx+31,sea-247,7,3,dark);
    const roofs=[[-825,163,155],[-662,125,209],[-537,148,235],[-389,116,158],[-273,156,215],[-117,103,269],[-14,135,118],[121,116,174],[237,144,238],[381,124,170],[505,157,191],[662,130,138]];
    roofs.forEach(([x,w,h],i)=>{
      const wall=[dark,front,back,sun][i%4];
      house(x,w,h,wall,wall===dark?front:dark,i%3!==1,w>135?4:3,i%2, i%3===0?80:50);
    });
    box(-840,sea,1680,150,dark);
    // Spejlinger ligger under husene. Fast mønster giver samme motiv ved eksport.
    for(let i=0;i<118;i++){
      const x=-830+(i*211)%1660, y=sea+10+((i*57)%124);
      box(x,y,16+(i*29)%80,i%3+3,Math.abs(x-cx)<115?sun:i%3===0?front:back);
    }
    // Sejlbåd.
    const sx=landscape?-392:-295;
    shape(sun,sx-82,-123,sx+92,-123,sx+67,-106,sx-55,-106);
    box(sx,-315,5,189,dark);
    shape(sun,sx-7,-303,sx-7,-137,sx-90,-137);
    shape(front,sx+11,-269,sx+11,-137,sx+72,-137);
    for(const [x,y,k] of [[-198,-522,1],[-114,-560,.62],[-253,-569,.57]]){
      c.save(); c.translate(x+(landscape?438:0),y); c.scale(k,k); c.beginPath();
      c.moveTo(-33,-9);c.quadraticCurveTo(-10,-13,0,4);c.quadraticCurveTo(13,-18,36,-13);
      c.quadraticCurveTo(11,-9,0,15);c.quadraticCurveTo(-14,-5,-33,-9);c.fillStyle=type;c.fill(); c.restore();
    }
    c.restore();
  }

  // Find størst mulige grad med hele ord. Meget lange enkeltord brydes til sidst.
  function lines(c, s, w, maxSize, available, family) {
    for(let size=maxSize;size>=20;size-=2){
      c.font='650 '+size+'px '+family;
      const a=[''];
      const append=part=>{
        const combined=(a.at(-1)+' '+part).trim();
        if(c.measureText(combined).width>w && a.at(-1))a.push(part);
        else a[a.length-1]=combined;
      };
      for(let word of s.split(/\s+/)){
        if(size<=56&&c.measureText(word).width>w){
          let chunk='';
          for(const letter of word){
            if(c.measureText(chunk+letter).width>w){append(chunk);chunk='';}
            chunk+=letter;
          }
          word=chunk;
        }
        append(word);
      }
      if(a.length*size*1.09<=available && a.every(row=>c.measureText(row).width<=w))return {a,size,font:c.font};
    }
    return {a:[s],size:20,font:c.font};
  }
  function poster(canvas,format,palette,title,details){
    const [w,h]=formats[format], p=surface(canvas,w,h);
    const {c,box,text}=p, [bg,ink]=inks[palette];
    box(0,0,w,h,bg);
    const wide=format===2, story=format===1;
    waterfront(p,w,h,palette,wide);
    const x=wide?96:74, area=wide?990:w-2*x;
    const top=story?246:wide?57:71;
    const headline=lines(c,title,area,wide?172:200,story?725:wide?310:450,'Fraunces, Georgia');
    let y=top+headline.size*.88;
    for(const row of headline.a){
      text(row,x,y,headline.font,ink,'left',area);
      y+=headline.size*1.04;
    }
    if(details){
      y-=headline.size*.78;
      y+=wide?14:28;
      box(x,y,area,4,ink);
      const note=lines(c,details,area,wide?48:52,wide?104:125,'Instrument, Arial');
      y+=note.size+16;
      for(const row of note.a){
        text(row,x,y,note.font,ink,'left',area);
        y+=note.size*1.16;
      }
    }
  }
  window.proeveGrafik={poster,formats};
})();
