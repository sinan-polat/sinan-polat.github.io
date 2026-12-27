# Låse og prøver fra ende til anden: rigtige svar åbner det næste, forkerte svar kræver øvelse, og en niveauprøve åbner hele niveauet
import asyncio,sys,json
import os; U=os.environ.get('DARS','http://127.0.0.1:8080/dars/')
from playwright.async_api import async_playwright
UA='Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1'
LOES=r"""async(rigtigt)=>{
 const {D}=await import('./js/data.js'),{rens}=await import('./js/ui.js'),V=await import('./js/vej.js'); const o=[...document.querySelectorAll('.op')].pop(), n=(t)=>String(t).replace(/[\u200c\u200d\u2060\[\]]/g,'').replace(/⟦([^¦]*)¦[^⟧]*⟧/g,'$1').replace(/\s+/g,' ').trim(), v=(ms)=>new Promise(r=>setTimeout(r,ms)), maal=(x)=>[...x.matchAll(/\[([^\]]*)\]/g)].map((m)=>m[1].replace(/\u200d/g,'')).join(' … ')
 if(!o||o.querySelector('.faerdig')) return 'slut'
 const q=n(o.querySelector('.q').textContent), naeste=()=>[...o.querySelectorAll('.bund .stor')].find((b)=>/^(Næste|Tjek)$/.test(b.textContent)), K=Object.values(D.kort)
 if(o.querySelector('.stavfelt')){ const d=n(o.querySelector('.flade div').textContent), k=K.find((x)=>n(x.d)===d&&V.stavord(x)), b=V.stavord(k).match(/[\u0621-\u064a][\u064b-\u0652\u0670]*/g); const br=[...o.querySelectorAll('.bakke button')]; for(const c of (rigtigt?b:[...b].reverse())){ const x=br.find((y)=>!y.disabled&&y.c===c); x.click(); await v(5) } naeste().click(); return 'stav' }
 if(o.querySelector('.tapord')){ const w=[...o.querySelectorAll('.tapord button')], t=w.map((x)=>n(x.textContent)).join(' '), p=Object.values(D.opg).find((x)=>x.k==='tap'&&n(rens(x.a))===t&&n(x.q)===q), m=p.a.split(' ').filter(Boolean).map((x)=>x.includes('[')), antal=m.filter(Boolean).length; if(rigtigt) m.forEach((x,i)=>x&&w[i].click()); else { let c=0; m.forEach((x,i)=>{ if(!x&&c<antal){ w[i].click(); c++ } }); for(let i=0;c<antal;i++) if(m[i]){ w[i].click(); c++ } } await v(5); naeste().click(); return 'tap' }
 if(o.querySelector('.felt')){ const br=[...o.querySelectorAll('.bakke button')], p=Object.values(D.opg).find((x)=>x.k==='ord'&&n(rens(x.a)).split(' ').sort().join()===br.map((b)=>n(b.textContent)).sort().join()), w=rens(p.a).split(' ').filter(Boolean); for(const c of (rigtigt?w:[...w].reverse())){ const x=[...o.querySelectorAll('.bakke button')].find((y)=>n(y.textContent)===n(c)); x.click(); await v(5) } naeste().click(); return 'byg' }
 const kn=[...o.querySelectorAll('.valg button')], t=kn.map((b)=>n(b.textContent)), a=n(o.querySelector('.flade .ar')?.textContent||''), u=n(o.querySelector('.flade .under')?.textContent||''), d=n(o.querySelector('.flade > div')?.textContent||''); let r
 if(q==='Hvad betyder det?') r=K.find((k)=>n(k.a)===a&&t.includes(n(k.d)))?.d; else if(q==='Hvad hedder det på arabisk?') r=K.find((k)=>n(k.d)===d&&t.includes(n(k.a)))?.a; else if(q==='Hvad mangler?'&&u) { const k=K.find((k)=>n(k.y)===u&&t.includes(n(maal(k.x)))); r=k&&maal(k.x) }
 if(!r){ const p=Object.values(D.opg).find((x)=>x.k==='mc'&&n(x.q)===q&&x.o.length===t.length&&x.o.every((y)=>t.includes(n(y)))&&(!a||n(rens(x.a))===a||n(x.a)===a)); if(!p) return 'UKENDT '+q+' | '+t.join(' ; '); r=p.o[0] }
 const i=t.indexOf(n(r)); if(i<0) return 'INTET SVAR '+q; kn[rigtigt?i:(i+1)%kn.length].click(); await v(5); naeste().click(); return 'mc'
}"""
ok=lambda n,b: print(('ok   ' if b else 'FEJL ')+n)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        c=await b.new_context(viewport={'width':393,'height':852},device_scale_factor=2,is_mobile=True,has_touch=True,user_agent=UA,locale='da-DK',timezone_id='Europe/Copenhagen')
        await c.route('**/functions/v1/**',lambda r: r.fulfill(status=200,content_type='application/json',headers={'access-control-allow-origin':'*'},body='{"rev":1}'))
        g=await c.new_page(); g.on('pageerror',lambda e: print('FEJL',str(e)[:400],(e.stack or '')[:500]))
        await g.goto(U+''); await g.wait_for_timeout(1300)
        V=lambda s: g.evaluate("async()=>{const V=await import('./js/vej.js'),{L}=await import('./js/lager.js'); return "+s+"}")
        async def koer(rigtige):
            """rigtige: andel af svar, der skal være rigtige"""
            n=0; r=0; typer={}
            for i in range(80):
                x=await g.evaluate(LOES,(r+1)/(n+1)<=rigtige+1e-9); 
                if x=='slut': break
                if x.startswith(('UKENDT','INTET')): print('FEJL',x); break
                r+=(r+1)/(n+1)<=rigtige+1e-9; n+=1; typer[x]=typer.get(x,0)+1; await g.wait_for_timeout(330)
            await g.wait_for_timeout(1500); return n,typer
        async def tekst(): return await g.evaluate("()=>document.querySelector('.faerdig')?.innerText.replace(/\\s+/g,' ')||''")
        async def start(titel,knap='Tag'): await g.locator('#bar button').nth(1).tap(); await g.wait_for_timeout(500)
        ok('a2 er låst fra begyndelsen',await V("!V.aaben('a2')&&V.aaben('a1')&&!V.aaben('b1')"))
        await start(''); await g.locator('.fane.til .liste .rk').first.tap(); await g.wait_for_timeout(700); await g.locator('.proevekort button').tap(); await g.wait_for_timeout(600); await g.get_by_text('Begynd prøven').tap(); await g.wait_for_timeout(700)
        n,t=await koer(.5); x=await tekst(); ok(f'halvt rigtigt er ikke bestået ({n} spørgsmål, {t})','Ikke bestået endnu' in x and not await V("V.bestaaet('a1')")); ok('a2 er stadig låst',await V("!V.aaben('a2')")); ok('det skal øves først',await V("V.skalOeves('a1')"))
        await g.get_by_text('Øv det, du manglede').last.tap(); await g.wait_for_timeout(1200); await g.screenshot(path='/tmp/s/L_oev.png')
        ok('øvelsen begynder med forklaringen',await g.locator('.op').last.locator('.uddyb.til').count()==1)
        for i in range(150):
            if await g.locator('.faerdig').count(): break
            o=g.locator('.op').last; s=await g.evaluate("()=>{const o=[...document.querySelectorAll('.op')].pop(); return [...o.querySelectorAll('.bund .stor')].map(x=>x.textContent)}")
            if 'Fortsæt' in s: await o.get_by_text('Fortsæt',exact=True).tap()
            elif 'Nu øver jeg det' in s: await o.get_by_text('Nu øver jeg det').tap()
            elif 'Videre' in s: await o.get_by_text('Videre',exact=True).tap()
            elif 'Ved ikke' in s: await o.get_by_text('Ved ikke',exact=True).tap()
            else: print('?',s); break
            await g.wait_for_timeout(420)
        await g.wait_for_timeout(1200); ok('øvet: prøven er åben igen',await V("!V.skalOeves('a1')")); await g.get_by_text('Tag prøven igen').last.tap(); await g.wait_for_timeout(900); await g.get_by_text('Begynd prøven').tap(); await g.wait_for_timeout(700)
        n,t=await koer(1); x=await tekst(); await g.screenshot(path='/tmp/s/L_bestaaet.png'); ok(f'alt rigtigt er bestået ({n}, {t})','Bestået' in x and await V("V.bestaaet('a1')")); ok('a2 er åben',await V("V.aaben('a2')")); ok('a2 bliver vist som nyåbnet','De fire tilstande' in x); p1=await V('V.point()'); ok(f'der er givet point ({p1})',p1>100)
        await g.get_by_text('Videre på vejen').tap(); await g.wait_for_timeout(1300); ok('tilbage i Lær',await g.locator('.fane.til .nivkort').count()==1); await g.screenshot(path='/tmp/s/L_laer.png')
        await g.locator('.nivkort .stor').tap(); await g.wait_for_timeout(700); await g.screenshot(path='/tmp/s/L_nivproeve.png'); await g.get_by_text('Begynd prøven').tap(); await g.wait_for_timeout(700)
        n,t=await koer(.85); x=await tekst(); await g.screenshot(path='/tmp/s/L_nivok.png'); ok(f'niveauprøven er bestået med lidt over 80 % ({n}, {t})','Velkommen til Mellem' in x); ok('alle emner i niveau a tæller som bestået',await V("V.emner('a').every(V.bestaaet)")); ok('niveau b er åbent, c er låst',await V("V.niveauAaben('b')&&!V.niveauAaben('c')&&V.aaben('b1')&&!V.aaben('b2')"))
        await g.get_by_text('Videre på vejen').tap(); await g.wait_for_timeout(1300); ok('Lær viser nu Mellem',await g.evaluate("()=>document.querySelector('.fane.til .nivkort .nn').textContent")=='Mellem'); await g.screenshot(path='/tmp/s/L_mellem.png')
        for m in ['b3','b7','b8','b10','b11','b6']:
            await g.evaluate(f"async()=>{{const V=await import('./js/vej.js'),T=await import('./js/traening.js'); const {{k,krav}}=V.proeve('{m}'); T.koer(k,{{titel:'t',proeve:{{id:'{m}',krav,navn:'t'}}}})}}"); await g.wait_for_timeout(500); n,t=await koer(1); ok(f'{m}: {n} spørgsmål {t}',await V(f"V.resultat('{m}')?.s===100")); await g.keyboard.press('Escape'); await g.wait_for_timeout(500)
        await b.close()
asyncio.run(main())
