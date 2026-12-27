# Normaliseret opslag i kildeteksterne. Bruges både til at finde og til at kontrollere citater.
import os,re,sys,array,pickle
SRC='/home/claude/src'; CACHE='/home/claude/work/cache'
TASH='\u064b\u064c\u064d\u064e\u064f\u0650\u0651\u0652\u0653\u0654\u0655\u0656\u0657\u0658\u0670\u0640\u06d6\u06d7\u06d8\u06d9\u06da\u06db\u06dc\u06df\u06e0\u06e1\u06e2\u06e3\u06e4\u06e5\u06e6\u06e7\u06e8\u06ea\u06eb\u06ec\u06ed\u200c\u200d\u200e\u200f'
MAP={}
for c in TASH: MAP[ord(c)]=None
for a,b in {'أ':'ا','إ':'ا','آ':'ا','ٱ':'ا','ى':'ي','ة':'ه','ؤ':'و','ئ':'ي','ء':None,'ی':'ي','ک':'ك'}.items(): MAP[ord(a)]=b
LET=re.compile('[\u0621-\u064a\u0671-\u06d3]')
def norm(s):
    """bogstavskelet: uden vokaler, hamza-bærere samlet, tegnsætning -> mellemrum"""
    s=s.translate(MAP); s=re.sub('[^\u0621-\u064a0-9٠-٩]+',' ',s); return s.strip()
def norm_map(s):
    out=[];pos=array.array('I');sp=True
    for i,ch in enumerate(s):
        o=ord(ch)
        if o in MAP:
            r=MAP[o]
            if r is None: continue
            out.append(r);pos.append(i);sp=False
        elif 0x621<=o<=0x64a or ch.isdigit():
            out.append(ch);pos.append(i);sp=False
        else:
            if not sp: out.append(' ');pos.append(i);sp=True
    return ''.join(out),pos
def clean_openiti(s):
    # fjern linjeskift-markører men behold sidemarkører som @@Vx/y@@ uden for bogstavstrengen
    i=s.find('#META#Header#End#'); s=s[i+17:] if i>=0 else s
    s=re.sub(r'\n~~',' ',s)
    s=re.sub(r'\bms\d+\b','',s)
    s=re.sub(r'«\s*\d+\s*»',' ',s)
    s=re.sub(r'\(\s*[\d ]{1,4}\s*\)|\[[وظ]\s*\d+\s*\]',' ',s) # fodnoter i parentes og bladnumre
    s=re.sub(r'(?<=[\u0621-\u064a])\d+(?=[\s.,،؛:!?؟])','',s) # fodnotetal klæbet til ordet
    return s
class Book:
    def __init__(self,path,key,openiti):
        self.key=key;self.openiti=openiti
        c=os.path.join(CACHE,re.sub('[^A-Za-z0-9_\u0600-\u06ff]','_',key)+'.pkl')
        if os.path.exists(c):
            self.raw,self.n,self.pos,self.pages=pickle.load(open(c,'rb'));return
        s=open(path,encoding='utf-8').read()
        pages=[]
        if openiti:
            s=clean_openiti(s)
            # sidemarkør står EFTER sidens tekst i OpenITI mARkdown (PageVxxPyyy afslutter siden)
            parts=re.split(r'(PageV\d+P\d+)',s);buf=[];ln=0
            for p in parts:
                m=re.fullmatch(r'PageV(\d+)P(\d+)',p)
                if m: pages.append((ln,int(m[1]),int(m[2])));buf.append(' ');ln+=1
                else: buf.append(p);ln+=len(p)
            s=''.join(buf)
        self.raw=s;self.n,self.pos=norm_map(s);self.pages=pages
        pickle.dump((self.raw,self.n,self.pos,self.pages),open(c,'wb'),protocol=4)
    def page_at(self,rawpos):
        import bisect
        ks=[p[0] for p in self.pages]
        i=bisect.bisect_left(ks,rawpos)
        return self.pages[i][1:] if i<len(ks) else None
    def find(self,q,limit=10,whole=True):
        q=norm(q);res=[];i=0
        while len(res)<limit:
            i=self.n.find(q,i)
            if i<0: break
            j=i+len(q)
            if not whole or ((i==0 or self.n[i-1]==' ') and (j>=len(self.n) or self.n[j]==' ')):
                res.append((i,j))
            i+=1
        return res
    def ctx(self,i,j,k=80):
        a=self.pos[max(0,i-k)];b=self.pos[min(len(self.pos)-1,j+k)]
        return re.sub(r'\s+',' ',self.raw[a:b])
_b={}
class ShamelaBog(Book):
    """en bog (eller et stykke af den) læst side for side fra shamela.ws. Nøgle: shamela:<bog>:<første side-id>-<sidste>"""
    def __init__(self,key):
        import shamela
        _,sid,om=key.split(':'); om=[tuple(map(int,x.split('-'))) for x in om.split(',')]; self.key=key;self.openiti=False;self.sid=int(sid);self.ids={}
        c=os.path.join(CACHE,re.sub('[^A-Za-z0-9_]','_',key)+'.pkl')
        if os.path.exists(c): self.raw,self.n,self.pos,self.pages,self.ids=pickle.load(open(c,'rb'));return
        ud=[];ln=0;self.pages=[]
        for p in [p for a,b in om for p in range(a,b+1)]:
            x=shamela.side(self.sid,p)
            if not x: continue
            t='\n'.join(t for _,t in x['p'])+'\n'; num=int(re.search(r'\d+',x['num'].translate(str.maketrans('٠١٢٣٤٥٦٧٨٩','0123456789')))[0]) if re.search(r'\d|[٠-٩]',x['num']) else 0
            v=int(re.search(r'\d+',x['del_'])[0]) if re.search(r'\d',x['del_'] or '') else 1
            ud.append(t);ln+=len(t);self.pages.append((ln-1,v,num));self.ids.setdefault((v,num),[]).append(p)
        self.raw=''.join(ud);self.n,self.pos=norm_map(self.raw); pickle.dump((self.raw,self.n,self.pos,self.pages,self.ids),open(c,'wb'),protocol=4)
def openiti(key):
    if key in _b: return _b[key]
    if key.startswith('shamela:'): _b[key]=ShamelaBog(key); return _b[key]
    root=SRC+'/books'
    c=[d for d in os.listdir(root) if d.startswith(key) or key in d]
    if not c: raise KeyError(key)
    _b[key]=Book(os.path.join(root,sorted(c)[0],'text'),sorted(c)[0],True);return _b[key]
def tk(key):
    k='tk:'+key
    if k in _b: return _b[k]
    root=SRC+'/tk'; c=[f for f in os.listdir(root) if key in f]
    if not c: raise KeyError(key)
    c=sorted(c,key=len)[0]
    _b[k]=Book(os.path.join(root,c),'tk_'+c,False);return _b[k]
def all_openiti(): return sorted(os.listdir(SRC+'/books'))
def all_tk(): return sorted(os.listdir(SRC+'/tk'))
