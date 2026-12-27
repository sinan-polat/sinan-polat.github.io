# Alle eksempler ord for ord på en smal telefon, og ordets uddybning efter et forkert svar
import asyncio,sys,json,os
from playwright.async_api import async_playwright
U=os.environ.get('DARS','http://127.0.0.1:8080/dars/'); VIS=[a for a in sys.argv[1:] if a!='mork']
JS='''async()=>{
 const A=await import('./js/uddyb.js'),{D}=await import('./js/data.js'),{h}=await import('./js/ui.js'); await new Promise(r=>setTimeout(r,1200)); const ud=[]; let n=0
 const b=h('div',{st:'position:fixed;inset:0;overflow:auto;background:var(--bg);z-index:99;padding:8px 18px'}); document.body.append(b)
 for(const [id,k] of Object.entries(D.kort)){ const o=A.ordForOrd(k,id); if(!o){ud.push([id,'intet']);continue} b.replaceChildren(o); n++
  const u=[...b.querySelectorAll('*')].filter(x=>{const r=x.getBoundingClientRect(); return r.width&&(r.right>innerWidth-14||r.left<14)}).map(x=>x.textContent.slice(0,40)).slice(0,1); if(u.length) ud.push([id,'ude',u]); if(!o.querySelector('.maal')) ud.push([id,'intet mål']); if(/undefined|[\\[\\]]/.test(o.textContent)) ud.push([id,'tegn',o.textContent.slice(0,60)]) }
 b.remove(); return {n,ud}
}'''
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        c=await b.new_context(viewport={'width':375,'height':812},device_scale_factor=2,is_mobile=True,has_touch=True,locale='da-DK',color_scheme='dark' if 'mork' in sys.argv else 'light')
        await c.route('**/functions/v1/**',lambda r: r.fulfill(status=200,content_type='application/json',body='{"rev":1}'))
        g=await c.new_page(); g.on('pageerror',lambda e: print('FEJL',str(e)[:300])); await g.goto(U); await g.wait_for_timeout(1200); x=await g.evaluate(JS); print(x['n'],'eksempler, fund',len(x['ud']))
        for f in x['ud'][:20]: print(json.dumps(f,ensure_ascii=False))
        for i in VIS:
            await g.evaluate("async(i)=>{const T=await import('./js/traening.js'); T.koer([{id:i,m:'mc'}],{titel:'t'})}",i); await g.wait_for_timeout(700); await g.locator('.op').last.get_by_text('Ved ikke',exact=True).tap(); await g.wait_for_timeout(900); await g.evaluate("()=>{const k=[...document.querySelectorAll('.op')].pop().querySelector('.krop'); k.scrollTop=k.scrollHeight}"); await g.wait_for_timeout(300); await g.screenshot(path=f'/tmp/s/of_{i}.png'); await g.get_by_label('Luk træningen').tap(); await g.wait_for_timeout(600)
        await b.close()
asyncio.run(main())
