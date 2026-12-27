# WebKit (samme motor som Safari): niveauer, lås, emne, prøve, uddybning, kilde
import sys,time,json
sys.path.insert(0,'/home/claude/dars-src'); from wk import driver
d=driver(393,852); d.get('http://127.0.0.1:8080/dars/data/vej.json'); time.sleep(.8)
d.execute_script("localStorage['dars.v1']=JSON.stringify({v:1,k:{},l:{n01:{t:1,s:83}},d:{},s:{},f:{}})"); d.get('http://127.0.0.1:8080/dars/'); time.sleep(2.4)
d.execute_script("window.__f=[];addEventListener('error',e=>__f.push(String(e.message)));addEventListener('unhandledrejection',e=>__f.push(String(e.reason)))")
J=lambda s: d.execute_script(s)
S=lambda n: d.save_screenshot(f'/tmp/s/w_{n}.png')
top="[...document.querySelectorAll('.fane.til .side')].pop()"
esc=lambda: (J("document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}))"),time.sleep(.9))
def fane(i): J(f"document.querySelectorAll('#bar button')[{i}].click()"); time.sleep(.9)
def knap(t,sel='button'):
    r=J(f"const k=[...document.querySelectorAll({json.dumps(sel)})].filter(e=>e.textContent.includes({json.dumps(t)})&&e.offsetParent).pop(); if(k)k.click(); return !!k"); time.sleep(1.2)
    if not r: print('mangler',t)
S('1idag'); fane(1); S('2laer'); knap('De fire tilstande'); S('3laas'); esc(); knap('Ordet og dets tegn'); S('4emne'); knap('Kend ordet på dets tegn'); time.sleep(.4); knap('Forklar det på en anden måde'); S('5uddyb'); esc()
J(f"[...{top}.querySelectorAll('.kilde')][0].click()"); time.sleep(1.6); S('6kilde'); esc(); knap('Øv dig'); knap('Ved ikke'); time.sleep(.6); S('7svar')
print('fejl',J('return __f')); d.quit()
