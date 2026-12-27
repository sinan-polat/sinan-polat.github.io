import asyncio,sys,json
from playwright.async_api import async_playwright
UA='Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1'
MORK='mork' in sys.argv
async def ekstra(g,sk):
    for _ in range(3):
        t=g.locator('.fane.til .side').last.get_by_label('Tilbage')
        if await t.count(): await t.tap(); await g.wait_for_timeout(700)
    await g.locator('input[type=search]').fill('løfte'); await sk('12soeg'); await g.locator('input[type=search]').fill('')
    await g.locator('#bar button').nth(2).tap(); await g.wait_for_timeout(500); await g.get_by_text('Find roden').tap(); await sk('13rod'); await g.get_by_label('Luk træningen').tap(); await g.wait_for_timeout(700)
    await g.get_by_text('Sæt endelsen').tap(); await sk('14endelse'); await g.locator('.op').last.locator('.valg button').first.tap(); await sk('15endelse'); await g.get_by_label('Luk træningen').tap(); await g.wait_for_timeout(700)
    await g.get_by_text('Læs uden vokaler').tap(); await sk('16uden'); await g.get_by_text('Vis vokalerne').tap(); await sk('17uden'); await g.get_by_label('Luk træningen').tap(); await g.wait_for_timeout(700)
    await g.get_by_text('Bøj verbet').tap(); await g.wait_for_timeout(700); await sk('18verb'); await g.locator('.fane.til .side').last.locator('.rk').nth(9).tap(); await sk('19tabel')
    await g.locator('#bar button').nth(3).tap(); await sk('20mig'); await g.evaluate("()=>{const r=[...document.querySelectorAll('.fane.til .rul')].pop(); r.scrollTop=640}"); await sk('21mig')
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        c=await b.new_context(viewport={'width':393,'height':852},device_scale_factor=2,is_mobile=True,has_touch=True,user_agent=UA,color_scheme='dark' if MORK else 'light',locale='da-DK',timezone_id='Europe/Copenhagen')
        await c.route('**/functions/v1/**',lambda r: r.fulfill(status=200,content_type='application/json',headers={'access-control-allow-origin':'*'},body='{"rev":1}'))
        g=await c.new_page(); g.on('console',lambda m: m.type=='error' and '404' not in m.text and print('konsol',m.text[:300])); g.on('pageerror',lambda e: print('FEJL',str(e)[:400],(e.stack or '')[:700]))
        await g.goto('http://127.0.0.1:8080/dars/data/vej.json'); await g.evaluate("()=>{localStorage['dars.v1']=JSON.stringify({v:1,k:{},l:{'p:A':{t:1,s:90,n:1,ok:1,v:[],f:[],o:0}},d:{},s:{},f:{}})}"); await g.goto('http://127.0.0.1:8080/dars/'); await g.wait_for_timeout(1300)
        n=0
        async def sk(t):
            await g.wait_for_timeout(750); await g.screenshot(path=f'/tmp/f_{t}.png')
        await sk('1idag')
        await g.locator('.helt').tap(); await sk('2udfoldet'); await g.get_by_label('Luk',exact=True).tap(); await g.wait_for_timeout(700)
        await g.get_by_text('Begynd',exact=True).tap(); await sk('3ny')
        set_=set(); typer=[]
        for i in range(60):
            if await g.locator('.faerdig').count(): break
            t=await g.evaluate("""()=>{const o=[...document.querySelectorAll('.op')].pop(); if(o.querySelector('.kar'))return 'kar'; const s=[...o.querySelectorAll('.bund .stor')].map(x=>x.textContent); if(s.includes('Lær det'))return 'ny'; if(s.includes('Vis svar'))return 'kort'; if(s.includes('Fortsæt'))return 'fortsaet'; if(o.querySelector('.stavfelt'))return 'stav'; if(o.querySelector('.uddyb')&&!o.querySelector('.valg')&&!o.querySelector('.tapord')&&!o.querySelector('.felt'))return 'dyb'; if(o.querySelector('.valg'))return (o.querySelector('.q').textContent.slice(0,12))+'|mc'; if(o.querySelector('.tapord'))return 'tap'; if(o.querySelector('.felt'))return 'byg'; return '?'}""")
            if t not in set_ and t!='fortsaet': set_.add(t); await sk(f'4_{len(set_)}_{t.split("|")[-1]}'); typer.append(t)
            o=g.locator('.op').last
            if t=='ny': await o.get_by_text('Lær det').tap()
            elif t=='kort': await o.get_by_text('Vis svar',exact=True).tap()
            elif t=='kar': await o.locator('.kar button').nth(2).tap()
            elif t=='fortsaet':
                if 'dom' not in set_: set_.add('dom'); await sk('5dom')
                await o.get_by_text('Fortsæt',exact=True).tap()
            elif t.endswith('mc'): await o.locator('.valg button').nth(i%3).tap()
            elif t=='dyb': await o.locator('.bund .stor').first.tap()
            elif t=='stav':
                for _ in range(12):
                    x=o.locator('.bakke button:not([disabled])').first
                    if not await x.count() or await o.get_by_text('Tjek',exact=True).is_enabled(): break
                    await x.tap(); await g.wait_for_timeout(50)
                await o.get_by_text('Tjek',exact=True).tap()
            elif t=='tap': await o.locator('.tapord button').nth(0).tap()
            elif t=='byg':
                k=await o.locator('.bakke button').count()
                for _ in range(k): await o.locator('.bakke button').first.tap(); await g.wait_for_timeout(60)
                await o.get_by_text('Tjek',exact=True).tap()
            else: print('ukendt',t); break
            await g.wait_for_timeout(420)
        await g.wait_for_timeout(1300); await sk('6faerdig'); print('typer',typer,'runder',i)
        st=await g.evaluate("()=>{const d=JSON.parse(localStorage['dars.v1']);return [Object.keys(d.k).length,d.d,Object.values(d.k).slice(0,3)]}"); print(json.dumps(st))
        await g.get_by_text('Slut',exact=True).tap(); await g.wait_for_timeout(800); await sk('7idag')
        await g.locator('#bar button').nth(1).tap(); await g.wait_for_timeout(400); await g.locator('.fane.til .liste .rk').first.tap(); await sk('8emne')
        await g.locator('.fane.til .side').last.locator('.liste .rk').nth(0).tap(); await sk('9lektion')
        await g.evaluate("()=>{const r=[...document.querySelectorAll('.fane.til .rul')].pop(); r.scrollTop=760}"); await sk('9lektion2')
        await g.evaluate("()=>{const r=[...document.querySelectorAll('.fane.til .rul')].pop(); r.scrollTop=99999}"); await sk('9lektion3')
        await g.locator('.fane.til .side').last.locator('.kilde').first.tap(); await sk('10kilde'); await g.keyboard.press('Escape'); await g.wait_for_timeout(500); await ekstra(g,sk); await b.close()
asyncio.run(main())
