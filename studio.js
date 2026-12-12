/* Native controls and local demo state only. No analytics, storage or external APIs. */
(() => {
  'use strict';
  const $ = sel => document.querySelector(sel);
  const all = sel => Array.from(document.querySelectorAll(sel));
  const t = (da,en) => document.documentElement.lang === 'en' ? en : da;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const language = $('.lang-link');
  if (language && $('.sp-page')) {
    const base = language.getAttribute('href').split('#')[0];
    const syncLink = () => {
      language.setAttribute('href', base + (/^#(valg|navneskilt|procad|film|bannere|kontakt)$/.test(location.hash) ? location.hash : ''));
    };
    syncLink();
    window.addEventListener('hashchange', syncLink);
  }

  const film = $('#sp-film');
  if (film) {
    // Let the pen-tool handles respond to a fine pointer. No idle animation.
    const portrait = $('.sp-portrait');
    const handle = $('.sp-curve g > path:first-child');
    const ink = $('.sp-inkline');
    const points = all('.sp-curve circle');
    let target = 0, current = 0, drawing = false;
    const redraw = () => {
      current += (target-current)*.16;
      if (Math.abs(target-current)<.04) current = target;
      const v = current;
      handle.setAttribute('d','M313 '+(2+v)+' 403 68 493 '+(134-v));
      points[0].setAttribute('cy',2+v);
      points[1].setAttribute('cy',134-v);
      points[2].setAttribute('cy',348-v*.7);
      ink.setAttribute('d','M-21 '+(348-v*.7)+' C-6 '+(507-v)+' 486 314 444 145 Q438 '+(94-v*.39)+' 403 68 Q376 '+(48.2+v*.3)+' 326 58');
      drawing = current !== target;
      if (drawing) requestAnimationFrame(redraw);
    };
    const bend = n => {
      target = n;
      if (!drawing) {drawing=true;requestAnimationFrame(redraw);}
    };
    portrait.addEventListener('pointermove', e => {
      if (motion.matches || e.pointerType !== 'mouse') return;
      const r = portrait.getBoundingClientRect();
      bend(((e.clientY-r.top)/r.height-.5)*62);
    });
    portrait.addEventListener('pointerleave', () => {if (target) bend(0);});
    const video = film.querySelector('video');
    $('.sp-play').addEventListener('click', () => {
      film.showModal();
      video.play().catch(() => { /* Keep native controls available. */ });
    });
    film.addEventListener('close', () => video.pause());
    film.addEventListener('click', e => {
      if (e.target === film || e.target.closest('button')) film.close();
    });
  }

  const choices = (selector, action) => {
    const buttons = all(selector);
    buttons.forEach(button => button.addEventListener('click', () => {
      buttons.forEach(b => b.setAttribute('aria-pressed', String(b === button)));
      action(button);
    }));
  };

  // Reconstructed comparison from version B. These are sample seat counts, not a live feed.
  if ($('#compare')) {
    const seats = {
      Ishøj: {A:7,F:2,V:2}, earlier: {A:9,F:2,V:1},
      Greve: {A:5,F:1,V:8}, Albertslund: {A:7,F:4,V:0}
    };
    let after = false;
    const plot = () => {
      const town = $('#sp-town').value;
      const key = $('#sp-party').value;
      const old = seats.earlier[key], current = seats.Ishøj[key];
      const data = after ? [['Ishøj · 2021',old],['Ishøj · 2025',current]] :
        [['Ishøj · 2025',current],[town+' · 2025',seats[town][key]]];
      $('#sp-question').textContent = after ? t('Ishøj ved to valg','Ishøj across two elections') : t('To kommuner i 2025','Two municipalities in 2025');
      $('#sp-place').hidden = after;
      $('#sp-fixed').hidden = !after;
      all('#compare .sp-row').forEach((row,i) => {
        row.querySelector('.sp-label').textContent = data[i][0];
        row.querySelector('b').textContent = data[i][1];
        row.querySelectorAll('i').forEach((unit,j) => unit.classList.toggle('on',j<data[i][1]));
      });
      const diff = current-old;
      const delta = diff === 0 ? t('uændret','no change') : (diff > 0 ? '+' : '−') + Math.abs(diff) + (Math.abs(diff) === 1 ? t(' mandat',' seat') : t(' mandater',' seats'));
      $('#compare .sp-result').textContent = after ?
        t('Parti ','Party ') + key + t(' i Ishøj gik fra ',' in Ishøj went from ') + old + t(' til ',' to ') + current + ' (' + delta + '). ' +
          t('Nu kan du sammenligne årene direkte.','Now you can compare the years directly.') :
        t('Du ser Ishøj og ','You’re looking at Ishøj and ') + town + t(' i 2025. Året er låst, så opgaven kan ikke løses.',' in 2025. The year is locked, so the task is impossible.');
    };
    choices('#compare [data-mode]', b => { after = b.dataset.mode === 'after'; plot(); });
    $('#sp-party').addEventListener('change',plot);
    $('#sp-town').addEventListener('change',plot);
    plot();
  }

  const printer = $('.sp-printer');
  if (printer) {
    const sync = $('#sp-sync'), print = $('#sp-print'), reset = $('#sp-reset');
    const status = printer.querySelector('.sp-result');
    const badge = printer.querySelector('.sp-pass');
    const step = (state, message, next) => {
      printer.dataset.step = state;
      printer.querySelector('.sp-last').textContent = state === 'start' ? 'Jensen' : 'Hansen';
      status.textContent = message;
      sync.hidden = state !== 'start';
      print.hidden = state === 'printed';
      print.classList.toggle('ghost',state === 'start');
      print.textContent = state === 'updated' ? t('Udskriv nyt skilt','Print new badge') : t('Udskriv','Print');
      next.focus({preventScroll:true});
    };
    sync.addEventListener('click', () => step('updated',t('Navnene stemmer. Se skiltet med Alma Hansen, før du udskriver.','Names match. Review the badge for Alma Hansen before printing.'),print));
    print.addEventListener('click', () => {
      if (printer.dataset.step === 'start') {
        step('start',t('Print stoppet. Jensen på skiltet stemmer ikke med Hansen i tilmeldingen. Hent det nye navn.','Print stopped. Jensen on the badge doesn’t match Hansen. Fetch the new name.'),sync);
        return;
      }
      step('printed', t('Ét skilt til Alma Hansen er udskrevet i demoen. Stadig kun ét check-in.','One badge printed for Alma Hansen in the demo. Still just one check-in.'),reset);
      if (!motion.matches) badge.animate([
        {transform:'translateY(-105%) rotate(0deg)'},
        {transform:'translateY(3%) rotate(1deg)',offset:.75},
        {transform:'translateY(0) rotate(5deg)'}
      ],{duration:570,easing:'cubic-bezier(.25,.68,.25,1)'});
    });
    reset.addEventListener('click', () => step('start',t('I printerens kø står der Alma Jensen.','The print queue says Alma Jensen.'),sync));
  }

  const ad = $('.sp-ad');
  if (!ad) return;
  const stage = $('.sp-stage'), canvas = $('#sp-canvas'), phrase = $('.sp-phrase');
  const field = $('#sp-headline'), word = $('#sp-word'), ball = $('.sp-ball');
  const svg = $('#sp-path'), path = svg.querySelector('path');
  const defaultTitle = field.defaultValue;
  let flight, typing, frame, scale = 1;
  const fit = () => {
    const [w,h] = ad.dataset.format.split('x').map(Number);
    const square = w === 300;
    ad.style.width = w+'px';
    ad.style.height = h+'px';
    scale = Math.min(1, Math.max(1,stage.clientWidth-24)/w);
    canvas.style.width = w*scale+'px';
    canvas.style.height = h*scale+'px';
    ad.style.transform = 'scale('+scale+')';
    $('#sp-scale').textContent = w+' × '+h+' px  ·  '+Math.round(scale*100)+'%';
    word.textContent = field.value.trim().replace(/[.。…]+$/u,'').trim() || defaultTitle;
    $('#sp-count').textContent = field.value.length+'/'+field.maxLength;
    const maxHeight = square ? 117 : w===320 ? 56 : 64;
    let size = square ? 58 : w===320 ? 31 : 48;
    do {
      phrase.style.fontSize = size+'px';
      const last = $('.sp-stop').getBoundingClientRect();
      const bounds = phrase.getBoundingClientRect();
      const orphan = last.left <= bounds.left + scale*6;
      if (!orphan && phrase.scrollWidth <= phrase.clientWidth && phrase.scrollHeight <= maxHeight) break;
    } while (--size>=9);
    const pos = el => {
      const box = el.getBoundingClientRect(), wrap = ad.getBoundingClientRect();
      return [(box.left-wrap.left)/scale,(box.top-wrap.top)/scale,box.width/scale,box.height/scale];
    };
    const [x,y,d] = pos($('.sp-stop'));
    const [sx,sy,sw,sh] = pos($('.sp-sign'));
    const startX = sx+sw+6, startY = sy+sh*.78;
    const endX = x+d*.55, endY = y+d*.48;
    const midX = (startX+endX)*.5;
    const bounce = square ? 33 : 19;
    const curve = 'M '+startX+' '+startY+' C '+(startX+33)+' '+Math.max(3,startY-47)+' '+(midX-20)+' '+(endY-18)+' '+midX+' '+(endY+3)+' Q '+(midX+(endX-midX)*.5)+' '+(endY-bounce)+' '+endX+' '+endY;
    path.setAttribute('d',curve);
    ball.style.width = ball.style.height = d+'px';
    const place = (px,py) => 'translate('+(px-d/2)+'px,'+(py-d/2)+'px)';
    if (flight) flight.cancel();
    ball.style.transform = place(endX,endY);
    return place;
  };
  const render = (play = false) => {
    const place = fit();
    if (!play) return;
    const length = path.getTotalLength();
    const keys = Array.from({length:91},(_,i) => {
      const p = i/90;
      const point = path.getPointAtLength(length*(p<.9 ? p/.9 : 1));
      const squash = 1-.22*Math.max(0,1-Math.abs(p-.91)*18);
      return {transform:place(point.x,point.y)+' scale('+(1/squash)+','+squash+')'};
    });
    flight = ball.animate(keys,{duration:1250,easing:'cubic-bezier(.4,0,.2,1)'});
  };
  const reflow = () => {cancelAnimationFrame(frame);frame=requestAnimationFrame(() => render(false));};
  choices('.sp-config [data-format]',button => {
    clearTimeout(typing);
    ad.dataset.format=button.dataset.format;
    render(!motion.matches);
  });
  field.addEventListener('input', () => {
    clearTimeout(typing);
    render(false);
    if (!motion.matches) typing = setTimeout(() => render(!motion.matches),420);
  });
  $('#sp-show').addEventListener('change', e => svg.classList.toggle('visible',e.target.checked));
  $('#sp-run').addEventListener('click', () => {clearTimeout(typing); render(true);});
  const preference = () => {
    $('.sp-reduced').hidden = !motion.matches;
    $('#sp-run').firstChild.nodeValue = (motion.matches ? t('Afspil','Play') : t('Afspil igen','Replay'))+' ';
    if (motion.matches) render(false);
  };
  preference();
  motion.addEventListener('change',preference);
  render(false);
  window.addEventListener('resize',reflow,{passive:true});
  document.fonts.ready.then(() => render(!motion.matches));
})();
