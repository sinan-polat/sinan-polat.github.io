# Går alle opgaver i lektioner og læsestykker igennem på en smal telefon: kan de løses, dømmes det rigtige svar rigtigt, og stikker noget ud over kanten?
import asyncio,sys,json
from playwright.async_api import async_playwright
UA='Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1'
B=next((int(a[2:]) for a in sys.argv if a.startswith('b=')),375)
JS='''async(ids)=>{
 const T=await import('/dars/js/traening.js'),{D}=await import('/dars/js/data.js'),{rens}=await import('/dars/js/ui.js'); const ud=[], v=(ms)=>new Promise(r=>setTimeout(r,ms)); let sam=''
 const ude=(e)=>[...e.querySelectorAll('*')].filter(x=>{const r=x.getBoundingClientRect(); return r.width&&(r.right>innerWidth+1||r.left<-1)&&!x.closest('svg')&&!x.classList.contains('tab')&&!x.closest('.tabel')}).map(x=>x.className+':'+x.textContent.slice(0,30)).slice(0,2)
 T.koer(ids.map(id=>({id,m:'opg'})),{titel:'t',udenGentag:true,faerdig:()=>{sam='f'}}); await v(120)
 for(const id of ids){
  const o=[...document.querySelectorAll('.op')].pop(), p=D.opg[id]; const u1=ude(o); if(u1.length) ud.push([id,p.lek,'ude før',u1])
  if(p.k==='tap'){ const w=p.a.split(' ').filter(Boolean),b=o.querySelectorAll('.tapord button'); if(b.length!==w.length) ud.push([id,p.lek,'antal ord']); w.forEach((x,i)=>{if(x.includes('['))b[i].click()}); await v(320) }
  else if(p.k==='ord'){ for(const w of rens(p.a).split(' ').filter(Boolean)){ const b=[...o.querySelectorAll('.bakke button.brik')].find(x=>x.o===w); if(!b){ud.push([id,p.lek,'brik mangler',w]);break} b.click(); await v(30)} await v(60); [...o.querySelectorAll('button')].find(x=>x.textContent==='Tjek')?.click() }
  else { const vis=[...o.querySelectorAll('.valg button')]; const r=rens(p.o[0]).replace(/[⟦⟧]/g,''); const n=(s)=>s.replace(/[\\u2060\\u200c\\u200d]/g,''); const b=vis.filter(x=>n(x.textContent)===n(r)); if(b.length!==1) ud.push([id,p.lek,'svar ikke entydigt',b.length,r,vis.map(x=>x.textContent)]); (b[0]||vis[0]).click() }
  await v(110); const d=o.querySelector('.dom'); if(!d||!d.classList.contains('ja')) ud.push([id,p.lek,'dømt forkert',d?d.textContent.slice(0,80):'ingen dom'])
  const u2=ude(o); if(u2.length) ud.push([id,p.lek,'ude efter',u2])
  const k=[...o.querySelectorAll('.bund button')].pop(); if(!k){ud.push([id,p.lek,'ingen knap']);break} k.click(); await v(90)
 }
 await v(100); if(sam!=='f') ud.push(['ikke færdig',ids[0]]); [...document.querySelectorAll('.fuld button')].find(x=>x.textContent==='Slut')?.click(); await v(250); return ud }'''
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        c=await b.new_context(viewport={'width':B,'height':760},is_mobile=True,has_touch=True,user_agent=UA,locale='da-DK',timezone_id='Europe/Copenhagen',service_workers='block',reduced_motion='reduce')
        await c.route('**/functions/v1/**',lambda r: r.fulfill(status=200,content_type='application/json',headers={'access-control-allow-origin':'*'},body='{"rev":1}'))
        g=await c.new_page(); g.on('pageerror',lambda e: print('FEJL',str(e)[:300]))
        await g.goto('http://127.0.0.1:8080/dars/'); await g.wait_for_timeout(900)
        L=[[o['id'] for o in l['o']] for n in ('lektioner','laes') for l in json.load(open(f'/home/claude/sinan-polat.github.io/dars/data/{n}.json'))]; F=0; N=0
        for ids in L:
            r=await g.evaluate(JS,ids); N+=len(ids)
            for x in r: F+=1; print(json.dumps(x,ensure_ascii=False))
        print('opgaver',N,'fund',F); await b.close()
asyncio.run(main())
