import asyncio,sys
from playwright.async_api import async_playwright
UA='Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1'
MORK='mork' in sys.argv
R=[('say:1/28','مِنْ عَلَامَةِ كَمَالِ الْعَقْلِ عُلُوُّ الْهِمَّةِ'),('M2754','لَلَّهُ أَرْحَمُ بِعِبَادِهِ مِنْ هَذِهِ بِوَلَدِهَا'),('kash:1/155','أَبْيَنُ وَأَدَلُّ عَلَى فَرْطِ الْقَسْوَةِ'),('ajr:1/6','لِلرَّفْعِ أَرْبَعُ عَلَامَاتٍ')]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        c=await b.new_context(viewport={'width':393,'height':852},device_scale_factor=2,is_mobile=True,has_touch=True,user_agent=UA,color_scheme='dark' if MORK else 'light',locale='da-DK',timezone_id='Europe/Copenhagen')
        await c.route('**/functions/v1/**',lambda r: r.fulfill(status=200,content_type='application/json',body='{"rev":1}'))
        g=await c.new_page(); g.on('pageerror',lambda e: print('FEJL',str(e)[:400])); await g.goto('http://127.0.0.1:8080/dars/'); await g.wait_for_timeout(1200)
        for i,(r,q) in enumerate(R):
            await g.evaluate("async([r,q])=>{const K=await import('./js/kilde.js'); K.kildeArk(r,q)}",[r,q]); await g.wait_for_timeout(1300); await g.screenshot(path=f'/tmp/s/k{i}.png'); print(r,await g.evaluate("()=>[...document.querySelectorAll('.ark a.stor')].map(x=>x.href)")); await g.keyboard.press('Escape'); await g.wait_for_timeout(600)
        await b.close()
asyncio.run(main())
