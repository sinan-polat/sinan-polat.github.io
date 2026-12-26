# Følger fremgangen med? Safari -> hjemmeskærm, anden browser, og to enheder med samme kode. Bruger den rigtige server og rydder op efter sig.
import asyncio,json,subprocess,sys
from playwright.async_api import async_playwright
API='https://zoxesobxsyaufpqxpjsw.supabase.co/functions/v1/dars'; U=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8080/dars/'
UA='Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Mobile/15E148 Safari/604.1'
def kald(o): return json.loads(subprocess.run(['curl','-sS','-m','20','-X','POST',API,'-H','content-type: application/json','-d',json.dumps(o)],capture_output=True,text=True).stdout)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); koder=set()
        async def ny(app=False,iphone=True):
            c=await b.new_context(viewport={'width':393,'height':852},is_mobile=True,has_touch=True,locale='da-DK',timezone_id='Europe/Copenhagen',service_workers='block',**({'user_agent':UA} if iphone else {}))
            if app: await c.add_init_script("Object.defineProperty(navigator,'standalone',{get:()=>true})")
            g=await c.new_page(); g.on('pageerror',lambda e: print('FEJL',str(e)[:300])); return g
        st=lambda g: g.evaluate("()=>({kode:JSON.parse(localStorage['dars.v1.m']).kode,rev:JSON.parse(localStorage['dars.v1.m']).rev,kort:Object.keys(JSON.parse(localStorage['dars.v1']||'{\"k\":{}}').k).length,hash:location.hash,mf:document.querySelector('[rel=manifest]').getAttribute('href'),ark:document.querySelector('.ark')?.getAttribute('aria-label')||''})")
        async def oev(g,n):
            await g.evaluate("""async(n)=>{const B=location.pathname; const {bedoem}=await import(B+'js/lager.js'),{D}=await import(B+'js/data.js'),L=(await import(B+'js/lager.js')).L; Object.keys(D.kort).filter(i=>!L.k[i]).slice(0,n).forEach(i=>bedoem(i,3))}""",n); await g.wait_for_timeout(6000)
        def ens(navn,a,b): print(('ok  ' if a==b else 'FEJL'),navn,'' if a==b else (a,b))
        s=await ny(); await s.goto(U); await s.wait_for_selector('.helt'); await s.wait_for_timeout(600); x=await st(s); koder.add(x['kode'])
        ens('Safari: koden står i adressen',x['hash'],'#k='+x['kode']); ens('Safari: manifest uden startadresse',x['mf'],'iphone.webmanifest'); ens('ingen spørgsmål første gang',x['ark'],'')
        await oev(s,5); x=await st(s); ens('5 kort gemt på serveren',len(kald({'op':'hent','kode':x['kode']})['data']['k']),5)
        # hjemmeskærmen
        a=await ny(app=True); await a.goto(U+x['hash']); await a.wait_for_selector('.helt'); await a.wait_for_timeout(2500); y=await st(a)
        ens('app: samme kode',y['kode'],x['kode']); ens('app: 5 kort fulgte med',y['kort'],5); ens('app: adressen er ren',y['hash'],''); ens('app: spørger ikke',y['ark'],'')
        await oev(a,3); y=await st(a); ens('app: 8 kort',y['kort'],8)
        await a.goto('about:blank'); await a.goto(U+x['hash']); await a.wait_for_selector('.helt'); await a.wait_for_timeout(1200); ens('app: genåbnet, stadig 8',(await st(a))['kort'],8)
        # Safari henter det nyeste ved åbning
        await s.goto('about:blank'); await s.goto(U); await s.wait_for_selector('.helt'); await s.wait_for_timeout(2500); ens('Safari: hentede det nyeste',(await st(s))['kort'],8)
        # en anden browser: spørg
        c=await ny(); await c.goto(U+x['hash']); await c.wait_for_selector('.helt'); await c.wait_for_timeout(1500); z=await st(c); ens('anden browser spørger',z['ark'],'Har du brugt appen før?'); await c.screenshot(path='/tmp/q_spoerg.png')
        await c.get_by_text('Ja, hent min fremgang').tap(); await c.wait_for_timeout(3000); z=await st(c); ens('ja: 8 kort',z['kort'],8); ens('ja: adressen fulgte med',z['hash'],'#k='+x['kode'])
        d=await ny(); await d.goto(U+x['hash']); await d.wait_for_selector('.helt'); await d.wait_for_timeout(1500); await d.get_by_text('Nej, begynd forfra').tap(); await d.wait_for_timeout(1200); w=await st(d); koder.add(w['kode']); ens('nej: egen kode',w['kode']!=x['kode'] and w['kort']==0 and w['hash']=='#k='+w['kode'],True)
        # computer
        e=await ny(iphone=False); await e.goto(U); await e.wait_for_selector('.helt'); await e.wait_for_timeout(800); v=await st(e); koder.add(v['kode']); ens('computer: ren adresse og almindeligt manifest',[v['hash'],v['mf']],['','manifest.webmanifest'])
        # installeret, før der er øvet noget: samme kode begge steder
        f=await ny(); await f.goto(U); await f.wait_for_selector('.helt'); await f.wait_for_timeout(500); fx=await st(f); koder.add(fx['kode']); g=await ny(app=True); await g.goto(U+fx['hash']); await g.wait_for_selector('.helt'); await g.wait_for_timeout(2500); gx=await st(g); ens('installeret uden fremgang: samme kode',gx['kode'],fx['kode'])
        await oev(g,2); await oev(f,1); await f.wait_for_timeout(1500); ens('de to flettes',(await st(f))['kort'] in (2,3),True)
        for k in koder: r=kald({'op':'slet','kode':k}); print('ryddet',r)
        await b.close()
asyncio.run(main())
