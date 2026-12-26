import asyncio,os
from playwright.async_api import async_playwright
UD='/home/claude/sinan-polat.github.io/dars/ikon/'
HTML='''<!doctype html><meta charset=utf8><style>@font-face{font-family:G;src:url(http://127.0.0.1:8080/dars/fonts/dars-guld.woff2)}
html,body{margin:0;background:%s}#i{position:relative;width:%dpx;height:%dpx;overflow:hidden;display:grid;place-items:center;color:#fff}canvas{position:absolute;inset:0;width:100%%;height:100%%}
b{position:relative;font:400 %dpx/1 G;direction:rtl;transform:translateY(%d%%)}</style><div id=i><canvas id=c></canvas><b>%s</b></div>
<script type=module>import {moenster} from 'http://127.0.0.1:8080/dars/js/ui.js'; const c=document.getElementById('c'); %s; await document.fonts.ready; await document.fonts.load('80px G','ض'); document.title='ok'</script>'''
STAR='''const s=c.width=c.height=%d,x=c.getContext('2d');let g=x.createLinearGradient(0,0,s*.35,s);g.addColorStop(0,'#3A6BF0');g.addColorStop(1,'#132B80');x.fillStyle=g;x.fillRect(0,0,s,s);g=x.createRadialGradient(s*.85,0,0,s*.85,0,s*.9);g.addColorStop(0,'rgba(140,175,255,.75)');g.addColorStop(1,'rgba(140,175,255,0)');x.fillStyle=g;x.fillRect(0,0,s,s);
x.strokeStyle='rgba(255,255,255,.17)';x.lineWidth=s*.007;x.lineJoin='round';for(const q of [.47,.36]){x.beginPath();for(let t=0;t<16;t++){const u=t*Math.PI/8,r=s*q*(t%%2?.7654:1);x.lineTo(s/2+Math.cos(u)*r,s/2+Math.sin(u)*r)}x.closePath();x.stroke()}'''
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-web-security']); 
        async def tag(fil,s,fs,dy=-9,bg='#132B80'):
            pg=await b.new_page(viewport={'width':s,'height':s}); await pg.goto('http://127.0.0.1:8080/dars/manifest.webmanifest'); await pg.set_content(HTML%(bg,s,s,fs,dy,'ضَ',STAR%s)); await pg.wait_for_function("document.title=='ok'"); await pg.wait_for_timeout(200); await pg.screenshot(path=UD+fil); await pg.close()
        await tag('512.png',512,300); await tag('192.png',192,112); await tag('180.png',180,106); await tag('maske.png',512,240)
        await b.close()
asyncio.run(main())
