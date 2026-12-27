# En lektion med forkerte svar: uddybningen skal åbne af sig selv, kilden skal vise den præcise side, og hjælpen skal virke
import asyncio,sys,json
import os; U=os.environ.get('DARS','http://127.0.0.1:8080/dars/')
from playwright.async_api import async_playwright
UA='Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1'
MORK='mork' in sys.argv; B=375 if 'lille' in sys.argv else 393; H=667 if 'lille' in sys.argv else 852; M='u'+('m' if MORK else 'l')+('s' if B==375 else ''); LEK=next((a for a in sys.argv[1:] if a not in('mork','lille')),'n04')
fejl=[]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        c=await b.new_context(viewport={'width':B,'height':H},device_scale_factor=2,is_mobile=True,has_touch=True,user_agent=UA,color_scheme='dark' if MORK else 'light',locale='da-DK',timezone_id='Europe/Copenhagen')
        await c.route('**/functions/v1/**',lambda r: r.fulfill(status=200,content_type='application/json',headers={'access-control-allow-origin':'*'},body='{"rev":1}'))
        g=await c.new_page(); g.on('console',lambda m: m.type=='error' and '404' not in m.text and (fejl.append(m.text[:300]),print('konsol',m.text[:300]))); g.on('pageerror',lambda e: (fejl.append(str(e)),print('FEJL',str(e)[:400],(e.stack or '')[:900])))
        # lås alt op: niveauprøverne er bestået
        await g.goto(U+'data/vej.json'); await g.evaluate("()=>{localStorage['dars.v1']=JSON.stringify({v:1,k:{},l:{'p:A':{t:1,s:90,n:1,ok:1,v:[],f:[],o:0},'p:B':{t:1,s:90,n:1,ok:1,v:[],f:[],o:0},'p:C':{t:1,s:90,n:1,ok:1,v:[],f:[],o:0}},d:{},s:{},f:{}})}")
        await g.goto(U+''); await g.wait_for_timeout(1300)
        async def sk(t,v=750): await g.wait_for_timeout(v); await g.screenshot(path=f'/tmp/s/{M}_{t}.png')
        side=lambda: g.locator('.fane.til .side').last
        titel=await g.evaluate(f"async()=>{{const l=await (await fetch('data/lektioner.json')).json(); return l.find(x=>x.id==='{LEK}').t}}")
        await g.locator('#bar button').nth(1).tap(); await g.wait_for_timeout(500); await g.locator('input[type=search]').fill(titel); await g.wait_for_timeout(400); await g.locator('.fane.til .liste .rk').first.tap(); await sk('01lektion')
        await g.evaluate("()=>{const r=[...document.querySelectorAll('.fane.til .rul')].pop(); r.scrollTop=99999}"); await sk('02bund')
        await side().locator('.uddyb.som').tap(); await sk('03uddyb'); await g.keyboard.press('Escape'); await g.wait_for_timeout(500)
        await g.locator('.fane.til .stor').last.tap(); await sk('04opgave')
        await g.get_by_text('Hjælp',exact=True).last.tap(); await sk('05hjaelp'); await g.keyboard.press('Escape'); await g.wait_for_timeout(600)
        o=g.locator('.op').last
        # svar forkert: find et forkert svar
        rig=await g.evaluate("async()=>{const q=[...document.querySelectorAll('.op')].pop(); return q.querySelector('.valg')?'mc':q.querySelector('.tapord')?'tap':'?'}")
        await o.get_by_text('Ved ikke',exact=True).tap(); await sk('06forkert',1200)
        await g.evaluate("()=>{const k=[...document.querySelectorAll('.op')].pop().querySelector('.krop'); k.scrollTop=99999}"); await sk('07forkert2')
        kc=o.locator('.dom .kilde').first
        if await kc.count(): await kc.tap(); await sk('08kilde',1300); await g.keyboard.press('Escape'); await g.wait_for_timeout(500)
        await o.get_by_text('Fortsæt',exact=True).tap(); await sk('09naeste')
        await b.close(); print('fejl',len(fejl),rig)
asyncio.run(main())
