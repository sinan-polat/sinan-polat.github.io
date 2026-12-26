# Fotograferer læsestykkerne, en glose og visningen uden vokaler
import asyncio,sys
from playwright.async_api import async_playwright
UA='Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1'
MORK='mork' in sys.argv
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        c=await b.new_context(viewport={'width':393,'height':852},device_scale_factor=2,is_mobile=True,has_touch=True,user_agent=UA,color_scheme='dark' if MORK else 'light',locale='da-DK',timezone_id='Europe/Copenhagen',service_workers='block')
        await c.route('**/functions/v1/**',lambda r: r.fulfill(status=200,content_type='application/json',headers={'access-control-allow-origin':'*'},body='{"rev":1}'))
        g=await c.new_page(); g.on('console',lambda m: m.type=='error' and '404' not in m.text and print('konsol',m.text[:300])); g.on('pageerror',lambda e: print('FEJL',str(e)[:400],(e.stack or '')[:500]))
        await g.goto('http://127.0.0.1:8080/dars/'); await g.wait_for_timeout(900)
        await g.evaluate("()=>{const r=document.querySelector('.fane.til .rul'); r.scrollTop=420}"); await g.wait_for_timeout(300); await g.screenshot(path='/tmp/r_0idag.png')
        await g.locator('#bar button').nth(1).tap(); await g.wait_for_timeout(500)
        await g.evaluate("()=>{const r=document.querySelector('.fane.til .rul'); r.scrollTop=9999}"); await g.wait_for_timeout(300); await g.screenshot(path='/tmp/r_1laer.png')
        L=g.locator('.fane.til .side').last.locator('.liste').last.locator('.rk'); n=await L.count(); print('stykker',n)
        await L.nth(5).tap(); await g.wait_for_timeout(700); await g.screenshot(path='/tmp/r_2tekst.png')
        await g.locator('.fane.til .side').last.get_by_text('Vis dansk').first.tap(); await g.locator('.fane.til .side').last.get_by_text('Uden vokaler').tap(); await g.wait_for_timeout(500); await g.screenshot(path='/tmp/r_3uden.png')
        await g.locator('.fane.til .side').last.locator('.glose').nth(2).tap(); await g.wait_for_timeout(700); await g.screenshot(path='/tmp/r_4glose.png'); await g.keyboard.press('Escape'); await g.wait_for_timeout(500)
        await g.locator('.fane.til .side').last.get_by_text('Forstod du det').tap(); await g.wait_for_timeout(800); await g.screenshot(path='/tmp/r_5sp.png')
        for i in range(40):
            if await g.locator('.faerdig').count(): break
            o=g.locator('.op').last
            if await o.locator('.valg button').count() and not await o.get_by_text('Fortsæt').count(): await o.locator('.valg button').first.tap()
            elif await o.locator('.tapord button').count() and not await o.get_by_text('Fortsæt').count(): await o.locator('.tapord button').nth(1).tap()
            else: await o.get_by_text('Fortsæt').tap()
            await g.wait_for_timeout(450)
        await g.wait_for_timeout(1400); await g.screenshot(path='/tmp/r_6slut.png'); await g.get_by_text('Slut',exact=True).tap(); await g.wait_for_timeout(700); await g.screenshot(path='/tmp/r_7efter.png')
        print(await g.evaluate("()=>JSON.stringify(JSON.parse(localStorage['dars.v1']).l)"))
        await b.close()
asyncio.run(main())
