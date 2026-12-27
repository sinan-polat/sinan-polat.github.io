# Kontrol af citater: ordlyd (bogstavskelet) mod kilden, side mod udgaven, tashkīl mod vokaliseret udgave.
import sys,re,json,os; sys.path.insert(0,'/home/claude/work')
import corp; from corp import norm,norm_map
import pickle
BOOKS={ # nøgle -> (openiti-nøgle, tashkeela-nøgler til vokalkontrol)
 'ajr':('IbnAjrum.Ajrumiyya',[]),'qud':('Quduri',['الجوهرة_النيرة','العناية','فتح_القدير']),'lub':('LubabFiSharhKitab',['الجوهرة_النيرة','العناية','فتح_القدير','رد_المحتار','درر_الحكام_شرح']),
 'nur':('NurIdah.Shamela0012117',[]),'mar':('MaraqiFalah',['رد_المحتار','فتح_القدير']),'jaw':('JawharaNayyira',['الجوهرة_النيرة']),
 'tar':('Tacrifat',[]),'anis':('AnisFuqaha',[]),'hid':('HidayaFi',['العناية','فتح_القدير']),
 'say':('SaydKhatir',[]),'qatr':('SharhQatrNada',[]),'aqil':('SharhCalaAlfiyya',[]),'alf':('0672IbnMalik.Alfiyya',[]),'mugh':('shamela:6972:200-206,449-454,478-575,676-682',[]),'shas':('shamela:6302:1-165',[]),
 'shaf':('ShafiyaFiCilmTasrif.Shamela',[]),'shafj':('ShafiyaFiCilmTasrif.JK',[]),'mift':('MiftahFiSarf',[]),
 'talk':('TalkhisMiftah',[]),'idah':('IdahFi',[]),'asr':('AsrarBalagha',[]),'dal':('DalailIcjaz',[]),'jawb':('JawahirBalagha',[]),
 'burh':('BurhanFi',[]),'itq':('Itqan',[]),'misb':('MisbahMunir',[]),'mukh':('MukhtarSihah',[]),'lis':('LisanCarab',[]),'asas':('AsasBalagha',[]),
 'kal':('KalilaWaDimna.Shamela',[]),'bukh':('Jahiz.Bukhala',[]),'uyun':('CuyunAkhbar',[]),'riy':('RiyadSalihin',[]),'adh':('Adhkar',[]),'adab':('AdabMufrad',[]),
 'muhk':('MuhkamFi',[]),'tib':('TibyanFi',[]),'tilb':('TalibatTalaba',['طلبة_الطلبة']),'mughq':('IbnQudamaMaqdisi.Mughni',[]),'bad':('BadaicSanaic',['بدائع']),'nahw':('NahwWadih',[]),
 'kash':('Kashshaf',[]),'sir':('SiraNabawiyya',[]),'adhk':('IbnJawzi.Adhkiya',[]),'bay':('BayanWaTabyin',[]),'jal':('TafsirJalalayn',[]),'maqs':('MaqsadAsna',[]),
}
HC={'B':'bukhari','M':'muslim','D':'abudawud','T':'tirmidhi','N':'nasai','I':'ibnmajah','Mk':'malik'}
_q=None
def quran():
    global _q
    if _q is None:
        d=json.load(open('/home/claude/src/quran/text/ara-quransimple.json'))['quran']; _q={}
        bas='بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ'
        for x in d:
            t=x['text'].strip()
            if x['verse']==1 and x['chapter'] not in (1,9) and norm(t).startswith(norm(bas)):
                n,p=norm_map(t); k=len(norm(bas)); t=t[p[k+1]:] if k+1<len(p) else t
            _q[(x['chapter'],x['verse'])]=t
    return _q
_h=None
def hadith():
    global _h
    if _h is None:
        import hq; _h={}
        for (s,no),(t,n,p,an) in hq.H.items():
            _h.setdefault((s,no.split('.')[0]) if s!='M' else (s,str(an).split('.')[0]),[]).append(t)
    return _h
def adab(no):
    b=corp.openiti('AdabMufrad.Shamela0012991'); m=re.search(r'(?<!\d)'+no+r' - (.*?)(?=\n#[^\n]*?\d+ - |\Z)',b.raw,re.S)
    return [m[1]] if m else None
def unbr(s): return s.replace('[','').replace(']','')
def slice_raw(raw,q):
    n,p=norm_map(raw); q=norm(q); m=re.search(r'(?:(?<=\s)|^)'+re.escape(q)+r'(?=\s|$)',n)
    if not m:
        # tillad at mellemrum er sat forskelligt
        n2=n.replace(' ',''); q2=q.replace(' ',''); i=n2.find(q2)
        if i<0: return None
        idx=[k for k,c in enumerate(n) if c!=' ']; a=idx[i]; b=idx[i+len(q2)-1]
    else: a,b=m.start(),m.end()-1
    s=p[a]; e=p[b]+1
    while e<len(raw) and ord(raw[e]) in corp.MAP and corp.MAP[ord(raw[e])] is None and raw[e] not in 'ء\u0640': e+=1
    return raw[s:e]
V='\u064b\u064c\u064d\u064e\u064f\u0650\u0651\u0652\u0670'
def units(s):
    out=[]
    s=s.replace('\u0622','\u0622') 
    for ch in s:
        if ch in V:
            if out: out[-1][1].add(ch)
        elif ch=='ء': out.append(['ء',set()])
        elif 0x621<=ord(ch)<=0x64a and ch!='\u0640': out.append([norm(ch) or ch,set()])
        elif ch=='ٱ': out.append(['ا',set()])
    return [u for u in out if u[0]!='ء']
def cmp_vow(mine,src):
    """returnér ord hvor vokalerne strider (ikke blot mangler)"""
    a,b=units(mine),units(src); bad=[]
    if [x[0] for x in a]!=[x[0] for x in b]: return ['?længde']
    SK={'\u0652'}
    # ordindeks for mine
    words=[w for w in re.split(r'\s+',mine) if units(w)]; wi=[]
    for k,w in enumerate(words): wi+= [k]*len(units(w))
    for k,(x,y) in enumerate(zip(a,b)):
        vx,vy=x[1]-{'\u0670'},y[1]-{'\u0670'}
        if x[0]=='ا' : continue
        if not vx or not vy: continue
        if vx!=vy and not (vx-{'\u0651'}==vy-{'\u0651'} and ('\u0651' in vx)!=('\u0651' in vy) and (k==0 or True) and x[0] in 'تثدذرزسشصضطظلن' ):
            w=words[wi[k]] if wi[k]<len(words) else '?'
            if w not in bad: bad.append(w)
    return bad
REF=re.compile(r'^(Q)(\d+):(\d+)(?:-(\d+))?$|^(B|M|D|T|N|I|Mk|A)(\d+)$|^([a-z]+):(\d+)/(\d+)$|^([a-z]+)$')
class Err(Exception): pass
report=[]
def check(cid,ex,ref,quiet=False):
    """returnerer (vist tekst, normaliseret ref). Rejser Err hvis citatet ikke findes."""
    if ref in ('own','',None): return ex,ref
    m=REF.match(ref)
    if not m: raise Err(f'{cid}: ugyldig ref {ref}')
    parts=[p.strip() for p in re.split(r'\s*…\s*',unbr(ex)) if norm(p)]
    if m[1]:
        S=int(m[2]);a=int(m[3]);b=int(m[4] or a); raw=' '.join(quran()[(S,v)] for v in range(a,b+1)); srcs=[raw]
    elif m[5]:
        srcs=hadith().get((m[5],m[6])) if m[5]!='A' else adab(m[6])
        if not srcs: raise Err(f'{cid}: hadith {ref} findes ikke')
    else:
        key=m[7] or m[10]
        if key not in BOOKS: raise Err(f'{cid}: ukendt bog {key}')
        bk=corp.openiti(BOOKS[key][0]); want=(int(m[8]),int(m[9])) if m[7] else None; pages=None
        for p in parts:
            r=bk.find(p,3000,True) or bk.find(p,3000,False)
            if not r:
                n2=bk.n.replace(' ',''); q2=norm(p).replace(' ',''); i=n2.find(q2)
                if i<0: raise Err(f'{cid}: IKKE FUNDET i {key}: {p}')
                idx=[k for k,c in enumerate(bk.n) if c!=' ']; r=[(idx[i],idx[i+len(q2)-1]+1)]
            pg=[]
            for (i,j) in r:
                for z in (i,j-1):
                    q=bk.page_at(bk.pos[z])
                    if q and q not in pg: pg.append(q)
            if want and want not in pg and bk.pages: raise Err(f'{cid}: forkert side {want}, findes på {pg[:6]}: {p}')
            if not want: want=pg[0] if pg else None
        if not m[7] and want: ref=f'{key}:{want[0]}/{want[1]}'
        # vokalkontrol mod Tashkeela
        for tkk in BOOKS[key][1]:
            tb=corp.tk(tkk); r=None
            for p in parts:
                r=tb.find(p,1,True)
                if r:
                    i,j=r[0]; s=slice_raw(tb.raw[max(0,tb.pos[i]-2):tb.pos[min(j,len(tb.pos)-1)]+3],p)
                    if s:
                        bad=cmp_vow(p,s)
                        if bad: report.append(f'{cid} ~{tkk[:9]}: {" ".join(bad)}  <<{re.sub(chr(10)," ",s)}>>')
                        break
            if r: break
        return ex,ref
    # Koran og hadith: ordlyd + vokaler
    ok=False
    for raw in srcs:
        sl=[slice_raw(raw,p) for p in parts]
        if all(sl):
            ok=True
            for p,s in zip(parts,sl):
                s2=re.sub('[\u06d6-\u06ed]','',s); bad=cmp_vow(p,s2)
                if bad: report.append(f'{cid} {ref}: {" ".join(bad)}  <<{s2}>>')
            break
    if not ok:
        miss=[p for p in parts if not any(slice_raw(r,p) for r in srcs)]
        raise Err(f'{cid}: IKKE FUNDET i {ref}: {miss}  <<{srcs[0][-260:]}>>')
    return ex,ref
def cards(path):
    out=[];cur=None
    for ln in open(path,encoding='utf-8'):
        ln=ln.rstrip('\n')
        if not ln.strip() or ln.startswith('#'): continue
        if ln.startswith('@set '): cur=ln[5:].strip(); continue
        f=[x.strip() for x in ln.split(' | ')]
        if len(f)<6: raise SystemExit(f'for få felter: {ln[:80]}')
        out.append(dict(id=f[0],ar=f[1],da=f[2],ex=f[3],exda=f[4],ref=f[5],note=f[6] if len(f)>6 else '',set=cur))
    return out
INL=re.compile(r'\{\{([^|{}]+)\|([^{}]+)\}\}')
def check_inline(cid,txt):
    for m in INL.finditer(txt or ''): check(cid+'/note',m[2],m[1])
if __name__=='__main__':
    errs=0;ids=set()
    for p in sys.argv[1:]:
        cs=cards(p)
        for c in cs:
            if c['id'] in ids: print('DUBLET',c['id']);errs+=1
            ids.add(c['id'])
            try: check(c['id'],c['ex'],c['ref']); check_inline(c['id'],c['note'])
            except Err as e: print('FEJL',e);errs+=1
            if '[' not in c['ex']: print('uden markering',c['id'])
        print(p,len(cs),'poster')
    print('\n'.join(report)); print('FEJL I ALT',errs)
