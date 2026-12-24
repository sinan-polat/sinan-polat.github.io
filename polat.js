(()=>{
const el=(tag,text)=>{const a=document.createElement(tag);a.textContent=text;return a}
const ref=document.querySelector('#citater')
if(ref){
 const section=el('section','');section.className='sec cv1'
 section.append(el('h2','Anbefalinger'))
 ref.closest('section').after(section);section.append(ref)
 for(const x of window.anbefalinger.filter(x=>x.tekst.trim())){
 const q=el('blockquote','»'+x.tekst+'«');q.append(el('cite',x.navn+', '+x.rolle));ref.append(q)
 }
}
const filter=document.querySelector('#filter')
if(filter){
 const gallery=document.querySelector('.gallery')
 for(const p of [...window.nyeProjekter].reverse()){
 const a=el('a','');a.className='pj';a.href="../"+p.link.replace(/^\//,"").replace(/\/$/,"/index.html");a.dataset.fag=p.fag
 const st=el('span','');st.className='st s-lydo';const img=new Image();img.src="../"+p.billede.replace(/^\//,"");img.alt='';st.append(img)
 const tx=el('span','');tx.className='tx';let k=el('span',p.type);k.className='kind';tx.append(el('h2',p.titel),k,el('p',p.tekst));a.append(st,tx);gallery.prepend(a)
 }
 const extra=document.querySelector('#flere')
 const groups={valg:'Web',procad:'Web',folk:'Grafik',tryk:'Grafik',hika:'Film',lydo:'Film',danmark:'Grafik',nyhedsbreve:'Grafik','too-good-to-go':'Web',dekra:'Film'}
 const items=[...gallery.children,...extra.querySelectorAll('li')]
 const label=i=>i.dataset.fag||groups[i.id||i.querySelector('a').pathname.replace(/index\.html$/,'').split('/').filter(Boolean).pop()]
 for(const name of new Set(['Alle',...items.map(label).filter(Boolean)])){
 let b=el('button',name);b.setAttribute('aria-pressed',name==='Alle');filter.append(b)
 b.onclick=()=>{for(const other of filter.children)other.setAttribute('aria-pressed',other===b)
 for(const item of items)item.hidden=name!=='Alle'&&label(item)!==name
 extra.hidden=!extra.querySelector('li:not([hidden])')
 }
 }
}
const pics=[...document.querySelectorAll('main .fig img,main .trin img,main .pair img')].filter(i=>!i.closest('a,button')&&i.alt)
if(pics.length){
 const d=el('dialog','');d.id='detail';d.setAttribute('aria-label','Billedvisning')
 const top=el('header',''),label=el('p',''),close=el('button','Luk'),prev=el('button','←'),next=el('button','→'),image=new Image()
 prev.setAttribute('aria-label','Forrige billede');next.setAttribute('aria-label','Næste billede');label.setAttribute('aria-live','polite')
 top.append(label,prev,next,close);d.append(top,image);document.body.append(d)
 let n=0,list=pics
 function show(i){d.classList.remove('enlarged');n=(i+list.length)%list.length;image.src=list[n].src;image.alt=list[n].alt;label.textContent=(n+1)+' / '+list.length+' · '+image.alt;prev.hidden=next.hidden=list.length===1}
 function open(i){show(i);d.showModal();close.focus()}
 pics.forEach((img,i)=>{img.tabIndex=0;img.setAttribute('role','button');img.setAttribute('aria-label','Forstør '+img.alt);img.classList.add('zoomable');img.onclick=()=>{list=pics;open(i)};img.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();img.click()}}})
 image.title='Tryk for at zoome'
 image.tabIndex=0;image.setAttribute('role','button')
 const frame=el('div','');frame.className='frame';d.append(frame);frame.append(image)
 image.onclick=()=>{d.classList.toggle('enlarged');frame.scrollTo(0,0)}
 image.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();image.click()}}
 next.onclick=()=>show(n+1);prev.onclick=()=>show(n-1);close.onclick=()=>d.close()
 d.onkeydown=e=>{if(e.key==='ArrowRight')next.click();if(e.key==='ArrowLeft')prev.click()}
 d.onclick=e=>{if(e.target===d)d.close()}
 const demo=document.querySelector('[data-demo]')
 if(demo)demo.onclick=()=>{list=pics.filter(i=>/valg-(forside|sammenlign|storskaerm)\.webp/.test(i.src));open(0)}
}
})()
