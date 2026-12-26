# Safaris motor: et tryk på widgetten folder dagens ord ud, og det kan lukkes igen
import sys,time
sys.path.insert(0,'/home/claude/dars-src'); from wk import driver
d=driver(393,852); d.get('http://127.0.0.1:8080/dars/'); time.sleep(2)
o=d.execute_script("return document.querySelector('.helt').getAttribute('aria-label')")
d.get('about:blank'); d.get('http://127.0.0.1:8080/dars/#o='+(sys.argv[1] if len(sys.argv)>1 else 'b-lamma')); time.sleep(2.5)
print('dagens:',o,'| foldet ud:',d.execute_script("const f=document.querySelector('.fuld');return [!!f,f&&f.querySelector('.bet').textContent,f&&getComputedStyle(f).transform,location.hash.replace(/k=.*/,'k=…')]")); d.save_screenshot('/tmp/wk4.png')
d.execute_script("document.querySelector('.fuld [aria-label=Luk]').click()"); time.sleep(1.2); print('lukket:',d.execute_script("return [!document.querySelector('.fuld'),getComputedStyle(document.querySelector('.helt')).visibility]")); d.quit()
