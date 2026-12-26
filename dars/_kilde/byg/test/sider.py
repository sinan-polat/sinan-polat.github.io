# Fotograferer Mig, Til sheikhen, Kilder og kontrol-arket med en opdigtet fremgang, samt fire opgavetyper
import asyncio,sys,json,random
from playwright.async_api import async_playwright
UA='Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1'
MORK='mork' in sys.argv; B=next((int(a[2:]) for a in sys.argv if a.startswith('b=')),393)
D='/home/claude/sinan-polat.github.io/dars/data/'
import time,datetime
t=int((time.time()+3600)//86400); K=json.load(open(D+'ord.json'))['kort']; random.seed(4); ids=random.sample(list(K),120)
L={'v':1,'k':{i:[random.choice([2.3,6,18,40]),5,t-2,t+random.choice([0,1,3,9,30]),3,0,29972000+n] for n,i in enumerate(ids)},'l':{**{f'n{n:02}':{'t':29972000,'s':90} for n in range(1,13)},**{f's{n:02}':{'t':29972000,'s':90} for n in range(1,6)},'b01':{'t':1,'s':80},'r01':{'t':1,'s':100},'r02':{'t':1,'s':100}},
 'd':{(datetime.date(2026,12,26)-datetime.timedelta(days=i)).isoformat():[random.randint(12,60),30,600,6] for i in range(0,40) if i%6!=5},'f':{'b04':{'t':1,'n':'Hvad er forskellen på taqrīr og inkār?'},'r06':{'t':2,'n':''},ids[0]:{'t':3,'n':''}},'s':{'nahw':[1.2,20],'n07':[2.4,9],'s03':[1.9,8]},'i':{'min':10,'sk':1,'vok':True,'tid':'07:15','u':0}}
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        c=await b.new_context(viewport={'width':B,'height':852},device_scale_factor=2,is_mobile=True,has_touch=True,user_agent=UA,color_scheme='dark' if MORK else 'light',locale='da-DK',timezone_id='Europe/Copenhagen',service_workers='block')
        await c.route('**/functions/v1/**',lambda r: r.fulfill(status=200,content_type='application/json',headers={'access-control-allow-origin':'*'},body='{"rev":1}'))
        await c.add_init_script(f"if(!localStorage['dars.v1'])localStorage['dars.v1']={json.dumps(json.dumps(L))}")
        g=await c.new_page(); g.on('pageerror',lambda e: print('FEJL',str(e)[:300]))
        await g.goto('http://127.0.0.1:8080/dars/'); await g.wait_for_timeout(1000)
        S=lambda n: g.screenshot(path=f'/tmp/s_{n}.png')
        top=lambda: g.locator('.fane.til .side').last
        await S('0idag')
        await g.locator('#bar button').nth(3).tap(); await g.wait_for_timeout(700); await S('1mig')
        await g.evaluate("()=>{[...document.querySelectorAll('.fane.til .side')].pop().querySelector('.rul').scrollTop=640}"); await g.wait_for_timeout(300); await S('2mig')
        await g.evaluate("()=>{[...document.querySelectorAll('.fane.til .side')].pop().querySelector('.rul').scrollTop=9999}"); await g.wait_for_timeout(300); await S('3mig')
        await top().get_by_text('Min liste').tap(); await g.wait_for_timeout(700); await S('4sheikh'); await g.locator('.fane.til .side').last.get_by_label('Tilbage').tap(); await g.wait_for_timeout(700)
        await top().get_by_text('Kilder',exact=False).first.tap(); await g.wait_for_timeout(700); await S('5kilder')
        await g.evaluate("()=>{[...document.querySelectorAll('.fane.til .side')].pop().querySelector('.rul').scrollTop=9999}"); await g.wait_for_timeout(300); await S('6kilder')
        await g.locator('.fane.til .side').last.get_by_label('Tilbage').tap(); await g.wait_for_timeout(700)
        await top().get_by_text('Sådan er det kontrolleret').tap(); await g.wait_for_timeout(800); await S('7om'); await g.keyboard.press('Escape'); await g.wait_for_timeout(600)
        # opgaver
        J='''async([l,m])=>{const T=await import('/dars/js/traening.js'),{D}=await import('/dars/js/data.js'); T.koer(l.map(id=>({id:Object.keys(D.opg).find(o=>D.opg[o].lek===id&&D.opg[o].k===m),m:'opg'})),{omr:l[0][0]=='b'?'balagha':l[0][0]=='s'?'sarf':'nahw'})}'''
        for n,(l,m) in enumerate((('n05','tap'),('s08','mc'),('b06','tap'),('b12','mc'))):
            await g.evaluate(J,[[l],m]); await g.wait_for_timeout(900); await S(f'8op{n}')
            await g.evaluate("()=>{const o=[...document.querySelectorAll('.op')].pop(); (o.querySelector('.tapord button')||o.querySelector('.valg button')||o.querySelector('.bakke button')).click()}"); await g.wait_for_timeout(900); await S(f'9op{n}')
            await g.locator('.fuld').last.get_by_label('Luk træningen').tap(); await g.wait_for_timeout(700)
        await b.close()
asyncio.run(main())
