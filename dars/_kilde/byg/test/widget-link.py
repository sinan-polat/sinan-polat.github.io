# Et tryk på widgetten: åbner det rigtige ord, i Safari på iPhone (koden kommer i adressen) og i en almindelig browser
import asyncio,json,sys
from playwright.async_api import async_playwright
UA='Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1'
B=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8080/dars/'
K=json.load(open('/home/claude/sinan-polat.github.io/dars/data/ord.json',encoding='utf-8'))['kort']
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        for navn,ua in (('iPhone',UA),('computer',None)):
            c=await b.new_context(viewport={'width':393,'height':852},device_scale_factor=2,has_touch=True,is_mobile=ua is not None,locale='da-DK',timezone_id='Europe/Copenhagen',service_workers='block',**({'user_agent':ua} if ua else {}))
            await c.route('**/functions/v1/**',lambda r: r.fulfill(status=200,content_type='application/json',headers={'access-control-allow-origin':'*'},body='{"rev":1}'))
            g=await c.new_page(); fejl=[]; g.on('pageerror',lambda e: fejl.append(str(e)))
            await g.goto(B); await g.wait_for_timeout(700)
            idag=await g.evaluate("()=>document.querySelector('.helt').getAttribute('aria-label')")
            i=next(i for i,k in K.items() if 'Dagens ord: '+k['d']==idag)
            print(navn,'dagens ord',i,K[i]['a'],K[i]['d'])
            # 1. dagens ord folder sig ud
            g2=await c.new_page(); g2.on('pageerror',lambda e: fejl.append(str(e))); await g2.goto(B+'#o='+i); await g2.wait_for_timeout(1300)
            print('  dagens:',await g2.evaluate("()=>[!!document.querySelector('.fuld'),!!document.querySelector('.ark'),location.hash.replace(/k=.*/,'k=…'),document.querySelector('.fuld .bet')?.textContent]"))
            await g2.screenshot(path=f'/tmp/wl_{navn}_1.png'); await g2.click('[aria-label=Luk]'); await g2.wait_for_timeout(700); print('  lukket:',await g2.evaluate("()=>!document.querySelector('.fuld')"))
            # 2. et andet ord åbner som ark
            g3=await c.new_page(); g3.on('pageerror',lambda e: fejl.append(str(e))); await g3.goto(B+'#o=o-zajara'); await g3.wait_for_timeout(1300)
            print('  andet:',await g3.evaluate("()=>[!!document.querySelector('.fuld'),document.querySelector('.ark')?.innerText.slice(0,60).replace(/\\n/g,' | '),location.hash.replace(/k=.*/,'k=…')]")); await g3.screenshot(path=f'/tmp/wl_{navn}_2.png')
            # 3. samme fane får et nyt ord
            await g3.evaluate("()=>{location.hash='o=f-sur'}"); await g3.wait_for_timeout(900)
            print('  samme fane:',await g3.evaluate("()=>[[...document.querySelectorAll('.ark')].map(x=>x.innerText.slice(0,60).replace(/\\n/g,' | ')),location.hash.replace(/k=.*/,'k=…')]"))
            # 4. et ukendt ord gør ingenting
            g4=await c.new_page(); g4.on('pageerror',lambda e: fejl.append(str(e))); await g4.goto(B+'#o=x-findesikke'); await g4.wait_for_timeout(900); print('  ukendt:',await g4.evaluate("()=>[!!document.querySelector('.fuld,.ark'),!!document.querySelector('.helt')]"))
            print('  fejl:',fejl); await c.close()
        await b.close()
asyncio.run(main())
