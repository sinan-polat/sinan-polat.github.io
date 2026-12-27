# Finder for hvert bogcitat den side på Shamela, hvor det står, og kontrollerer ordlyden på selve siden.
import sys,re,json,collections,os; sys.path.insert(0,'/home/claude/work')
import corp,verify,shamela,sidekort
from corp import norm
EKSTRA={'qud':124336}                      # samme udgave, andet nummer end i OpenITI
UDEN={'talk','idah'}                        # findes ikke i den citerede udgave på Shamela
R='/home/claude/sinan-polat.github.io/dars/data/'
def dele(q): return [p for p in re.split(r'\s*…\s*',q.replace('[','').replace(']','').replace('\u200d','')) if norm(p)]
def tal(s):
    s=str(s).translate(str.maketrans('٠١٢٣٤٥٦٧٨٩','0123456789')); m=re.search(r'\d+',s); return int(m[0]) if m else None
def findside(b,sid,vol,pg,gaet,flerbind):
    """alle side-id'er med dette trykte sidetal"""
    p=max(1,gaet); set_=set()
    for _ in range(14):
        x=shamela.side(sid,p); set_.add(p)
        if not x: p+=1; continue
        n=tal(x['num']); d=tal(x['del_']) or 1
        if n is None: p+=1; continue
        if flerbind and d!=vol: p+=(vol-d)*200; p=max(1,p); continue
        if n==pg: break
        ny=max(1,p+(pg-n)); p=ny if ny not in set_ else (p+1 if pg>n else max(1,p-1))
    else: return []
    ids=[p]; a=p
    while a>1:
        x=shamela.side(sid,a-1)
        if x and tal(x['num'])==pg and (not flerbind or (tal(x['del_']) or 1)==vol): ids.insert(0,a-1); a-=1
        else: break
    a=p
    while True:
        x=shamela.side(sid,a+1)
        if x and tal(x['num'])==pg and (not flerbind or (tal(x['del_']) or 1)==vol): ids.append(a+1); a+=1
        else: break
    return ids
if __name__=='__main__':
    K=json.load(open(R+'kilder.json',encoding='utf-8'))['bog']; U=sidekort.refs(); ud={}; fejl=[]
    refs=collections.defaultdict(list)
    for r,l in U.items():
        m=re.match(r'^([a-z]+):(\d+)/(\d+)$',r or '')
        if m: refs[m[1]].append((int(m[2]),int(m[3]),r,l))
    kun=set(sys.argv[1:])
    for b,l in sorted(refs.items()):
        if kun and b not in kun: continue
        sid=EKSTRA.get(b) or K[b][5]
        if b in UDEN or not sid: print(b,'uden Shamela'); continue
        bk=corp.openiti(verify.BOOKS[b][0]); pages=[p[1:] for p in bk.pages]; nul=1 if pages[0]==(0,0) else 0; flerbind=bool(K[b][6])
        ok=0
        for vol,pg,r,cit in sorted(l):
            i=next((k for k,p in enumerate(pages) if p==(vol,pg)),0)+1-nul
            ids=getattr(bk,'ids',{}).get((vol,pg)) or findside(b,sid,vol,pg,i,flerbind)
            if not ids: fejl.append(f'{r}: siden findes ikke (gæt {i})'); continue
            tekst={q:norm('\n'.join(t for _,t in shamela.side(sid,q)['p'])) for q in ids}
            naest=shamela.side(sid,ids[-1]+1); foer=shamela.side(sid,ids[0]-1) if ids[0]>1 else None
            alt=' '.join(tekst.values()); alt2=(norm('\n'.join(t for _,t in foer['p']))+' ' if foer else '')+alt+(' '+norm('\n'.join(t for _,t in naest['p'])) if naest else '')
            ud[r]={'sid':sid,'ids':ids}
            for q,hvor in cit:
                for d in dele(q):
                    n=norm(d); ns=n.replace(' ','')
                    if n in alt or ns in alt.replace(' ',''): ok+=1
                    elif ns in alt2.replace(' ',''): ok+=1; ud[r]['nabo']=1
                    else: fejl.append(f'{r} {hvor}: står ikke på siden {ids}: {d[:70]}')
        print(b,'citatdele på plads',ok,flush=True)
    json.dump(ud,open('/home/claude/work/cache/shamela_ids.json','w'),ensure_ascii=False)
    print('FEJL',len(fejl)); print('\n'.join(fejl))
