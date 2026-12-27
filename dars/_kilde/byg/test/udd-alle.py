# Alle forklaringer tegnet på en smal telefon: stikker noget ud, mangler noget, og hvor lange er de?
import asyncio,sys,json,os
from playwright.async_api import async_playwright
U=os.environ.get('DARS','http://127.0.0.1:8080/dars/'); VIS=[a for a in sys.argv[1:] if a!='mork']
JS='''async()=>{
 const A=await import('./js/uddyb.js'),{D}=await import('./js/data.js'),{h}=await import('./js/ui.js'); await new Promise(r=>setTimeout(r,1200)); const ud=[], hoej=[]
 for(const id of Object.keys(D.dyb)){ const u=A.uddybLek(id); if(!u){ud.push([id,'intet']);continue}
  const b=h('div',{st:'position:fixed;inset:0;overflow:auto;background:var(--bg);z-index:99;padding:8px 18px'},u); document.body.append(b)
  const ude=[...b.querySelectorAll('*')].filter(x=>{const r=x.getBoundingClientRect(); return r.width&&(r.right>innerWidth-10||r.left<10)&&!x.closest('svg')}).map(x=>x.className+':'+x.textContent.slice(0,40)).slice(0,2)
  if(ude.length) ud.push([id,'ude',ude]); hoej.push([id,Math.round(u.getBoundingClientRect().height)]); const t=u.textContent; if(/[\\[\\]{}|⟦⟧¦]|undefined|null/.test(t)) ud.push([id,'tegn',t.match(/.{0,20}([\\[\\]{}|⟦⟧¦]|undefined|null).{0,20}/)[0]]); b.remove() }
 return {ud,hoej:hoej.sort((a,b)=>b[1]-a[1]).slice(0,4),n:hoej.length}
}'''
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        c=await b.new_context(viewport={'width':375,'height':812},device_scale_factor=2,is_mobile=True,has_touch=True,locale='da-DK',color_scheme='dark' if 'mork' in sys.argv else 'light')
        await c.route('**/functions/v1/**',lambda r: r.fulfill(status=200,content_type='application/json',body='{"rev":1}'))
        g=await c.new_page(); g.on('pageerror',lambda e: print('FEJL',str(e)[:300])); await g.goto(U); await g.wait_for_timeout(1200); x=await g.evaluate(JS); print(x['n'],'forklaringer, højeste',x['hoej'],'fund',len(x['ud']))
        for f in x['ud'][:20]: print(json.dumps(f,ensure_ascii=False))
        for i in VIS:
            await g.evaluate("async(i)=>{const A=await import('./js/uddyb.js'); A.uddybArk(i)}",i); await g.wait_for_timeout(700); await g.evaluate("()=>{const a=document.querySelector('.ark'); a.style.maxHeight='none'; a.style.top='0'; a.style.bottom='auto'; a.querySelector('.indh').style.overflow='visible'}"); h=await g.evaluate("()=>Math.ceil(document.querySelector('.ark').getBoundingClientRect().height)+20"); await g.set_viewport_size({'width':375,'height':h}); await g.wait_for_timeout(200); await g.screenshot(path=f'/tmp/s/ua_{i}.png'); await g.set_viewport_size({'width':375,'height':812}); await g.evaluate("()=>document.querySelector('.ark [aria-label=Luk]').click()"); await g.wait_for_timeout(600)
        await b.close()
asyncio.run(main())
