# Prøver, om en installeret udgave opdaterer sig selv. foer: installér den udgave, der ligger på nettet nu. efter: åbn igen efter en udgivelse.
import asyncio,sys
from playwright.async_api import async_playwright
U='https://portfolio.sinanp.dk/dars/'
async def main():
    async with async_playwright() as p:
        c=await p.chromium.launch_persistent_context('/tmp/pers',executable_path='/usr/bin/google-chrome',args=['--no-sandbox'],viewport={'width':393,'height':852},device_scale_factor=2,is_mobile=True,has_touch=True,locale='da-DK',timezone_id='Europe/Copenhagen')
        await c.route('**/functions/v1/**',lambda r: r.fulfill(status=200,content_type='application/json',headers={'access-control-allow-origin':'*','access-control-allow-headers':'*'},body='{"rev":1}'))
        g=c.pages[0] if c.pages else await c.new_page(); g.on('pageerror',lambda e: print('FEJL',str(e)[:300]))
        await g.goto(U,wait_until='load'); await g.wait_for_timeout(2500)
        V="()=>document.documentElement.dataset.v||document.querySelector('[data-v]')?.dataset.v"
        A="async()=>{const r=await navigator.serviceWorker.getRegistration(); return [!!r?.active,!!r?.waiting,!!r?.installing,(await caches.keys()).join()]}"
        print('udgave',await g.evaluate(V),await g.evaluate(A))
        if 'foer' in sys.argv: await g.wait_for_timeout(6000); print(await g.evaluate(A))
        else:
            for i in range(20):
                a=await g.evaluate(A)
                if a[1]: break
                await g.wait_for_timeout(1000)
            print('ny udgave ligger klar',a)
            await g.evaluate("()=>{Object.defineProperty(document,'visibilityState',{configurable:true,get:()=>'hidden'});document.dispatchEvent(new Event('visibilitychange'))}"); await g.wait_for_timeout(3500)
            print('efter at appen har været lagt væk',await g.evaluate(V),await g.evaluate(A)); print('lektioner i Balagha:',await g.evaluate("async()=>(await import('./js/data.js')).D.lek.filter(x=>x.spor==='balagha').length"))
            await g.screenshot(path='/tmp/o_efter.png')
        await c.close()
asyncio.run(main())
