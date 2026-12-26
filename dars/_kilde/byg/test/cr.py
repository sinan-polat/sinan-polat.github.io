import asyncio,sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        c=await b.new_context(viewport={'width':393,'height':852},device_scale_factor=2,is_mobile=True,has_touch=True,user_agent='Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1')
        g=await c.new_page(); g.on('console',lambda m: print('konsol',m.type,m.text[:300])); g.on('pageerror',lambda e: print('FEJL',str(e)[:600], (e.stack or '')[:500]))
        await g.goto('http://127.0.0.1:8080/dars/'); await g.wait_for_timeout(1500); await g.screenshot(path='/tmp/c1.png'); await b.close()
asyncio.run(main())
