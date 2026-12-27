# Går igennem niveauer, låse, prøve, uddybning og kildesider som en rigtig bruger på telefonen
import asyncio,sys,json
import os; U=os.environ.get('DARS','http://127.0.0.1:8080/dars/')
from playwright.async_api import async_playwright
UA='Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1'
MORK='mork' in sys.argv; B=375 if 'lille' in sys.argv else 393; H=667 if 'lille' in sys.argv else 852; M=('m' if MORK else 'l')+('s' if B==375 else '')
fejl=[]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        c=await b.new_context(viewport={'width':B,'height':H},device_scale_factor=2,is_mobile=True,has_touch=True,user_agent=UA,color_scheme='dark' if MORK else 'light',locale='da-DK',timezone_id='Europe/Copenhagen')
        await c.route('**/functions/v1/**',lambda r: r.fulfill(status=200,content_type='application/json',headers={'access-control-allow-origin':'*'},body='{"rev":1}'))
        g=await c.new_page(); g.on('console',lambda m: m.type=='error' and '404' not in m.text and (fejl.append(m.text[:300]),print('konsol',m.text[:300]))); g.on('pageerror',lambda e: (fejl.append(str(e)),print('FEJL',str(e)[:400],(e.stack or '')[:900])))
        await g.goto(U+''); await g.wait_for_timeout(1000)
        async def sk(t,v=750): await g.wait_for_timeout(v); await g.screenshot(path=f'/tmp/s/{M}_{t}.png')
        side=lambda: g.locator('.fane.til .side').last
        await sk('01idag'); await g.locator('#bar button').nth(1).tap(); await sk('02laer')
        await g.locator('.fane.til .seg button').nth(1).tap(); await sk('03mellem'); await g.locator('.fane.til .seg button').nth(2).tap(); await sk('04avanceret'); await g.locator('.fane.til .seg button').nth(0).tap(); await g.wait_for_timeout(500)
        await g.locator('.fane.til .rk.laast').first.tap(); await sk('05laast'); await g.keyboard.press('Escape'); await g.wait_for_timeout(600)
        await side().locator('.liste .rk').first.tap(); await sk('06emne')
        await side().locator('.proevekort button').tap(); await sk('07proeve'); await g.get_by_text('Begynd prøven').tap(); await sk('08proeve1')
        r=0
        for i in range(60):
            if await g.locator('.faerdig').count(): break
            o=g.locator('.op').last
            t=await g.evaluate("""()=>{const o=[...document.querySelectorAll('.op')].pop(); const s=[...o.querySelectorAll('.bund .stor')].map(x=>x.textContent); if(o.querySelector('.valg'))return 'mc'; if(o.querySelector('.tapord'))return 'tap'; if(o.querySelector('.stavfelt'))return 'stav'; if(o.querySelector('.felt'))return 'byg'; return '?'+s.join('|')+o.innerHTML.slice(0,200)}""")
            if t=='mc': await o.locator('.valg button').nth(i%3).tap()
            elif t=='tap':
                f=o.locator('.fod'); n=int((await f.inner_text()).split()[0]) if await f.count() else 1
                for j in range(n): await o.locator('.tapord button').nth(j).tap(); await g.wait_for_timeout(60)
            elif t in('byg','stav'):
                k=await o.locator('.bakke button').count()
                for _ in range(k):
                    x=o.locator('.bakke button:not([disabled])').first
                    if await x.count(): await x.tap(); await g.wait_for_timeout(50)
            else: print('ukendt',t); break
            await g.wait_for_timeout(250)
            for n in ('Tjek','Svar','Næste','Videre','Fortsæt'):
                x=o.get_by_text(n,exact=True)
                if await x.count() and await x.first.is_visible(): await x.first.tap(); break
            await g.wait_for_timeout(420); r+=1
        print('spørgsmål i prøven',r); await sk('09resultat',1500); await g.evaluate("()=>{const r=[...document.querySelectorAll('.faerdig')].pop(); (r.closest('.rul')||r).scrollTop=600}"); await sk('10resultat2')
        await b.close(); print('fejl',len(fejl))
asyncio.run(main())
