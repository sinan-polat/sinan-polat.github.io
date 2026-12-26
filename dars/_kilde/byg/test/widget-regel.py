# Widgetten og appen skal vælge det samme ord hver dag. Sammenligner tre år frem.
import asyncio,json,re,subprocess,sys
from playwright.async_api import async_playwright
B=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8080/dars/'
kode=open('/home/claude/widget-dagens-ord/widget.js',encoding='utf-8').read(); a=kode.index('const UGE ='); b=kode.index('const settingsOf'); c=kode.index('const ordTil'); d=kode.index('// ordene ligger klar')
js=kode[a:b]+kode[c:d]+'const l=JSON.parse(require("fs").readFileSync("/home/claude/sinan-polat.github.io/dars/w/liste.json","utf8"));console.log(JSON.stringify({alle:Array.from({length:1100},(_,i)=>ordTil(l,20814+i)),kun:Object.fromEntries(["ord","fiqh","snak","bro"].map(o=>[o,new Set(Array.from({length:l[o].length},(_,i)=>ordTil(l,20814+i,o))).size===l[o].length]))}))'
w=json.loads(subprocess.run(['node','-e',js],capture_output=True,text=True,check=True).stdout)
async def main():
    async with async_playwright() as p:
        br=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); g=await (await br.new_context(service_workers='block',timezone_id='Europe/Copenhagen')).new_page()
        await g.route('**/functions/v1/**',lambda r: r.fulfill(status=200,content_type='application/json',headers={'access-control-allow-origin':'*'},body='{"rev":1}'))
        await g.goto(B); await g.wait_for_timeout(900)
        app=await g.evaluate("async()=>{const m=await import('./js/app.js');return Array.from({length:1100},(_,i)=>m.dagensOrd(20814+i))}"); await br.close()
    ens=sum(x==y for x,y in zip(app,w['alle'])); print('ens',ens,'af',len(app),'| i dag',app[0],w['alle'][0],'| hvert område når alle ord igennem:',w['kun'])
asyncio.run(main())
