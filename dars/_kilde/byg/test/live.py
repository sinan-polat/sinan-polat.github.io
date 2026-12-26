import asyncio,json,subprocess
from playwright.async_api import async_playwright
API='https://zoxesobxsyaufpqxpjsw.supabase.co/functions/v1/dars'
def kald(o): return json.loads(subprocess.run(['curl','-sS','-m','20','-X','POST',API,'-H','content-type: application/json','-d',json.dumps(o)],capture_output=True,text=True).stdout)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        c=await b.new_context(viewport={'width':393,'height':852},device_scale_factor=2,is_mobile=True,has_touch=True,locale='da-DK',timezone_id='Europe/Copenhagen')
        g=await c.new_page(); g.on('console',lambda m: m.type in('error','warning') and print('konsol',m.type,m.text[:240])); g.on('pageerror',lambda e: print('FEJL',str(e)[:300]))
        await g.goto('https://portfolio.sinanp.dk/dars/'); await g.wait_for_selector('.helt'); 
        print('sw',await g.evaluate("navigator.serviceWorker.ready.then(r=>r.active&&r.active.state)")); await g.wait_for_timeout(2500)
        print('i cache',await g.evaluate("caches.keys().then(async k=>[k,(await (await caches.open(k[0])).keys()).length])"))
        await g.get_by_text('Begynd',exact=True).tap(); await g.wait_for_timeout(900)
        for i in range(14):
            o=g.locator('.op').last; t=await g.evaluate("()=>{const o=[...document.querySelectorAll('.op')].pop();const s=[...o.querySelectorAll('.bund .stor')].map(x=>x.textContent);return o.querySelector('.kar')?'kar':s.includes('Lær det')?'ny':s.includes('Vis svar')?'kort':s.includes('Fortsæt')?'f':'valg'}")
            await ({'ny':o.get_by_text('Lær det'),'kort':o.get_by_text('Vis svar'),'f':o.get_by_text('Fortsæt'),'kar':o.locator('.kar button').nth(2),'valg':o.locator('.valg button').first})[t].tap(); await g.wait_for_timeout(480)
        await g.get_by_label('Luk træningen').tap(); await g.wait_for_timeout(3500)
        m=json.loads(await g.evaluate("localStorage['dars.v1.m']")); l=json.loads(await g.evaluate("localStorage['dars.v1']")); s=kald({'op':'hent','kode':m['kode']})
        print('telefon',len(l['k']),'server rev',s.get('rev'),'ens',s.get('data',{}).get('k')==l['k'])
        await c.set_offline(True); await g.reload(); await g.wait_for_selector('.helt',timeout=8000); await g.wait_for_timeout(800)
        print('uden net: virker,',await g.evaluate("[document.querySelectorAll('.side').length, document.querySelector('.fane.til h1').textContent, document.fonts.check('30px DarsLys','ض')]")); await g.screenshot(path='/tmp/l_offline.png')
        await c.set_offline(False)
        # ny telefon: hent med kode
        c2=await b.new_context(viewport={'width':393,'height':852}); h=await c2.new_page(); await h.goto('https://portfolio.sinanp.dk/dars/'); await h.wait_for_selector('.helt'); await h.locator('#bar button').nth(3).click(); await h.get_by_text('Din kode og andre enheder').click(); await h.wait_for_timeout(500); k=m['kode']; await h.get_by_label('Kode fra din anden enhed').fill('-'.join(k[i:i+4] for i in range(0,16,4)).lower()); await h.get_by_text('Hent min fremgang').click(); await h.wait_for_timeout(2500)
        print('ny telefon har',await h.evaluate("Object.keys(JSON.parse(localStorage['dars.v1']).k).length"),'kort')
        m2=json.loads(await h.evaluate("localStorage['dars.v1.m']")); await b.close(); print('ryddet',kald({'op':'slet','kode':m['kode']}),kald({'op':'hent','kode':m['kode']}))
asyncio.run(main())
