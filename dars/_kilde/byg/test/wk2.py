import sys,time
sys.path.insert(0,'/home/claude/dars-src'); from wk import driver
d=driver(393,900); d.get('http://127.0.0.1:8080/dars/'); time.sleep(2)
S=lambda n: (time.sleep(.9), d.save_screenshot(f'/tmp/w_{n}.png'))
J=d.execute_script; tryk=lambda t: J("const e=[...document.querySelectorAll('button')].filter(b=>b.textContent.trim()===arguments[0]).pop(); if(!e) throw Error('mangler '+arguments[0]); e.click()",t)
J("document.querySelector('.helt').click()"); S('a'); J("document.querySelector('.fuld .rundknap').click()"); time.sleep(1)
tryk('Begynd'); S('b'); tryk('Lær det'); time.sleep(.6)
for i in range(12):
    t=J("const o=[...document.querySelectorAll('.op')].pop(); const s=[...o.querySelectorAll('.bund .stor')].map(x=>x.textContent); return o.querySelector('.kar')?'kar':s.includes('Lær det')?'ny':s.includes('Vis svar')?'kort':s.includes('Fortsæt')?'f':'valg'")
    if t=='ny': tryk('Lær det')
    elif t=='valg': J("[...document.querySelectorAll('.op')].pop().querySelector('.valg button').click()"); S('c')
    elif t=='f': tryk('Fortsæt')
    elif t=='kort': tryk('Vis svar'); S('d'); break
    time.sleep(.7)
d.quit()
