# Appen på computer og på store og små telefoner
import asyncio,sys,json
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        for navn,w,h,m in (('pc',1440,900,False),('tab',1024,768,False),('max',440,956,True),('se',320,568,True)):
            c=await b.new_context(viewport={'width':w,'height':h},is_mobile=m,has_touch=m,locale='da-DK',timezone_id='Europe/Copenhagen',service_workers='block')
            await c.route('**/functions/v1/**',lambda r: r.fulfill(status=200,content_type='application/json',headers={'access-control-allow-origin':'*'},body='{"rev":1}'))
            g=await c.new_page(); g.on('pageerror',lambda e: print('FEJL',str(e)[:300]))
            await g.goto('http://127.0.0.1:8080/dars/'); await g.wait_for_timeout(900); S=lambda n: g.screenshot(path=f'/tmp/p_{navn}_{n}.png')
            await S(1); await g.locator('#bar button').nth(1).click(); await g.wait_for_timeout(600); await S(2)
            await g.locator('.fane.til .side').last.get_by_text('Nahw',exact=True).first.click(); await g.wait_for_timeout(700); await S(3)
            await g.locator('.fane.til .side').last.locator('.rk').nth(1).click(); await g.wait_for_timeout(800); await S(4)
            await g.locator('.fane.til .side').last.get_by_text('Øv dig').click(); await g.wait_for_timeout(900); await S(5)
            print(navn,await g.evaluate("()=>[document.documentElement.scrollWidth,innerWidth]")); await c.close()
        await b.close()
asyncio.run(main())
