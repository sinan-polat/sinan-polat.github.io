# WebKit (samme motor som Safari): læsestykke, glose, opgave med markering, balagha, søgning, Mig, kilder
import sys,time,json
sys.path.insert(0,'/home/claude/dars-src'); from wk import driver
B=int(sys.argv[1]) if len(sys.argv)>1 else 393
d=driver(B,852); d.get('http://127.0.0.1:8080/dars/'); time.sleep(2.2)
d.execute_script("window.__f=[];addEventListener('error',e=>__f.push(String(e.message)));addEventListener('unhandledrejection',e=>__f.push(String(e.reason)))")
J=lambda s: d.execute_script(s)
S=lambda n: d.save_screenshot(f'/tmp/v_{n}.png')
top="[...document.querySelectorAll('.fane.til .side')].pop()"
def fane(i): J(f"document.querySelectorAll('#bar button')[{i}].click()"); time.sleep(.9)
def knap(t,sel='button'): 
    r=J(f"const k=[...document.querySelectorAll({json.dumps(sel)})].filter(e=>e.textContent.includes({json.dumps(t)})&&e.offsetParent).pop(); if(k)k.click(); return !!k"); time.sleep(1.1); 
    if not r: print('mangler',t)
fane(1); J(f"{top}.querySelector('.rul').scrollTop=9999"); time.sleep(.5); S('1laer')
knap('Kend din tid'); S('2laes')
J(f"{top}.querySelector('.rul').scrollTop=760"); time.sleep(.4); S('3laes')
knap('Vis dansk'); J(f"{top}.querySelectorAll('.glose')[1].click()"); time.sleep(1); S('4glose')
J("document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}))"); time.sleep(.9)
knap('Forstod du det'); S('5opg')
print('fejl',J('return __f'))
d.quit()
