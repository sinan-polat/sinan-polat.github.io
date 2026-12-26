# Viser alle kort i alle måder på en smal telefon og leder efter tekst uden for kanten, tomme valg og dobbelte svar
import asyncio,sys,json
from playwright.async_api import async_playwright
B=next((int(a[2:]) for a in sys.argv if a.startswith('b=')),375)
JS='''async([ids,m])=>{
 const T=await import('/dars/js/traening.js'),{D}=await import('/dars/js/data.js'); const ud=[], v=(ms)=>new Promise(r=>setTimeout(r,ms))
 const ude=(e)=>[...e.querySelectorAll('*')].filter(x=>{const r=x.getBoundingClientRect(); return r.width&&(r.right>innerWidth+1||r.left<-1)&&!x.closest('svg')}).map(x=>x.className+':'+x.textContent.slice(0,40)).slice(0,2)
 const kt=T.koer(ids.map(id=>({id,m})),{titel:'t',udenGentag:true}); await v(60)
 for(const id of ids){ const o=[...document.querySelectorAll('.op')].pop(); const u=ude(o); if(u.length) ud.push([id,m,'ude',u])
  const t=[...o.querySelectorAll('.valg button')].map(x=>x.textContent); if(t.length&&(new Set(t).size!==t.length||t.length<4||t.some(x=>!x.trim()))) ud.push([id,m,'valg',t])
  if(['mc','mcr','hul'].includes(m)&&!t.length) ud.push([id,m,'ingen valg'])
  kt.naeste(); await v(24) }
 await v(40); [...document.querySelectorAll('.fuld button')].find(x=>x.textContent==='Slut')?.click(); await v(220); return ud }'''
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        c=await b.new_context(viewport={'width':B,'height':760},is_mobile=True,has_touch=True,locale='da-DK',timezone_id='Europe/Copenhagen',service_workers='block',reduced_motion='reduce')
        await c.route('**/functions/v1/**',lambda r: r.fulfill(status=200,content_type='application/json',headers={'access-control-allow-origin':'*'},body='{"rev":1}'))
        g=await c.new_page(); g.on('pageerror',lambda e: print('FEJL',str(e)[:300]))
        await g.goto('http://127.0.0.1:8080/dars/'); await g.wait_for_timeout(900)
        K=list(json.load(open('/home/claude/sinan-polat.github.io/dars/data/ord.json'))['kort'].items()); F=0
        for m in ('ny','mc','mcr','hul','ar','da','byg'):
            ids=[i for i,k in K if m!='byg' or (len(k['x'].split(' '))<=7 and '…' not in k['x'])]
            for a in range(0,len(ids),60):
                for x in await g.evaluate(JS,[ids[a:a+60],m]): F+=1; print(json.dumps(x,ensure_ascii=False)[:260])
            print(m,len(ids),flush=True)
        print('fund',F); await b.close()
asyncio.run(main())
