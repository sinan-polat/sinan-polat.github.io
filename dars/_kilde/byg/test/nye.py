# Åbner bestemte lektioner og tekster via søgningen og fotograferer dem i fuld længde: nye.py id … [mork] [b=375]
import asyncio,sys,json
from playwright.async_api import async_playwright
MORK='mork' in sys.argv; BR=int(next((x[2:] for x in sys.argv if x.startswith('b=')),393)); IDS=[a for a in sys.argv[1:] if a!='mork' and not a.startswith('b=')]
D='/home/claude/sinan-polat.github.io/dars/data/'; T={x['id']:x['t'] for f in ('lektioner','laes') for x in json.load(open(D+f+'.json',encoding='utf-8'))}
ST={'v':1,'k':{},'l':{f'p:{n}':{'t':1,'s':90,'n':1,'ok':1,'v':[],'f':[],'o':0} for n in 'ABC'},'d':{},'s':{},'f':{}}
KIG="""()=>{const r=[...document.querySelectorAll('.fane.til .rul')].pop(), W=innerWidth, w=[...r.querySelectorAll('*')].filter(e=>{const x=e.getBoundingClientRect(); return x.width&&(x.right>W+1||x.left<-1)&&!e.closest('.tabel,.tab')}).slice(0,3).map(e=>e.className+':'+e.textContent.slice(0,40)), t=[...r.querySelectorAll('*')].filter(e=>/auto|scroll/.test(getComputedStyle(e).overflowX)&&e.scrollWidth>e.clientWidth+1).map(e=>'RULLER '+e.clientWidth+'<'+e.scrollWidth), s=[...r.querySelectorAll('*')].filter(e=>e.clientWidth>0&&e.scrollWidth>e.clientWidth+1&&!/auto|scroll/.test(getComputedStyle(e).overflowX)&&!e.closest('.tabel,.tab,svg')).slice(0,3).map(e=>e.className+' '+e.clientWidth+'<'+e.scrollWidth+' '+e.textContent.slice(0,40)); return {ude:w,rul:t,skaar:s,hoejde:r.scrollHeight,tegn:/undefined|NaN|\\[\\[|\\{\\{/.test(r.textContent)}}"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        c=await b.new_context(viewport={'width':BR,'height':852},device_scale_factor=1.5,is_mobile=True,has_touch=True,color_scheme='dark' if MORK else 'light',locale='da-DK',timezone_id='Europe/Copenhagen',service_workers='block')
        await c.route('**/functions/v1/**',lambda r: r.fulfill(status=200,content_type='application/json',headers={'access-control-allow-origin':'*'},body='{"rev":1}'))
        g=await c.new_page(); g.on('console',lambda m: m.type=='error' and '404' not in m.text and print('konsol',m.text[:300])); g.on('pageerror',lambda e: print('FEJL',str(e)[:400]))
        await g.goto('http://127.0.0.1:8080/dars/data/vej.json'); await g.evaluate("(s)=>localStorage.setItem('dars.v1',JSON.stringify(s))",ST)
        for i in IDS:
            await g.set_viewport_size({'width':BR,'height':852}); await g.goto('http://127.0.0.1:8080/dars/'); await g.wait_for_timeout(700)
            await g.locator('#bar button').nth(1).tap(); await g.wait_for_timeout(450)
            f=g.locator('.fane.til input').first; await f.fill(T[i]); await g.wait_for_timeout(500)
            await g.locator('.fane.til .rk',has_text=T[i]).first.tap(); await g.wait_for_timeout(800)
            x=await g.evaluate(KIG); await g.set_viewport_size({'width':BR,'height':min(6000,x['hoejde']+130)}); await g.wait_for_timeout(500); x=await g.evaluate(KIG); print(i,T[i],x)
            await g.screenshot(path=f'/tmp/s/ny_{i}.png')
        await b.close()
asyncio.run(main())
