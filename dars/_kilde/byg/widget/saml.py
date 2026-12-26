# Lægger afkoder og tegn ind i live.js, og laver svarene til kontrollen (replies.json) af de færdige ordfiler.
import json,os,re
S='/home/claude/dars-src/'; W='/home/claude/widget-dagens-ord/'; R='/home/claude/sinan-polat.github.io/dars/w/'
glyf=open(S+'glyffer.js',encoding='utf-8').read().strip(); laes=open(W+'laes.txt',encoding='utf-8').read().strip()
t=open(S+'widget/live.kilde.js',encoding='utf-8').read().replace('// AFKODER',laes).replace('// GLYFFER',glyf)
open(W+'live.js','w',encoding='utf-8').write(t)
# ett opslag i sample.js bruger samme afkoder
s=open(W+'sample.js',encoding='utf-8').read()
json.dump({'https://portfolio.sinanp.dk/dars/w/'+f:json.load(open(R+f,encoding='utf-8')) for f in sorted(os.listdir(R))},open(W+'replies.json','w',encoding='utf-8'),ensure_ascii=False)
print('live.js',os.path.getsize(W+'live.js'),'art.js',os.path.getsize(W+'art.js'))
