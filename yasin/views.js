import { arch, pattern, sky, divider } from './ornament.js';
import { PARTS, AY, DA, REFL, S, ACTS, ENDS, PAGES } from './content.js';
import {
  bounds,
  da,
  deck,
  elapsed,
  info,
  pad,
  range,
  sections,
  seq,
  stage,
  startAyah,
  tokens,
  translation,
  verse,
  duration,
} from './model.js';
import icons from './lib/icons.js';
import qr from './lib/qr.js';
export const e = (t) =>
  String(t ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
export const icon = (k) =>
  k
    ? '<svg class="ic" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
      icons[k] +
      '</svg>'
    : '';
export const rose =
  '<svg viewBox="-101 -101 202 202" class="rose" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6">' +
  seq(0, 11)
    .map(
      (j) =>
        '<path transform="rotate(' +
        j * 30 +
        ')" d="M0 -98L25 -51L0 0L-25 -51Z M0 -98L-38 -66L-49 -85L-76 -44L-49 -28L0 -57L49 -28L76 -44L49 -85L38 -66Z"/>',
    )
    .join('') +
  '</svg>';
const logo = '<span class="logo">' + rose + 'Sūrat Yā-Sīn</span>';
const stamp = '<div class="stamp">' + rose + '</div>';
// Stoptegn (waqf) hører til ordet før og må aldrig stå alene i starten af en linje.
const waqf = /^[\u06D6-\u06DC]/;
const bind = (t) => t.replace(/ (?=[\u06D6-\u06DC])/g, '\u00A0');
const ar = (t) => '<div class="ar" lang="ar" dir="rtl">' + e(bind(t)) + '</div>';
// Āyah-markør som i muṣḥaf: ۝ efterfulgt af arabiske cifre tegnes som en rund ornamenteret ring.
const hindi = (n) => String(n).replace(/\d/g, (c) => '٠١٢٣٤٥٦٧٨٩'[c]);
const mark = (n) => '<span class="end">\u06DD' + hindi(n) + '</span>';
const ayah = (n) =>
  '<div class="ar" lang="ar" dir="rtl">' + e(bind(AY[n])) + '\u00A0' + mark(n) + '</div>';
const tag = (t) => '<div class="tag">' + e(t) + '</div>';
const clockTime = (t) =>
  new Date(t).toLocaleTimeString('da-DK', { hour: '2-digit', minute: '2-digit' });
const fullDate = (v) =>
  new Date(v).toLocaleString('da-DK', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    hour: '2-digit',
    minute: '2-digit',
  });
export const btn = (a, t, ic = '', cl = '', attrs = '') =>
  '<button type="button" class="' +
  cl +
  '" data-a="' +
  e(a) +
  '" ' +
  attrs +
  '>' +
  icon(ic) +
  e(t) +
  '</button>';
const ib = (a, t, i, cl = '') =>
  btn(a, '', i, 'square ' + cl, 'title="' + e(t) + '" aria-label="' + e(t) + '"');
const submit = (t) =>
  '<button class="primary" type="submit">' + e(t) + icon('arrow-right') + '</button>';
const press = (b) => 'aria-pressed="' + !!b + '"';
const disabled = (b) => (b ? 'disabled' : '');
const list = (a, t, sub = '', ic = '', end = 'chevron-right') =>
  '<button type="button" class="item" data-a="' +
  e(a) +
  '">' +
  icon(ic) +
  '<span>' +
  e(t) +
  (sub ? '<small>' + e(sub) + '</small>' : '') +
  '</span>' +
  icon(end) +
  '</button>';
const full = () =>
  ib(
    'fullscreen',
    document.fullscreenElement ? 'Luk fuld skærm' : 'Fuld skærm (F)',
    document.fullscreenElement ? 'shrink' : 'expand',
  );
const timer = '<span class="timer" hidden></span>';
const progress = (s) =>
  '<div class="progress" aria-hidden="true">' +
  deck(s.p)
    .map((_, j) => '<i class="' + (j < s.i ? 'done' : j === s.i ? 'now' : '') + '"></i>')
    .join('') +
  '</div>';
const partName = (p) => PARTS[p].sub.split(',')[0];
const partRange = (p) => range({ a: sections(p)[0].a, b: sections(p).at(-1).b });
const partList = (s, old = false) =>
  PARTS.map((p, j) =>
    s.hidden.includes(j) !== old
      ? ''
      : '<button class="part" data-a="go:' +
        j +
        '"><span class="num">' +
        pad(j + 1) +
        '</span><span>' +
        e(partName(j)) +
        '<small>' +
        partRange(j) +
        '</small></span>' +
        icon('arrow-right') +
        '</button>',
  ).join('');
const parts = (s) =>
  '<div class="parts">' +
  tag('Vælg undervisningsdel') +
  partList(s) +
  (s.hidden.length
    ? '<details><summary>Tidligere dele (' +
      s.hidden.length +
      ')' +
      icon('chevron-down') +
      '</summary>' +
      partList(s, true) +
      '</details>'
    : '') +
  '</div>';
const lights = (s) => {
  const active = s.light === 'film' ? 'film' : 'andalus';
  return '<div class="lighting" role="group" aria-label="Tema på storskærmen">' +
    [['andalus','Andalus'],['film','Film']].map(([key,label]) =>
      btn('light:'+key,label,'',key,press(active===key))).join('') + '</div>';
};
const home = (s, u) =>
  '<div class="home' +
  (u.still ? ' still' : '') + (s.light === 'film' ? ' film' : '') +
  '">' +
  pattern +
  '<header>' +
  logo +
  '<div class="row">' +
  timer +
  btn('open:pair', 'Forbind telefon', 'qr-code', 'gold pairButton') +
  full() +
  ib('open:tools', 'Værktøjer', 'menu') +
  '</div></header><main><div class="hero">' +
  arch +
  ar('سُورَةُ يس') +
  '<h1>Sūrat Yā-Sīn</h1>' +
  tag('Sura 36   ·   83 āyāt') +
  '</div>' +
  '<div class="library">' + parts(s) +
  lights(s) + '</div>' +
  '</main><footer><div class="row">' +
  btn('open:wait', 'Venteskærm', 'monitor') +
  btn('open:rec', 'Recitation', 'book-open') +
  btn('open:search', 'Søg', 'search') +
  '</div><a class="button" href="#fjernbetjening">' +
  icon('smartphone') +
  'Brug som fjernbetjening</a></footer></div>';
function words(s, n, isAr, active) {
  const id = (isAr ? 'a' : 'd') + n + '-';
  const t = tokens(isAr ? AY[n] : da(s, n))
    .map((w, j) => {
      const gap = !j ? '' : isAr && waqf.test(w) ? '\u00A0' : ' ';
      const k = id + j,
        v = s.marks[k],
        cl = 'token ' + (v ? 'color' + v : '');
      return gap + (active
        ? '<button class="' + cl + '" data-a="token:' + k + '" ' + press(v) + '>' + e(w) + '</button>'
        : '<span class="' + cl + '">' + e(w) + '</span>');
    })
    .join('');
  return (
    '<div ' +
    (isAr ? 'class="ar" dir="rtl" lang="ar"' : 'class="da"') +
    '>' +
    t +
    (isAr ? '\u00A0' + mark(n) : '') +
    '</div>'
  );
}
function rows(s, active, remote = false) {
  const x = verse(s);
  return (
    '<div class="verses">' +
    seq(x.a, x.b)
      .map((n) => {
        const selected = s.focus.includes(n);
        const num = btn(
          'focus:' + n,
          remote ? 'Āyah ' + n : n,
          remote ? 'eye' : '',
          'number',
          press(selected) + ' aria-label="Fokus på āyah ' + n + '"',
        );
        return (
          '<article class="verse ' +
          (s.focus.length && !selected ? 'muted' : '') +
          '">' +
          (remote
            ? '<div class="spread">' +
              num +
              '<div class="row">' +
              ib('read:' + n, 'Vis kun āyah ' + n, 'maximize-2') +
              ib('open:edit:' + n, 'Ret dansk tekst for āyah ' + n, 'pen-line') +
              '</div>' +
              '</div>'
            : num) +
          words(s, n, true, active) +
          words(s, n, false, active) +
          '</article>'
        );
      })
      .join('') +
    '</div>'
  );
}
const intro = ['', 'أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ', 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ'];
const introDA = [
  '',
  'Jeg søger tilflugt hos Allah mod den forstødte Satan.',
  'I Allahs navn, ar‑Raḥmān, ar‑Raḥīm.',
];
function solo(s) {
  const n = s.rec || s.read;
  return (
    tag(s.intro ? info(s) : (s.rec ? 'Recitation' : 'Yā-Sīn') + '  ·  Āyah ' + n + ' af 83') +
    (s.intro ? ar(intro[s.intro]) : ayah(n)) +
    '<p class="tr">' +
    e(s.intro ? introDA[s.intro] : da(s, n)) +
    '</p>'
  );
}
function nextTitle(s) {
  return PARTS[s.p + 1]?.sub || 'Paradisets folk og de skyldige, āyāt 55–67';
}
// Skift kun læsestof. Uret står stille på sin plads.
const invitations = [
  'Hvilken forskel gør det for dig at læse med et spørgsmål i tankerne?',
  'Læg mærke til, hvordan manden fra byens udkant taler til sit folk. Hvad kalder han dem?',
  'Hvad ønsker manden for sit folk, selv efter deres afvisning?',
  'Hvilket tegn i naturen går du forbi hver dag uden at lægge mærke til det?',
  'Hvad ville du ønske at have givet videre, hvis du skulle gøre regnskabet op i dag?',
];
const practices = [
  'Tænk på et spor, du efterlader i et andet menneskes liv. Hvad vil du gerne huskes for?',
  'Tænk på en, der har hjulpet dig med at gøre noget godt. Hvordan kan du takke vedkommende?',
  'Tænk på én, du er uenig med. Hvilket godt ønske har du for den person?',
  'Tænk på det sidste måltid, du spiste. Hvor mange af dets råvarer voksede op af jorden?',
  'Hvem i din omgangskreds kunne have glæde af et måltid sammen med dig?',
];
const dial = `<svg class="dial" aria-hidden="true" viewBox="-160 -160 320 320" fill="none" stroke="currentColor">
  <circle r="143" opacity=".38"/><circle r="126" opacity=".5"/>
  ${seq(0,23).map(j=>`<g transform="rotate(${j*15})">
    <path d="M-17.5 -133 Q-4 -139 0 -151 Q4 -139 17.5 -133 L0 -126Z" fill="#105039" stroke-width=".75"/>
    <path d="M0 -144 L4 -137 L0 -131 L-4 -137Z" fill="${j%3?'#367359':'#ebc989'}" stroke-width=".65"/>
    <path d="M0 -114V-109" opacity=".6"/></g>`).join('')}
  <circle r="119" stroke="#ffffff26" stroke-width="3"/>
  <circle class="remaining" transform="rotate(-90)" r="119" pathLength="1" stroke-dasharray="1" stroke-width="3" stroke-linecap="round"/>
</svg>`;
function interlude(s) {
  const wait = !!s.wait, deadline = wait ? s.wait.at : s.pause.end;
  return `<div class="interlude">
    <div class="timepiece">${dial}
      ${tag(wait ? 'Vi begynder om' : 'Pause')}
      <div class="count"></div>
      <div class="deadline">${wait?'Start':'Tilbage'} kl. ${clockTime(deadline)}</div>
      ${s.light === 'film' ? '<div class="cue"></div>' : ''}
    </div>
    <div id="rotating"></div>
    <div class="message" role="status"></div>
  </div>`;
}
const thought = text => '<p class="thought">'+e(text)+'</p>';
const translated = (s,n,label) => tag(label+' · Yā-Sīn '+n) + ayah(n) + '<p class="tr">'+e(da(s,n))+'</p>';
export function rotating(s, step, final) {
  if (final) return tag(s.wait?'Undervisningen begynder':'Vi fortsætter') +
    '<h1>'+(final===2?'Velkommen'+(s.wait?'':' tilbage'):'Tag gerne plads')+'</h1>'+divider+
    thought(s.wait?PARTS[s.wait.p].sub:info({...s,pause:null})==='Startside'?'Vi samles igen til Sūrat Yā-Sīn.':info({...s,pause:null}));
  let cards;
  if (s.pause) {
    const limit = s.rec || s.read || (s.p < 0 ? 54 : verse(s)?.b || (s.i ? sections(s.p).at(-1).b : sections(s.p)[0].a-1));
    cards = S.filter(x=>REFL[x.a] && x.b<=limit).reverse().map(x=>()=>
      tag('Uddrag · '+range(x)+' · '+x.t)+ar(REFL[x.a].ph)+divider+tag('Til eftertanke')+thought(REFL[x.a].th));
    if(!cards.length) cards.push(()=>tag('Et øjebliks eftertanke')+divider+thought('Hvilket spørgsmål vil du tage med ind i undervisningen?'));
  } else {
    const p=s.wait.p, previous=sections(p-1);
    cards=[
      ()=>tag('Velkommen · Del '+(p+1)+' · '+partRange(p))+ar('سُورَةُ يس')+'<h1>'+e(partName(p))+'</h1>'+divider+thought(invitations[p]),
      ()=>translated(s,[12,13,32,33,51][p],'Fra dagens afsnit'),
      ()=>tag('Fra tanke til handling · Del '+(p+1))+divider+thought(practices[p]),
      ()=>tag('Mens vi venter')+divider+thought('Hils på den, der sidder ved siden af dig. Er der plads til én mere på rækken?'),
      ()=>translated(s,58,'Et vers fra suraen'),
      ()=>tag('En tanke at tage med')+divider+thought('Skriv ét spørgsmål ned, som du håber at få svar på i dag. Vend tilbage til det efter undervisningen.'),
    ];
    if(previous.length) cards.splice(3,0,
      ()=>tag('Sidste gang · '+partRange(p-1))+'<div class="recap">'+previous.map(x=>'<p><small>'+range(x)+'</small>'+e(x.t)+'</p>').join('')+'</div>',
      ()=>translated(s,[0,12,22,32,38][p],'Fra del '+p));
  }
  const i=step%cards.length;
  return cards[i]()+'<div class="trail" aria-hidden="true">'+cards.map((_,j)=>'<i class="'+(j===i?'current':j<i?'past':'')+'"></i>').join('')+'</div>';
}
function content(s, u) {
  const mode = stage(s),
    x = verse(s);
  switch (mode) {
    case 'verse':
      return (
        '<div class="heading">' +
        tag(ACTS.find(([a, b]) => x.a >= a && x.a <= b)[2] + '   /   ' + range(x)) +
        '<h1>' +
        e(x.t) +
        '</h1></div>' +
        rows(s, u.mark)
      );
    case 'title':
      return (
        tag('Sūrat Yā-Sīn   /   ' + PARTS[s.p].name) +
        ar(intro[2]) +
        ar(PARTS[s.p].big) +
        divider +
        '<h1>' +
        e(partName(s.p)) +
        '</h1><p>' +
        partRange(s.p) +
        '</p>'
      );
    case 'end':
      return (
        tag('Afslutningsvers') + ar(ENDS[s.p][0]) + divider + '<p class="tr">' + e(ENDS[s.p][1]) + '</p>'
      );
    case 'close':
      return (
        tag('Kaffārat al-majlis') +
        ar('سُبْحَانَكَ اللَّهُمَّ وَبِحَمْدِكَ') +
        ar('أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا أَنْتَ، أَسْتَغْفِرُكَ وَأَتُوبُ إِلَيْكَ') +
        divider +
        '<p class="tr">Ophøjet er Du, o Allah, og al lovprisning tilhører Dig. Jeg vidner, at der ingen gud er undtagen Dig. Jeg beder Dig om tilgivelse og vender om til Dig.</p><small>Berettet af Abū Hurayrah, at-Tirmidhī 3433 og Abū Dāwūd 4858</small>' +
        (s.next.on
          ? '<div class="nextTime">Næste gang · ' +
            e(s.next.title || nextTitle(s)) +
            (s.next.date ? ' · ' + e(fullDate(s.next.date)) : '') +
            '</div>'
          : '')
      );
    case 'rec':
    case 'read':
      return solo(s);
    case 'word':
      return tag('Ord i fokus') + ar(s.word.w) + divider + '<p class="tr">' + e(s.word.m) + '</p>';
    case 'dark':
      return rose + '<h1>Taleren uddyber</h1>';
    case 'pause':
    case 'wait':
      return interlude(s);
  }
}
function toolbar(u) {
  return (
    '<div class="palette">' +
    [1, 2, 3]
      .map((n) =>
        btn(
          'color:' + n,
          '',
          '',
          'square color' + n,
          press(n === u.color) + ' aria-label="' + ['', 'Guld', 'Grøn', 'Blå'][n] + '"',
        ),
      )
      .join('') +
    ib('clear', 'Ryd markeringer', 'eraser') +
    btn('markmode', 'Færdig', 'check') +
    '</div>'
  );
}
function cycleButtons(s) {
  const frozen = (s.wait || s.pause).held != null;
  return '<span class="cycle">' + btn('hold',frozen?'Fortsæt skift':'Fasthold',frozen?'play':'pause','',press(frozen)) +
    btn('turn','Næste kort','arrow-right') + '</span>';
}
function nav(s, u) {
  const [prev, next] = bounds(s),
    nx = deck(s.p)[s.i + 1];
  if (u.mark && !u.remote) return toolbar(u);
  if (['pause', 'wait', 'dark', 'word'].includes(stage(s)))
    return (
      '<div class="row">' +
      (!s.dark && !u.remote && (s.wait || s.pause) ? cycleButtons(s) : '') +
      (s.wait && !s.dark ? btn('go:' + s.wait.p, 'Start del ' + (s.wait.p + 1), 'play', 'gold') : '') +
      btn(
        'back',
        s.dark ? 'Vis igen' : s.pause ? 'Afslut pause' : s.word ? 'Skjul ord' : 'Tilbage',
        'arrow-left',
      ) +
      '</div>'
    );
  const solo = s.read || s.rec;
  const nextText = solo ? (s.intro === 1 && s.rec === 1 ? 'Basmala' : 'Næste āyah') : nx?.t;
  return (
    '<div class="navrow">' +
    btn('prev', 'Forrige', 'arrow-left', 'prev', disabled(!prev) + ' aria-label="Forrige"') +
    (solo
      ? next
        ? btn('back', 'Afslut', 'x')
        : ''
      : '<div class="position">' +
        progress(s) +
        '<span>Del ' +
        (s.p + 1) +
        ' · Trin ' +
        (s.i + 1) +
        ' af ' +
        deck(s.p).length +
        '</span></div>') +
    (next
      ? '<button data-a="next" class="next ' +
        (solo ? 'single' : '') +
        '"><span>Næste</span><strong>' +
        e(nextText) +
        '</strong>' +
        icon('arrow-right') +
        '</button>'
      : btn(solo ? 'back' : 'open:plan', solo ? 'Afslut' : 'Oversigt', solo ? 'x' : 'list')) +
    '</div>'
  );
}
export function display(s, u) {
  const mode = stage(s);
  if (mode === 'home') return home(s, u);
  const dim = ['pause', 'wait', 'dark', 'title'].includes(mode);
  return (
    '<div class="display ' +
    (dim ? 'green ' : s.night ? 'green night ' : '') +
    'andalus ' + (s.light === 'film' ? 'film ' : '') + mode +
    'Mode ' +
    (u.clean ? 'clean' : '') +
    (u.still ? ' still' : '') +
    '">' +
    pattern +
    (dim ? (mode === 'title' ? stamp + sky : '') : '') +
    '<header><button class="brand" data-a="open:plan" aria-label="Sūrat Yā-Sīn · Åbn oversigt">' +
    logo +
    '</button><div class="row">' +
    timer +
    (mode === 'verse' ? ib('markmode', 'Markér ord (E)', 'highlighter', u.mark ? 'active' : '') : '') +
    full() +
    ib('open:tools', 'Værktøjer', 'menu') +
    '</div></header>' +
    '<main id="stage" aria-label="Præsentation"><div id="slide">' +
    content(s, u) +
    '</div></main><footer>' +
    nav(s, u) +
    '</footer></div>'
  );
}
const grouped = (v) => (v ? v.slice(0, 3) + ' ' + v.slice(3) : '');
export function pairing(u) {
  const t = u.net;
  if (!crypto.subtle)
    return '<p>Forbindelsen kræver HTTPS. Åbn siden via GitHub Pages eller localhost.</p>';
  if (u.remote && !u.code)
    return (
      '<form data-form="join"><label for="code">Rumkode</label><input id="code" name="code" inputmode="numeric" autocomplete="one-time-code" placeholder="000 000" pattern="[0-9 ]{6,7}" maxlength="7" required><small>Vælg “Forbind telefon” på storskærmen, og skriv de seks cifre her.</small>' +
      submit('Forbind') +
      '</form>'
    );
  const leave = btn('leave', u.remote ? 'Skift rum' : 'Nulstil forbindelse', 'unlink');
  if (t.online) return '<h3>Forbundet</h3><p>Telefon og storskærm er synkroniseret.</p>' + leave;
  if (t.proof)
    return (
      '<p>Sammenlign kontroltallet på de to skærme.</p><div class="code">' +
      grouped(t.proof) +
      '</div>' +
      (u.remote
        ? '<p>Godkend på storskærmen, hvis tallene er ens.</p>' + leave
        : '<div class="row">' +
          btn('deny', 'Afvis') +
          btn('approve', 'Godkend telefon', 'check', 'primary') +
          '</div>')
    );
  if (t.paired)
    return (
      '<h3>Genopretter forbindelsen …</h3><p>Hold begge skærme åbne. Hvis den anden enhed har lukket fanen, skal du parre igen.</p>' +
      leave
    );
  if (u.remote && t.denied)
    return (
      '<p>Parringen blev afvist. Åbn “Forbind telefon” på storskærmen, og indtast koden igen.</p>' +
      leave
    );
  if (u.remote)
    return (
      '<p>Venter på storskærmen i rum</p><div class="code">' +
      grouped(u.code) +
      '</div><p>' +
      (t.live
        ? 'Kontrollér rumkoden, og hold forbindelsesvinduet åbent på storskærmen.'
        : 'Venter på netværket. Du kan også teste i to faner i samme browser.') +
      '</p>' +
      leave
    );
  const url = location.href.split('#')[0] + '#fjernbetjening/' + u.code;
  const q = qr(0, 'M');
  q.addData(url);
  q.make();
  return (
    '<p>Scan med telefonens kamera, eller åbn fjernbetjeningen og brug rumkoden.</p><div class="qr">' +
    q.createSvgTag({ cellSize: 4, margin: 16, scalable: true }) +
    '</div><div class="code">' +
    grouped(u.code) +
    '</div><small>' +
    (t.live ? 'Klar til telefon' : 'Venter på netværk · Lokal test i to faner er mulig') +
    '</small><a class="button" href="' +
    e(url) +
    '" target="_blank" rel="noopener">Åbn i en ny fane ' +
    icon('smartphone') +
    '</a>'
  );
}
const remoteTools = () =>
  '<nav aria-label="Genveje">' +
  [
    ['plan', 'list', 'Forløb'],
    ['rec', 'book-open', 'Recitation'],
    ['pause', 'pause', 'Pause'],
    ['dark', 'eye-off', 'Taler'],
    ['clock', 'timer', 'Ur'],
  ]
    .map(([a, i, l]) => btn(a === 'dark' ? a : 'open:' + a, l, i))
    .join('') +
  '</nav>';
export function phone(s, u) {
  if (!u.net.online || !u.received)
    return (
      '<main class="join">' + pattern + '<div class="joinTitle">' +
      stamp +
      logo +
      '<h1>Fjernbetjening</h1></div><section>' +
      pairing(u) +
      '</section><a class="button" href="#">' +
      icon('monitor') +
      'Åbn præsentationen</a></main>'
    );
  const mode = stage(s),
    x = verse(s),
    nx = deck(s.p)[s.i + 1];
  let body = '',
    footer = '',
    title = info(s),
    sub = '';
  if (mode === 'home') {
    title = 'Fjernbetjening';
    body =
      parts(s) + lights(s) +
      list('open:wait', 'Venteskærm', 'Velkomst og nedtælling', 'monitor') +
      list('open:archive', 'Tilpas listen', '', 'settings-2');
    footer = remoteTools();
  } else if (mode === 'pause' || mode === 'wait') {
    const wait = mode === 'wait',
      p = wait ? s.wait.p : s.p;
    sub = (wait ? 'Start kl. ' : 'Slut kl. ') + clockTime(wait ? s.wait.at : s.pause.end);
    body =
      '<div class="card center"><div class="count"></div><div class="meter"><i></i></div><div class="message"></div></div><div class="row">' +
      btn(wait ? 'delay:-5' : 'adjust:-1', wait ? '5 min' : '1 min', 'minus') +
      btn(wait ? 'delay:5' : 'adjust:1', wait ? '5 min' : '1 min', 'plus') +
      '</div><div class="remoteCycle">' + cycleButtons(s) + '</div><div id="rotating" class="remoteReading"></div><h3>' +
      (wait ? 'På programmet' : 'Efter pausen') +
      '</h3><p>' +
      e(wait ? PARTS[p].sub : info({ ...s, pause: null })) +
      '</p>';
    footer = nav(s, u);
  } else if (mode === 'rec' || mode === 'read') {
    title = s.rec ? 'Recitation' : 'Yā-Sīn';
    body = '<div class="card center">' + solo(s) + '</div>';
    const n = s.intro ? s.rec : (s.rec || s.read) + 1;
    if (n <= 83)
      body +=
        '<div class="card">' +
        tag(s.intro === 1 && n === 1 ? 'Næste · Basmala' : 'Næste · Āyah ' + n) +
        ar(s.intro === 1 && n === 1 ? intro[2] : AY[n]) +
        '</div>';
    footer = nav(s, u);
  } else if (mode === 'dark' || mode === 'word') {
    body = '<div class="card center">' + content(s, u) + '</div>';
    footer = nav(s, u);
  } else {
    title = x.t;
    sub = PARTS[s.p].name + '   /   ' + (x.a ? range(x) : 'Trin ' + (s.i + 1));
    body =
      '<div class="preview">' +
      tag(sub) +
      '<h1>' +
      e(title) +
      '</h1>' +
      progress(s) +
      tag('Trin ' + (s.i+1) + ' af ' + deck(s.p).length) +
      '</div>';
    title = 'På storskærmen';
    sub = '';
    if (mode === 'verse') {
      body +=
        '<div class="spread controls">' +
        btn('open:words', u.enlarge ? 'Vælg arabisk ord' : 'Markér ord', 'highlighter') +
        btn('clear', 'Ryd', 'eraser') +
        '</div>';
      if (s.focus.length) body += btn('focus:0', 'Vis alle āyāt tydeligt', 'eye', 'wide');
      body += rows(s, true, true);
      body +=
        '<small>Tryk på et ord for at markere det. Hold fingeren på et arabisk ord for at vise det stort.</small>';
    } else if (mode === 'close')
      body +=
        list(
          'open:schedule',
          'Næste gang',
          s.next.on ? s.next.title || nextTitle(s) : 'Skjult',
          'calendar-days',
        ) +
        '<div class="card center">' +
        content(s, u) +
        '</div>';
    else body += '<div class="card center">' + content(s, u) + '</div>';
    footer = (nx ? '<button class="ahead" aria-label="Se næste ' + e(nx.t) + ' · kun på telefonen" data-a="open:ahead">' + icon('eye') +
      '<span>Se næste</span><strong>' + e(nx.t) + '</strong>' + icon('chevron-right') + '</button>' : '') +
      remoteTools() + nav(s, u);
  }
  return (
    '<div class="phone"><header><div class="spread">' +
    btn('open:pair', 'Forbundet', 'radio', 'status') +
    timer +
    ib('open:tools', 'Værktøjer', 'menu') +
    '</div><div class="spread"><h2>' +
    e(title) +
    '</h2>' +
    (!s.rec && !s.read && s.p >= 0 && !s.wait && !s.pause && !s.dark && !s.word
      ? btn('open:plan', 'Del ' + (s.p + 1), 'chevron-down', 'pickPart')
      : '') +
    '</div>' +
    (sub ? '<small>' + e(sub) + '</small>' : '') +
    '</header><main>' +
    body +
    '</main><footer>' +
    footer +
    '</footer></div>'
  );
}
export function search(q, s) {
  const norm = (t) =>
    t
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f\u064b-\u065f\u0670\u06d6-\u06edـ]/g, '')
      .replace(/ٱ/g, 'ا');
  const query = norm(q.trim().replace(/^36[:.]/, ''));
  const hits = seq(1, 83).filter((n) =>
    /^\d+$/.test(query)
      ? n === +query
      : query.split(/\s+/).every((v) => norm(AY[n] + ' ' + da(s, n)).includes(v)),
  );
  return (
    hits.map((n) => list('read:' + n, 'Āyah ' + n, da(s, n))).join('') ||
    '<p>Ingen resultater. Prøv et enkelt ord eller et tal mellem 1 og 83.</p>'
  );
}
function plan(s, p) {
  const current = s.p === p;
  return (
    '<div class="tabs">' +
    PARTS.map((part, j) => btn('open:plan:' + j, part.name, '', '', press(p === j))).join('') +
    '</div>' +
    list('open:wait:' + p, 'Venteskærm', 'Velkomst og nedtælling', 'monitor') +
    list('open:rec:' + sections(p)[0].a, 'Recitation', 'Fra āyah ' + sections(p)[0].a, 'book-open') +
    '<h3>' +
    e(partName(p)) +
    '</h3>' +
    deck(p)
      .map((st, i) =>
        list(
          'go:' + p + ':' + i,
          st.t,
          st.a ? range(st) : ['Titel', 'Afslutning'][i ? 1 : 0],
          '',
          current && s.i === i ? 'check' : 'chevron-right',
        ),
      )
      .join('') +
    list('go:-1', 'Til startsiden', '', 'house')
  );
}
export function sheet(k, arg, s, u) {
  const x = verse(s),
    p = arg !== undefined ? +arg : s.p >= 0 ? s.p : PARTS.findIndex((_, j) => !s.hidden.includes(j));
  const remote = u.remote;
  const title = {
    pair: 'Forbind telefon',
    tools: 'Værktøjer',
    ahead: 'Næste trin',
    help: 'Genveje',
    plan: 'Aftenens forløb',
    pause: 'Start pause',
    wait: 'Venteskærm',
    clock: 'Taletid',
    rec: 'Start recitation',
    search: 'Søg i Yā-Sīn',
    edit: 'Ret dansk tekst',
    word: 'Ord i fokus',
    words: 'Markér ord',
    archive: 'Undervisningsdele',
    schedule: 'Næste gang',
    log: 'Undervisningslog',
    reset: 'Ryd loggen?',
    leave: 'Afbryd forbindelsen?',
  }[k];
  let h = '';
  switch (k) {
    case 'pair':
      h = pairing(u);
      break;
    case 'leave':
      h =
        '<p>Storskærmen beholder den aktuelle visning. En telefon skal godkendes igen.</p>' +
        btn('disconnect', 'Afbryd', 'unlink', 'primary');
      break;
    case 'ahead': {
      const next = deck(s.p)[s.i+1];
      if (!next) break;
      h = tag('Kun på telefonen · Trin ' + (s.i+2) + ' af ' + deck(s.p).length) +
        '<h3>' + e(next.t) + '</h3>' +
        (next.a ? seq(next.a,next.b).map(n =>
          '<div class="card">' + ayah(n) + '<div class="tr">' + e(da(s,n)) + '</div></div>').join('')
          : '<div class="card center">' + content({...s, i:s.i+1}, {...u, mark:false}) + '</div>') +
        btn('dismiss','Tilbage til styring','arrow-left','wide primary');
      break;
    }
    case 'tools': {
      const items = [
        ['plan', 'Aftenens forløb', 'list-ordered'],
        ['search', 'Søg i Yā-Sīn', 'search'],
        ['rec', 'Recitation', 'book-open'],
        ['pause', 'Pause', 'pause'],
        ['wait', 'Venteskærm', 'monitor'],
        ['dark', s.dark ? 'Vis igen' : 'Fokus på taleren', 'eye-off'],
        ['clock', 'Taletid', 'timer'],
        ['archive', 'Tilpas startsiden', 'settings-2'],
        ['log', 'Undervisningslog', 'history'],
        ['pair', remote ? 'Forbindelse' : 'Forbind telefon', 'smartphone'],
      ];
      if (!remote)
        items.push(
          ['help', 'Genveje', 'keyboard'],
          ['clean', u.clean ? 'Vis betjening' : 'Skjul betjening', 'presentation'],
        );
      if (s.p >= 0)
        items.push(['schedule', 'Næste gang', 'calendar-days'], ['go:-1', 'Til start', 'house']);
      h =
        lights(s) + '<div class="tools">' +
        items
          .map(([a, l, ic]) => btn(['dark', 'go:-1', 'clean', 'night'].includes(a) ? a : 'open:' + a, l, ic))
          .join('') +
        '</div>';
      break;
    }
    case 'plan':
      h = plan(s, Math.max(0, p));
      break;
    case 'pause':
      h =
        '<p>Vælg antal minutter. Du kan ændre tiden undervejs.</p><div class="grid">' +
        [1, 2, 3, 5, 10, 15].map((m) => btn('pause:' + m, m + ' min')).join('') +
        '</div>';
      break;
    case 'wait': {
      const d = new Date(u.now() + 15 * 60000);
      h =
        '<form data-form="wait"><label>Undervisningsdel<select name="part">' +
        PARTS.map(
          (v, j) =>
            '<option value="' +
            j +
            '" ' +
            (j === Math.max(0, p) ? 'selected' : '') +
            '>' +
            v.name +
            ' · ' +
            e(partName(j)) +
            '</option>',
        ).join('') +
        '</select></label><label>Starttid<input type="time" name="time" required value="' +
        pad(d.getHours()) +
        ':' +
        pad(d.getMinutes()) +
        '"></label><small>Et passeret tidspunkt gælder i morgen. Start selve oplægget manuelt.</small>' +
        submit('Vis venteskærm') +
        '</form>';
      break;
    }
    case 'clock':
      h =
        '<div class="count talk"></div><div class="row">' +
        btn(
          'clock:toggle',
          s.clock.start ? 'Stop' : 'Start',
          s.clock.start ? 'pause' : 'play',
          'primary',
        ) +
        btn('clock:reset', 'Nulstil', 'rotate-ccw') +
        '</div><h3>Tidsmål</h3><div class="grid">' +
        [0, 30, 45, 60, 90]
          .map((t) => btn('clock:' + t, t ? t + ' min' : 'Intet', '', '', press(s.clock.goal === t)))
          .join('') +
        '</div>' +
        btn('clock:show', 'Vis på storskærmen', 'eye', 'wide', press(s.clock.show));
      break;
    case 'rec':
      h =
        '<p>Vælg første āyah. Istiʿādha vises før recitationen.</p>' +
        PAGES.map(
          ([a, b], j) =>
            '<h3>Side ' +
            (j + 1) +
            '</h3><div class="nums">' +
            seq(a, b)
              .map((n) => btn('rec:' + n, n, '', '', press(n === (+arg || startAyah(s)))))
              .join('') +
            '</div>',
        ).join('');
      break;
    case 'search':
      h =
        '<label for="search">Søg på dansk, arabisk eller versnummer</label><input id="search" type="search" autofocus placeholder="Fx 24 eller 36:24"><small>Vælg et vers for at vise det. Afslut for at gå tilbage.</small><div id="results">' +
        search('', s) +
        '</div>';
      break;
    case 'edit':
      h =
        ar(AY[arg]) +
        '<form data-form="edit"><label>Dansk · Āyah ' +
        arg +
        '<textarea name="value" maxlength="500" required rows="5">' +
        e(da(s, arg)) +
        '</textarea></label><small>Ændringen gemmes i storskærmens browser. Ord kobles først automatisk igen, når originalen er gendannet.</small>' +
        submit('Gem rettelse') +
        btn('edit:' + arg, 'Gendan original', 'rotate-ccw') +
        '</form>';
      break;
    case 'words':
      h =
        '<p>Tryk på et ord for at slå markeringen til eller fra.</p>' +
        [1, 2, 3]
          .map((n) =>
            btn(
              'color:' + n,
              ['', 'Guld', 'Grøn', 'Blå'][n],
              u.color === n && !u.enlarge ? 'check' : '',
              'wide color' + n,
            ),
          )
          .join('') +
        btn('enlarge', 'Vis næste ord stort', 'maximize-2', 'wide') +
        btn('clear', 'Ryd markeringer', 'eraser', 'wide');
      break;
    case 'word': {
      const word = tokens(AY[arg.slice(1).split('-')[0]])[+arg.split('-')[1]];
      h =
        ar(word) +
        '<form data-form="word"><label>Betydning (valgfri)<input name="mean" value="' +
        e(u.meanings[word] ?? translation(s, arg)) +
        '" maxlength="160"></label>' +
        submit('Vis på storskærmen') +
        '</form>';
      break;
    }
    case 'archive':
      h =
        '<p>Skjul afsluttede dele under “Tidligere dele”.</p>' +
        PARTS.map((v, j) =>
          list(
            'archive:' + j,
            v.name,
            partName(j),
            s.hidden.includes(j) ? 'eye-off' : 'eye',
            s.hidden.includes(j) ? '' : 'check',
          ),
        ).join('');
      break;
    case 'schedule':
      h =
        '<form data-form="schedule"><label class="inline"><input name="on" type="checkbox" ' +
        (s.next.on ? 'checked' : '') +
        '>Vis på afslutningssiden</label><label>Emne<input name="title" maxlength="140" placeholder="' +
        e(nextTitle(s)) +
        '" value="' +
        e(s.next.title) +
        '"></label><label>Dato og tid (valgfri)<input name="date" type="datetime-local" value="' +
        e(s.next.date) +
        '"></label>' +
        submit('Gem') +
        '</form>';
      break;
    case 'help':
      h = [
        ['→ / Mellemrum', 'Næste'],
        ['← / Page Up', 'Forrige'],
        ['1 – 5', 'Vælg del på startsiden'],
        ['R', 'Recitation'],
        ['P', 'Pause · 5 minutter'],
        ['B / .', 'Fokus på taler'],
        ['V', 'Venteskærm'],
        ['E / C', 'Markér ord / ryd'],
        ['F', 'Fuld skærm'],
        ['N', 'Skift tema · Andalus eller Film'],
        ['T', 'Skjul eller vis betjening'],
        ['M', 'Oversigt'],
        ['Esc', 'Tilbage'],
      ]
        .map(([a, b]) => '<p class="spread"><kbd>' + a + '</kbd>' + b + '</p>')
        .join('');
      break;
    case 'log':
      h =
        '<p>Sidste 400 visninger i denne browser.</p><div class="row">' +
        btn('copy', 'Kopiér', 'copy') +
        btn('open:reset', 'Ryd', 'trash-2') +
        '</div><pre>' +
        e(u.log.slice().reverse().join('\n')) +
        '</pre>';
      break;
    case 'reset':
      h = '<p>Den lokale log i denne browser slettes.</p>' + btn('reset', 'Ryd log', 'trash-2');
      break;
  }
  return (
    '<div class="sheetHead"><h2 id="modalHeading">' +
    e(title) +
    '</h2>' +
    ib('dismiss', 'Luk', 'x') +
    '</div><div class="sheetBody ' +
    k +
    '">' +
    h +
    '</div>'
  );
}
