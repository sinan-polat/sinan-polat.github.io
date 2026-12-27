# Samler udgaven: version, filliste til offline-brug og opstartsbilleder.
import os,re,hashlib,json
R='/home/claude/sinan-polat.github.io/dars/'
filer=[]
for d,_,fs in os.walk(R):
    for f in fs:
        p=os.path.relpath(os.path.join(d,f),R)
        if p.startswith(('start/','w/','_kilde/','data/kilde/')) or p in('sw.js','fonts/OFL.txt','index.html'): continue
        filer.append(p)
filer.sort(); h=hashlib.sha1()
html=open(R+'index.html',encoding='utf-8').read()
for p in filer: h.update(p.encode()); h.update(open(R+p,'rb').read())
h.update(re.sub('data-v="[^"]*"','',html).encode()); v=h.hexdigest()[:8]
open(R+'index.html','w',encoding='utf-8').write(re.sub('data-v="[^"]*"',f'data-v="{v}"',html))
t=open('/home/claude/dars-src/sw.tpl.js',encoding='utf-8').read().replace('__V__',v).replace('__FILER__',json.dumps(['./']+filer))
open(R+'sw.js','w',encoding='utf-8').write(t); print('version',v,len(filer),'filer',sum(os.path.getsize(R+p) for p in filer)//1024,'KB')
