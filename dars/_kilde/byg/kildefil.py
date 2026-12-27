# Laver de sider, kilderne åbner på: muṣḥafens 604 sider, hele hadithen og selve bogsiden med citatet.
import sys,re,json,os,collections,hashlib; sys.path.insert(0,'/home/claude/work')
import verify,corp,shamela,sidekort
from kildesider import dele,EKSTRA,UDEN
from corp import norm
D='/home/claude/sinan-polat.github.io/dars/data/'; UD=D+'kilde/'; os.makedirs(UD,exist_ok=True)
for f in os.listdir(UD): os.remove(UD+f)
filer={}
def skriv(n,d):
    s=json.dumps(d,ensure_ascii=False,separators=(',',':')); open(UD+n+'.json','w',encoding='utf-8').write(s); filer[n]=hashlib.sha1(s.encode()).hexdigest()[:6]; return len(s.encode())
# --- Koranen side for side som i Medina-muṣḥafen
info=json.load(open('/home/claude/src/quran/info.json'))['pages']['references']; Q=verify.quran(); start=[[p['start']['chapter'],p['start']['verse']] for p in info]
noegler=sorted(Q); sider=collections.defaultdict(list); i=0
for k in noegler:
    while i+1<len(start) and tuple(start[i+1])<=k: i+=1
    sider[i+1].append([k[0],k[1],Q[k]])
assert len(sider)==604
tot=sum(skriv(f'm{g:02d}',{str(s):sider[s] for s in range(g*20+1,min(604,g*20+20)+1)}) for g in range(31))
print('muṣḥaf',tot//1024,'KB')
# --- hadith i fuld længde
U=sidekort.refs(); K=json.load(open(D+'kilder.json',encoding='utf-8')); had={}; fejl=[]
def ren(t): return re.sub(r'\s+',' ',re.sub(r'<[^>]+>','',t)).strip()
for r,cit in U.items():
    m=re.match(r'^([BMDTNIA])(\d+)$',r or '')
    if not m: continue
    src=verify.adab(m[2]) if m[1]=='A' else verify.hadith().get((m[1],m[2]))
    val=None
    for t in src or []:
        n=norm(t).replace(' ','')
        if all(norm(d).replace(' ','') in n for q,_ in cit for d in dele(q)): val=t; break
    if val is None:   # flere varianter under samme nummer: tag den, der rummer flest af citaterne
        val=max(src,key=lambda t: sum(norm(d).replace(' ','') in norm(t).replace(' ','') for q,_ in cit for d in dele(q)))
        for q,h in cit:
            for d in dele(q):
                if norm(d).replace(' ','') not in norm(val).replace(' ',''): fejl.append(f'{r} {h}: {d[:60]}')
    if m[1]=='A': val=re.sub(r'\s*#\s*|~~|\bPageV\d+P\d+\b',' ',val)
    had[r]=ren(val)
print('hadith',len(had),skriv('had',had)//1024,'KB')
# --- bogsider
ids=json.load(open('/home/claude/work/cache/shamela_ids.json'))
boeger=collections.defaultdict(dict); tot=0
def openiti_side(b,vol,pg):
    bk=corp.openiti(verify.BOOKS[b][0]); a=0; ud=[]
    for pos,v,p in bk.pages:
        if (v,p)==(vol,pg): ud.append(bk.raw[a:pos])
        a=pos
    t='\n'.join(ud); t=re.sub(r'<[^>]+>','',t); t=re.sub(r'\n?~~',' ',t); af=[re.sub(r'\s+',' ',re.sub(r'[#|%]+|\$+|\bAUTO\b|\bPageV\w+',' ',x)).strip() for x in re.split(r'\n+#?',t)]
    return [x for x in af if norm(x)]
FOD0=re.compile(r'\s?[(«\[]\s*[٠-٩]{1,3}\s*[)»\]](?=[\s.,،؛:!؟?]|$)')
FOD=re.compile(r'(?<=[\u0621-\u064a\u064b-\u0652.،؛:!؟?"»)\]}])\s?[٠-٩]{1,2}(?=[\s.,،؛:!؟?")\]}»]|$)')   # fodnotetal
def fodfri(t): return FOD.sub('',FOD0.sub('',t))
for r,cit in U.items():
    m=re.match(r'^([a-z]+):(\d+)/(\d+)$',r or '')
    if not m: continue
    b=m[1]; ref=f'{m[2]}/{m[3]}'
    if b in UDEN or r not in ids:
        t=[['',x] for x in openiti_side(b,int(m[2]),int(m[3]))]; blokke=[[0,t]]
    else:
        x=ids[r]; blokke=[]
        for q in x['ids']:
            s=shamela.side(x['sid'],q); blokke.append([q,[[a,re.sub(r'\s+',' ',fodfri(t)).strip()] for a,t in s['p']]])
    alt=norm(' '.join(t for _,l in blokke for _,t in l)).replace(' ','')
    boeger[b][ref]={'b':blokke}
    for q,h in cit:
        for d in dele(q):
            n=norm(d).replace(' ','')
            if n in alt: continue
            # citatet går over sidens kant: tag naboen med
            if b not in UDEN and r in ids:
                for naer in (ids[r]['ids'][-1]+1,ids[r]['ids'][0]-1):
                    s=shamela.side(ids[r]['sid'],naer)
                    if not s: continue
                    t=[[a,re.sub(r'\s+',' ',fodfri(t)).strip()] for a,t in s['p']]
                    al2=[blokke+[[naer,t,s['num']]],[[naer,t,s['num']]]+blokke][naer<ids[r]['ids'][0]]
                    if n in norm(' '.join(t for bl in al2 for _,t in bl[1])).replace(' ',''): boeger[b][ref]={'b':al2}; blokke=al2; alt=norm(' '.join(t for bl in al2 for _,t in bl[1])).replace(' ',''); break
                else: fejl.append(f'{r} {h}: {d[:70]}')
            else:
                for dn in (1,-1):
                    t=[['',x] for x in openiti_side(b,int(m[2]),int(m[3])+dn)]; al2=blokke+[[0,t,str(int(m[3])+1)]] if dn>0 else [[0,t,str(int(m[3])-1)]]+blokke
                    if t and n in norm(' '.join(t for bl in al2 for _,t in bl[1])).replace(' ',''): boeger[b][ref]={'b':al2}; blokke=al2; alt=norm(' '.join(t for bl in al2 for _,t in bl[1])).replace(' ',''); break
                else: fejl.append(f'{r} {h}: {d[:70]}')
for b,d in boeger.items():
    sid=EKSTRA.get(b) or K['bog'][b][5]; tot+=skriv(b,{'sid':None if b in UDEN else sid,'s':d})
print('bøger',len(boeger),sum(len(d) for d in boeger.values()),'sider',tot//1024,'KB')
K['mus']=start; K['kf']=filer
for b in boeger:
    if b in EKSTRA: K['bog'][b][5]=EKSTRA[b]
json.dump(K,open(D+'kilder.json','w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
print('FEJL',len(fejl)); print('\n'.join(fejl))
