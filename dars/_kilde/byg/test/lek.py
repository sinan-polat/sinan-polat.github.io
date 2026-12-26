# Fotograferer hver lektion i fuld længde: lek.py <flise-nr 0-2> <fra> <til> [mork]
import asyncio,sys
from playwright.async_api import async_playwright
UA='Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1'
fl,a,z=map(int,sys.argv[1:4]); BR=int(next((x[2:] for x in sys.argv if x.startswith('b=')),393)); MORK='mork' in sys.argv
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        c=await b.new_context(viewport={'width':BR,'height':2700},device_scale_factor=1.5,is_mobile=True,has_touch=True,user_agent=UA,color_scheme='dark' if MORK else 'light',locale='da-DK',timezone_id='Europe/Copenhagen',service_workers='block')
        await c.route('**/functions/v1/**',lambda r: r.fulfill(status=200,content_type='application/json',headers={'access-control-allow-origin':'*'},body='{"rev":1}'))
        g=await c.new_page(); g.on('console',lambda m: m.type=='error' and '404' not in m.text and print('konsol',m.text[:300])); g.on('pageerror',lambda e: print('FEJL',str(e)[:400]))
        await g.goto('http://127.0.0.1:8080/dars/'); await g.wait_for_timeout(900)
        await g.locator('#bar button').nth(1).tap(); await g.wait_for_timeout(500)
        await g.locator('.flise').nth(fl).tap(); await g.wait_for_timeout(600)
        for i in range(a-1,z):
            await g.locator('.fane.til .side').last.locator('.liste .rk').nth(i).tap(); await g.wait_for_timeout(650)
            hoej=await g.evaluate("()=>{const r=[...document.querySelectorAll('.fane.til .rul')].pop(); const w=[...r.querySelectorAll('*')].filter(e=>{const x=e.getBoundingClientRect(); return x.width&&(x.right>394||x.left<-1)&&!e.closest('.tabel,.tab')}).slice(0,3).map(e=>e.className+':'+e.textContent.slice(0,40)); const t=[...r.querySelectorAll('*')].filter(e=>/auto|scroll/.test(getComputedStyle(e).overflowX)&&e.scrollWidth>e.clientWidth+1).map(e=>'TABEL '+e.clientWidth+'<'+e.scrollWidth); const L=[...r.querySelectorAll('.ari.hel')].filter(e=>e.getBoundingClientRect().right>380||e.getBoundingClientRect().left<8).map(e=>'BRED '+e.textContent); return [w,t,L]}")
            print(i+1,hoej); await g.screenshot(path=f'/tmp/l_{fl}_{i+1:02d}.png')
            await g.locator('.fane.til .side').last.get_by_label('Tilbage').tap(); await g.wait_for_timeout(600)
        await b.close()
asyncio.run(main())
