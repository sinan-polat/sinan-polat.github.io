import sys,time,os
sys.path.insert(0,'/home/claude/dars-src'); from wk import driver
U='http://127.0.0.1:8080/dars/'
d=driver(393,900); d.get(U); time.sleep(2.2)
print(d.execute_script('return [innerWidth,innerHeight,devicePixelRatio, document.documentElement.className, document.querySelectorAll(".fane.til .side").length]'))
print('fejl',d.execute_script('return window.__fejl||null'))
S=lambda n: d.save_screenshot(f'/tmp/w_{n}.png')
S('idag'); 
d.execute_script("document.querySelector('.fane.til .rul').scrollTop=520"); time.sleep(.5); S('idag2')
for n,t in ((1,'laer'),(2,'traen'),(3,'mig')):
    d.execute_script(f"document.querySelectorAll('#bar button')[{n}].click()"); time.sleep(.9); S(t)
d.quit()
