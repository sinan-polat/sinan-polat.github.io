# Fotograferer dagens ord i hver af de fire farver ved at flytte uret
import asyncio,sys
from playwright.async_api import async_playwright
UA='Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); set_={}
        for i in range(30):
            c=await b.new_context(viewport={'width':393,'height':852},device_scale_factor=2,is_mobile=True,has_touch=True,user_agent=UA,color_scheme='dark' if 'mork' in sys.argv else 'light',locale='da-DK',timezone_id='Europe/Copenhagen',service_workers='block')
            await c.route('**/functions/v1/**',lambda r: r.fulfill(status=200,content_type='application/json',headers={'access-control-allow-origin':'*'},body='{"rev":1}'))
            g=await c.new_page(); await g.add_init_script(f"const D0=Date;const fl={i}*864e5;Date=class extends D0{{constructor(...a){{a.length?super(...a):super(D0.now()+fl)}}static now(){{return D0.now()+fl}}}}")
            await g.goto('http://127.0.0.1:8080/dars/'); await g.wait_for_timeout(500)
            f=await g.evaluate("()=>document.querySelector('.helt').style.cssText")
            if f not in set_: set_[f]=1; await g.screenshot(path=f'/tmp/h_{len(set_)}.png'); print(len(set_),i,f)
            await c.close()
            if len(set_)==4: break
        await b.close()
asyncio.run(main())
