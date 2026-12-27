# Finder hver bogsides nummer i rækken (Shamelas side-id er normalt sidens nummer i rækken) og teksten på siden.
import sys,os,re,json,collections; sys.path.insert(0,'/home/claude/work')
import corp,verify
R='/home/claude/sinan-polat.github.io/dars/data/'
def refs():
    """alle henvisninger i appens data -> de citater, der står ved dem"""
    ud=collections.defaultdict(list); INL=re.compile(r'⟦([^⟧]*)¦([^⟧]*)⟧')
    def gaa(x,hvor):
        if isinstance(x,str):
            for m in INL.finditer(x): ud[m[2]].append((m[1],hvor))
        elif isinstance(x,list):
            for y in x: gaa(y,hvor)
        elif isinstance(x,dict):
            hvor=x.get('id') if isinstance(x.get('id'),str) else hvor; r=x.get('r')
            if isinstance(r,str) and r:
                q=x.get('x') or x.get('a') or (' '.join(w for w,_ in x['l']) if x.get('k')=='irab' else '')
                if q and isinstance(q,str): ud[r].append((q,hvor))
            g=x.get('g')                       # en opgaves regel, når den har sit eget sted i bogen
            if isinstance(g,list) and len(g)==2 and isinstance(g[0],str): ud[g[0]].append((g[1],hvor))
            for y in x.values(): gaa(y,hvor)
    for i,k in json.load(open(R+'ord.json',encoding='utf-8'))['kort'].items(): gaa({**k,'id':i},i)
    for f in ('lektioner','laes'): gaa(json.load(open(R+f+'.json',encoding='utf-8')),f)
    for i,d in json.load(open(R+'dyb.json',encoding='utf-8')).items(): gaa(d,i)
    return ud
if __name__=='__main__':
    U=refs(); boeger=collections.defaultdict(set)
    for r in U:
        m=re.match(r'^([a-z]+):(\d+)/(\d+)$',r)
        if m: boeger[m[1]].add((int(m[2]),int(m[3])))
    print(len(U),'forskellige henvisninger;',sum(len(v) for v in boeger.values()),'bogsider i',len(boeger),'bøger;',sum(1 for r in U if r and r[0]=='Q'),'koransteder;',sum(1 for r in U if re.match(r'^[BMDTNIA]\d+$',r)),'hadith')
    K=json.load(open(R+'kilder.json',encoding='utf-8'))['bog']
    for b,ps in sorted(boeger.items()):
        bk=corp.openiti(verify.BOOKS[b][0]); pages=[p[1:] for p in bk.pages]
        idx=collections.defaultdict(list)
        for i,p in enumerate(pages): idx[p].append(i+1)
        ex=sorted(ps)[:4]
        print(b,bk.key[:60],'| shamela',K[b][5],'| sider i alt',len(pages),'første',pages[:2],'| brugt',len(ps),[(p,idx[p]) for p in ex],'dobbelt',sum(1 for p in ps if len(idx[p])!=1))
