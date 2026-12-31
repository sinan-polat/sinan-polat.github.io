/* Fire arbejdseksempler. Kun den valgte visning monteres, og input bevares ved faneskift. */
(() => {
  'use strict';
  const root=document.querySelector('#proever');
  if(!root) return;
  const en=document.documentElement.lang==='en', t=(da,eng)=>en?eng:da;
  const base=en?'../':'./';
  const locale=en?'en-GB':'da-DK';
  const fmt=(n,d=0)=>n.toLocaleString(locale,{minimumFractionDigits:d,maximumFractionDigits:d});
  const $=(s,el=root)=>el.querySelector(s);
  const el=(tag,cls,html='')=>{
    const a=document.createElement(tag);a.className=cls;a.innerHTML=html;return a;
  };
  const icon=d=>'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"/></svg>';
  const arrow=icon('M4 12h16M14 6l6 6-6 6');
  const download=icon('M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5');
  const zoom=icon('M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5');
  const go=(href,label)=>'<a class="pv-go" href="'+base+href+'">'+label+arrow+'</a>';
  const makeButton=(label,cls='')=>{const b=el('button',cls,label);b.type='button';return b;};
  const choices=(label,items,fn)=>{
    const g=el('div','pv-choice');g.setAttribute('role','group');g.setAttribute('aria-label',label);
    items.forEach((s,i)=>{
      const b=makeButton(s);b.setAttribute('aria-pressed',String(i===0));
      b.onclick=()=>{ for(const x of g.children)x.setAttribute('aria-pressed',String(x===b)); fn(i); };
      g.append(b);
    });return g;
  };
  const save=(blob,name)=>{
    const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;
    document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  };
  function research(panel) {
    const versions=[
      {
        img:'valg-foer',name:t('Før','Before'),
        alt:t('Skærmen kan kun sammenligne Ishøj med et andet sted i 2025.','The screen only compares Ishøj with another place in 2025.'),
        observation:t('En deltager skulle finde ændringen i mandater i Ishøj fra 2021 til 2025. Min prototype lod kun brugeren vælge to forskellige steder i samme år.','A participant needed to compare council seats in Ishøj in 2021 and 2025. My prototype only let them compare two places in the same year.'),
        rows:[[t('Pilot · med hjælp','Pilot · with help'),128,21]],
        hint:t('Man kunne vælge to steder, men kun ét år.','Two places, only one year.')
      },
      {
        img:'valg-sammenlign',name:t('Efter','After'),
        alt:t('Valget Udvikling over tid med to valgår og en kolonne, der viser forskellen.','The new time comparison shows two election years and a column for the difference.'),
        observation:t('Jeg skilte sted og tid ad. Med »Udvikling over tid« står begge år ved siden af hinanden. Første sætning fortæller, hvem der fik flest mandater, og hvad der ændrede sig.','I separated place and time. The new view puts both years side by side. The first sentence names the leading party and the change in seats.'),
        rows:[[t('Test 1 · uden hjælp','Test 1 · unaided'),29,5],[t('Test 2 · uden hjælp','Test 2 · unaided'),18,3]],
        hint:t('Én kommune, to valgår og forskellen i første sætning.','One place, two years, the difference in the first sentence.')
      }
    ];
    const side=el('div','pv-side','<h3>'+t('»Hvilket år er jeg i?«','“Which year am I in?”')+'</h3>');
    const status=el('div','pv-research');status.setAttribute('aria-live','polite');
    const change=choices(t('Vis designet','Show design'),[t('Før ændringen','Before the change'),t('Efter ændringen','After the change')],show);
    side.append(change,status,el('p','pv-note',t('Tre personer, samme opgave i Valg.dk. Tiderne gælder kun disse test.','Three people, one task in Valg.dk. Timings apply to these sessions only.')),el('div','',go('cases/valg/index.html#brugertest',t('Se testgrundlag og resultater','See the research and results · DA'))));
    const fig=el('figure','pv-screen');
    const button=makeButton('<img width="2196" height="1563" loading="lazy" alt=""><span>'+zoom+'</span>','pv-zoom');
    button.setAttribute('aria-haspopup','dialog');
    const caption=el('figcaption','');
    fig.append(button,caption);panel.append(side,fig);

    const dialog=el('dialog','pv-detail');
    dialog.setAttribute('aria-label',t('Sammenligning i Valg.dk','Valg.dk comparison'));
    const tools=el('div','pv-tools');
    const picker=choices(t('Vis designet','Show design'),versions.map(v=>v.name),show);
    const magnify=makeButton('','pv-magnify');
    const close=makeButton(t('Luk','Close')+icon('m6 6 12 12M6 18 18 6'));
    close.autofocus=true;
    tools.append(picker,magnify,close);
    const viewer=el('div','pv-photo');
    const photo=makeButton('<img width="4140" height="3000" alt="">');
    const big=$('img',photo);
    viewer.append(photo);dialog.append(tools,viewer);document.body.append(dialog);

    let active=0;
    function setZoom(on,event){
      const bounds=photo.getBoundingClientRect();
      viewer.classList.toggle('is-zoomed',on);
      const label=on?t('Vis hele billedet','Fit image'):t('Forstør','Zoom in');
      magnify.innerHTML=icon('M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0M16 16l6 6M6.5 10h7'+(on?'':'M10 6.5v7'))+'<span>'+label+'</span>';
      magnify.setAttribute('aria-label',label);
      photo.setAttribute('aria-label',label+' · '+big.alt);
      if(on&&event?.detail){
        const x=(event.clientX-bounds.left)/bounds.width;
        const y=(event.clientY-bounds.top)/bounds.height;
        viewer.scrollTo(x*photo.offsetWidth-viewer.clientWidth/2,y*photo.offsetHeight-viewer.clientHeight/2);
      }else viewer.scrollTo(0,0);
    }
    photo.onclick=e=>setZoom(!viewer.classList.contains('is-zoomed'),e);
    magnify.onclick=()=>setZoom(!viewer.classList.contains('is-zoomed'));
    close.onclick=()=>dialog.close();
    dialog.onclick=e=>{if(e.target===dialog)dialog.close();};

    // Udsnittet og den fulde skærm kommer fra samme version af prototypen.
    function showFull(){
      const v=versions[active];
      big.src=base+'img/p/'+v.img+'.webp?v=2';big.alt=v.alt;
      setZoom(false);
    }
    button.onclick=()=>{showFull();dialog.showModal();};
    function show(i){
      active=i;
      const v=versions[i];
      for(const group of [change,picker]){
        Array.from(group.children).forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
      }
      const img=$('img',button);
      img.src=base+'img/p/'+v.img+'-udsnit.webp';img.alt=v.alt;
      button.setAttribute('aria-label',t('Se hele skærmen','View full screen')+' · '+v.alt);
      caption.textContent=v.hint;
      status.innerHTML='<p>'+v.observation+'</p><ul>'+v.rows.map(([label,sec,clicks])=>
        '<li><span>'+label+'</span><b>'+sec+t(' sek.',' s')+'</b><b>'+clicks+t(' klik',' clicks')+'</b></li>').join('')+'</ul>';
      if(dialog.open)showFull();
    }
    show(0);
  }

  function journey(panel){
    const paths=[
      [t('En skitse','A sketch'),'beslag.jpg',t('40 stk. som på min skitse. Hvad koster det at få lavet en tegning?','40 like the one in my sketch. What would a drawing cost?'),t('Ikke afklaret','Undecided'),t('Bed om de mål, der mangler på skitsen.','Ask for missing dimensions on the sketch.')],
      [t('En CAD-fil','A CAD file'),'beslag.step',t('Jeg har en 3D-model og skal bruge en fil til laserskæring.','I have a 3D model and need a laser cutting file.'),'DXF',t('Kontrollér, om modellen kan udfoldes, og aftal materialetykkelse.','Check if the file unfolds and confirm the material thickness.')],
      [t('Kun en idé','Just an idea'),'',t('Jeg skal have lavet et beslag til en hylde. Jeg har ingen tegning endnu.','I need a bracket for a shelf. I don’t have a drawing yet.'),t('Ikke afklaret','Undecided'),t('Spørg, hvordan beslaget skal bruges, og hvilke mål det skal passe til.','Ask about the intended use and the space available.')]
    ];
    const labels=[t('Opgave','Task'),t('Kontakt','Contact'),t('Modtagelse','Handover')];
    const insights=[
      [t('Hvad har kunden klar?','What does the customer have?'),t('På ProCAD skal en smed kunne bede om en pris uden at kende navnet på ydelsen. Prøv at starte med en skitse, en fil eller bare en idé.','A metalworker should be able to request a quote without knowing the name of the service. Start with a sketch, a file or just an idea.')],
      [t('Hvordan skal vi svare?','How should we reply?'),t('Kunden har beskrevet opgaven. Nu giver det mening at spørge om kontakt. Vælger kunden et opkald, bliver telefonnummeret obligatorisk.','The customer has described the task. Now there is a reason to ask for contact details. If they want a call, the phone number becomes required.')],
      [t('Kan tegneren gå videre?','Can the draughtsperson act?'),t('Her viser jeg mit forslag til, hvad tegneren bør se. Hvis en oplysning mangler, er næste skridt et konkret spørgsmål til kunden.','Here’s how I would present the request to the draughtsperson. If something is missing, the next step is a specific question for the customer.')]
    ];
    const left=el('div','pv-side');
    const right=el('div','pv-journey');
    const desc=el('div','');desc.setAttribute('aria-live','polite');
    const switcher=choices(t('Kundens udgangspunkt','Starting point'),paths.map(a=>a[0]),i=>{path=i;render(0);});
    left.append(desc,switcher,el('p','pv-note',t('Forenklet demo med fiktive eksempler. Ingen oplysninger sendes.','Simplified demo with sample details. Nothing is sent.')),el('div','',go('cases/procad/index.html#brugerrejse',t('Se ProCADs formular','Explore ProCAD · DA'))));
    panel.append(left,right);
    let path=0,phone=false;
    const steps=el('ol','pv-steps');
    for(const [i,s] of labels.entries())steps.append(el('li','','<b>'+(i+1)+'</b>'+s));
    const form=el('div','pv-form');const nav=el('div','pv-nav');
    right.append(steps,form,nav);
    const row=(k,v)=>'<div><dt>'+k+'</dt><dd>'+v+'</dd></div>';
    function render(step,focus=false){
      const [,file,example,service,prompt]=paths[path];
      const [title,text]=insights[step];
      desc.innerHTML='<h3>'+title+'</h3><p>'+text+'</p>';
      switcher.hidden=step!==0;
      [...steps.children].forEach((e,i)=>{
        if(i===step)e.setAttribute('aria-current','step');else e.removeAttribute('aria-current');
      });
      const heading=el('h4','',['ProCAD',t('Dine oplysninger','Your details'),t('Ny forespørgsel','New enquiry')][step]);
      heading.tabIndex=-1;
      form.replaceChildren(heading);
      if(step===0){
        const note=el('div','pv-sample','<p>'+example+'</p>');
        if(file){
          const sample=path===0?'3d/skive/tskitse-t.png.webp':'cases/procad/staalbeslag.webp';
          const a=el('div','pv-file','<img src="'+base+sample+'" alt=""><b>'+file+'</b>');
          note.prepend(a);
        }
        form.append(note,el('dl','',row(t('Ydelse','Service'),service)));
      }else if(step===1){
        const contact=el('dl','');contact.setAttribute('aria-live','polite');
        function contactInfo(){
          contact.innerHTML=row(t('Navn','Name'),'Alex Jensen')+row('E-mail','alex@example.com')+row(t('Telefon','Phone'),phone?t('Påkrævet ved opkald','Required for a call'):t('Valgfrit','Optional'));
        }
        const g=choices(t('Ønsket svar','Reply by'),['Mail',t('Ring mig op','Call me')],i=>{phone=!!i;contactInfo();});
        g.children[+phone].click();form.append(g,contact);
      }else{
        form.append(el('dl','',row(t('Grundlag','Request'),file||t('Beskrivelse','Description'))+row(t('Ydelse','Service'),service)+row(t('Svar via','Reply by'),phone?t('Telefon','Phone'):'Mail')),el('div','pv-follow','<b>'+t('Næste skridt','Next step')+'</b><p>'+prompt+'</p>'));
      }
      nav.replaceChildren();
      if(step>0){
        const back=makeButton(t('Tilbage','Back'));back.onclick=()=>render(step-1,true);nav.append(back);
      }
      const next=makeButton([t('Til kontakt','Contact details'),t('Se henvendelsen','View request'),t('Prøv en anden vej','Try another path')][step]+arrow,'pv-forward');
      next.onclick=()=>render((step+1)%3,true);nav.append(next);
      if(focus){
        const target=step===0?$('button[aria-pressed=true]',switcher):heading;
        target.focus({preventScroll:true});
        if(matchMedia('(max-width:820px)').matches)panel.scrollIntoView({block:'start',behavior:'instant'});
      }
    }
    render(0);
  }

  function business(panel){
    const labels=[t('Andel, der sender','Completion rate'),t('Heraf klar til tilbud','Of these, ready to quote')];
    const left=el('div','pv-side','<h3>'+t('Er flere svar altid bedre?','Are more enquiries better?')+'</h3><p>'+t('Jeg ville måle, hvor ofte ProCAD kan give en pris uden at bede om flere oplysninger. Prøv at ændre tallene for en kortere formular.','I would measure how often ProCAD can quote without a follow-up. Change the assumptions for a shorter form.')+'</p>');
    const right=el('div','pv-model');
    panel.append(left,right);
    const values=[60,60];
    function slider(name,i){
      const label=el('label','pv-slider','<span>'+name+'</span><b></b><input type="range" min="0" max="100" step="1" value="'+values[i]+'" aria-label="'+name+'">');
      const input=$('input',label);
      input.oninput=()=>{values[i]=+input.value;paint();};
      return label;
    }
    const ranges=labels.map(slider);
    const reset=makeButton(t('Nulstil eksempel','Reset example'),'pv-reset');
    reset.onclick=()=>{values[0]=60;values[1]=60;paint();};
    left.append(...ranges,reset,el('div','',go('cases/procad/index.html#maaleplan',t('Se min måleplan','See how I would measure it · DA'))));
    right.innerHTML='<h4>'+t('Fra 100 startede formularer','From 100 form starts')+'</h4>'+'<div class="pv-bar"><p></p><div><i></i><i></i></div></div>'.repeat(2)+
      '<div class="pv-key"><span>'+t('Klar til tilbud','Ready to quote')+'</span><span>'+t('Mangler svar','Need follow-up')+'</span><span>'+t('Ikke sendt','Abandoned')+'</span></div>'+
      '<div class="pv-out" aria-live="polite"></div><p class="pv-note">'+t('Regneeksempel med fiktive tal. ProCAD er i test.','Illustrative numbers. ProCAD is still in testing.')+'</p>';
    const bars=right.querySelectorAll('.pv-bar');
    function paint(){
      const [sent,ready]=values;
      const actual=sent*ready/100;
      const delta=Math.round((actual-32)*100)/100;
      ranges.forEach((g,i)=>{
        const input=$('input',g);
        $('b',g).textContent=input.value=values[i];
        $('b',g).textContent+=' %';
        input.setAttribute('aria-valuetext',values[i]+' %');
        input.style.setProperty('--pos',values[i]+'%');
      });
      const n=k=>fmt(k,Number.isInteger(k)?0:2).replace(/([.,]\d)0$/,'$1');
      [[40,32],[sent,actual]].forEach(([submitted,done],i)=>{
        const bar=bars[i], [a,b]=bar.querySelectorAll('i');
        $('p',bar).innerHTML='<b>'+(i?t('Kort formular','Short form'):t('Udgangspunkt','Baseline'))+'</b><span>'+n(done)+t(' klar af ',' ready out of ')+submitted+t(' sendt',' submitted')+'</span>';
        a.style.width=done+'%';b.style.width=(submitted-done)+'%';
      });
      const result=delta===0?t('Samme antal klar til tilbud','Same number ready to quote'):
        n(Math.abs(delta))+' '+(delta<0?t('færre','fewer'):t('flere','more'))+t(' klar til tilbud',' ready to quote');
      const needed=sent>=32?Math.ceil(3200/sent):null;
      const note=needed===null?t('Selv hvis alle kan prissættes, er der færre end 32 henvendelser.','Even if every enquiry is ready, there are fewer than 32 submissions.'):
        t('Med '+sent+' henvendelser skal du sætte skyderen på mindst '+needed+' % for at nå 32 klar til tilbud.','With '+sent+' submissions, set the slider to at least '+needed+'% to match the baseline of 32.');
      $('.pv-out',right).innerHTML='<b>'+result+'</b><p>'+note+'</p>';
    }
    paint();
  }

  function development(panel,place){
    const left=el('div','pv-side','<h3>'+t('Hvor mange stemte?','How many voted?')+'</h3><p>'+t('Jeg har bygget videre på Valg.dk som en lille datavisning. Vælg en kommune, og hent figuren til en præsentation eller tallene til et regneark.','I adapted the election prototype into a small data tool. Choose a municipality and download a chart for a presentation or the numbers for a spreadsheet.')+'</p>');
    const figure=el('figure','pv-chart','<canvas role="img"></canvas>');
    const canvas=$('canvas',figure);
    const data=window.valgdeltagelse, [first]=data;
    const total=first[2].map((_,i)=>data.reduce(([x,y],a)=>[x+a[2][i][0],y+a[2][i][1]],[0,0]));
    const all=[['land',t('Hele landet','All Denmark'),total],...data];
    const field=el('label','pv-select',t('Kommune','Municipality')+'<select></select>');
    const select=$('select',field);
    for(const [id,title] of all)select.add(new Option(title,id));
    const outcome=el('p','pv-answer');outcome.setAttribute('aria-live','polite');
    const actions=el('div','pv-actions');
    const png=makeButton(download+t('Hent figur','Save chart'),'btn');
    const csv=makeButton(download+'CSV','btn alt');
    csv.setAttribute('aria-label',t('Hent de fem valgår som CSV','Download five election years as CSV'));
    const table=el('details','pv-table','<summary>'+t('Se tallene i en tabel','View the data table')+'</summary><table></table>');
    const info=el('p','pv-note',t('Selvstændigt eksempel med tal fra Danmarks Statistik, KVRES.','Independent example using Statistics Denmark data, KVRES.'));
    left.append(field,outcome,actions,info);actions.append(png,csv);
    figure.append(table);panel.append(left,figure);
    let list=[],file;
    png.onclick=()=>canvas.toBlob(blob=>{if(blob)save(blob,file+'.png');else info.textContent=t('Kunne ikke gemme. Prøv CSV.','Could not save. Try CSV.');});
    csv.onclick=()=>{
      const comma=en?',':';';
      const text=list.map(row=>row.map(x=>'"'+String(x).replaceAll('"','""')+'"').join(comma)).join('\r\n');
      save(new Blob(['\uFEFF',text],{type:'text/csv;charset=utf-8'}),file+'.csv');
    };
    function draw(id){
      const [key,name,pairs]=all.find(a=>a[0]===id)||all.find(a=>a[0]==='ishoj');
      select.value=key;
      const rows=pairs.map(([cast,eligible],i)=>{
        const rate=cast/eligible*100;
        return {year:2009+i*4,rate,label:fmt(rate,1)+(en?'%':' %'),cast,eligible};
      });
      const last=rows.at(-1);
      const diff=Math.round((last.rate-rows.at(-2).rate)*10)/10;
      const word=diff>0?t('højere','higher'):t('lavere','lower');
      const comparison=diff===0?t('Samme andel som i 2021.','The same proportion as in 2021.'):
        t('Det er '+fmt(Math.abs(diff),1)+' procentpoint '+word+' end i 2021.',fmt(Math.abs(diff),1)+' percentage points '+word+' than in 2021.');
      outcome.textContent=t('I 2025 stemte '+fmt(last.cast)+' af '+fmt(last.eligible)+' vælgere. ','In 2025, '+fmt(last.cast)+' of '+fmt(last.eligible)+' eligible voters voted. ')+comparison;
      const headers=[t('År','Year'),t('Stemte','Voted'),t('Valgret','Eligible'),t('Andel','Turnout')];
      const values=rows.map(r=>[r.year,r.cast,r.eligible,r.label]);
      list=[[t('Område','Area'),...headers],...values.map(row=>[name,...row])];
      $('table',table).innerHTML='<caption class="vh">'+name+'</caption><thead><tr>'+headers.map(h=>'<th scope="col">'+h+'</th>').join('')+'</tr></thead><tbody>'+values.map(([year,a,b,v])=>'<tr><th scope="row">'+year+'</th><td>'+fmt(a)+'</td><td>'+fmt(b)+'</td><td>'+v+'</td></tr>').join('')+'</tbody>';
      canvas.setAttribute('aria-label',name+' · '+rows.map(r=>r.year+' '+r.label).join(', '));
      file=(en?'turnout-':'valgdeltagelse-')+key;
      window.proeveGrafik.chart(canvas,name,rows,en);
    }
    select.onchange=()=>{draw(select.value);fragment('valgdata/'+select.value);};
    draw(place);
    document.fonts.ready.then(()=>draw(select.value));
    return draw;
  }

  const tools=[
    ['test',t('Brugertest','User tests'),research],
    ['rejse',t('Brugerrejse','Journey'),journey],
    ['analyse',t('Forretning','Business'),business],
    ['valgdata',t('Udvikling','Development'),development]
  ];
  const tabs=el('div','pv-tabs');tabs.setAttribute('role','tablist');
  tabs.setAttribute('aria-label',t('Arbejdseksempler','Work samples'));
  const items=tools.map(([key,label,setup],i)=>{
    const tab=makeButton(label), panel=el('div','pv-panel pv-'+key);
    tab.id='pv-tab-'+key;panel.id='pv-view-'+key;panel.hidden=true;
    tab.setAttribute('role','tab');tab.setAttribute('aria-controls',panel.id);
    panel.setAttribute('role','tabpanel');panel.setAttribute('aria-labelledby',tab.id);
    tabs.append(tab);root.append(panel);
    tab.onclick=()=>{show(i);fragment(key);};
    tab.onkeydown=e=>{
      const k=e.key;
      if(!['ArrowLeft','ArrowRight','Home','End'].includes(k))return;
      e.preventDefault();
      const j=k==='Home'?0:k==='End'?tools.length-1:(i+(k==='ArrowLeft'?-1:1)+tools.length)%tools.length;
      items[j].tab.focus();items[j].tab.click();
    };
    return {tab,panel,setup};
  });
  function show(n,place){
    items.forEach(({tab,panel},i)=>{
      panel.hidden=i!==n;tab.tabIndex=i===n?0:-1;tab.setAttribute('aria-selected',String(i===n));
    });
    const v=items[n];
    if(!v.ready){v.refresh=v.setup(v.panel,place);v.ready=true;}
    else if(place)v.refresh?.(place);
  }
  function fragment(key){
    try{history.replaceState(history.state,'','#'+key);}catch{}
  }
  function route(){
    const [key,place]=location.hash.slice(1).split('/');
    const i=tools.findIndex(([k])=>k===key);
    if(i===-1&&key!=='proever')return;
    show(Math.max(0,i),place);
    if(i>=0)requestAnimationFrame(()=>root.scrollIntoView({behavior:'instant',block:'start'}));
  }
  $('.pv-top').append(tabs);show(0);$('.pv-fallback').remove();
  document.querySelectorAll('a[href="#proever"]').forEach(a=>a.addEventListener('click',()=>show(0)));
  window.addEventListener('hashchange',route);
  if(document.readyState==='complete')route();else window.addEventListener('load',route,{once:true});
})();
