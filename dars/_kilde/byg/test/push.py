# Afleverer en besked til appen, som telefonen ville gøre det, og ser, om den bliver vist (i Chrome)
import asyncio,json
from playwright.async_api import async_playwright
U='https://portfolio.sinanp.dk/dars/'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        c=await b.new_context(locale='da-DK',viewport={'width':393,'height':852}); await c.grant_permissions(['notifications'],origin='https://portfolio.sinanp.dk')
        await c.route('**/functions/v1/**',lambda r: r.fulfill(status=200,content_type='application/json',headers={'access-control-allow-origin':'*'},body='{"rev":1}'))
        g=await c.new_page(); s=await c.new_cdp_session(g); reg=[]
        s.on('ServiceWorker.workerRegistrationUpdated',lambda e: reg.extend(x['registrationId'] for x in e['registrations'] if 'dars' in x['scopeURL'])); await s.send('ServiceWorker.enable')
        await g.goto(U); await g.evaluate("navigator.serviceWorker.ready.then(()=>1)"); await g.wait_for_timeout(2500)
        d={'web_push':8030,'notification':{'title':'Dagens ord: مَالَ – يَمِيلُ إِلَى','body':'hælde til, have hang til. Ti minutter er nok i dag.','lang':'da','navigate':U+'?fra=besked'}}
        await s.send('ServiceWorker.deliverPushMessage',{'origin':'https://portfolio.sinanp.dk','registrationId':reg[-1],'data':json.dumps(d,ensure_ascii=False)}); await g.wait_for_timeout(1500)
        print(await g.evaluate("navigator.serviceWorker.ready.then(r=>r.getNotifications()).then(n=>n.map(x=>[x.title,x.body,x.tag,x.data,x.icon]))"))
        await g.goto(U+'?fra=besked'); await g.wait_for_timeout(800); print('åbnet fra beskeden:',await g.evaluate("[document.querySelector('.fane.til h1').textContent,location.href]"))
        await b.close()
asyncio.run(main())
