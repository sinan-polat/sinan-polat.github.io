# Laver widgettens data: hvert ord sat med appens egen skrift, så bogstaver og vokaler kan tegnes hver for sig.
#   dars/w/liste.json   ordene til dagens ord, område for område, i den rækkefølge appen bruger
#   dars/w/<id>.json    ét ord: tekst, betydning, eksempel, kilde og tegnenes pladser
# Selve tegnene (glyffer.js) ligger i widgettens kode.
import json,re,os,io,collections,sys
import uharfbuzz as hb
from fontTools.ttLib import TTFont
R='/home/claude/sinan-polat.github.io/dars/'; UD=R+'w/'; EM=1000
F=TTFont(R+'fonts/dars-guld.woff2'); F.flavor=None; b=io.BytesIO(); F.save(b); hbf=hb.Font(hb.Face(b.getvalue())); GO=F.getGlyphOrder(); GL=F['glyf']; COLR=F['COLR'].ColorLayers; K=EM/F['head'].unitsPerEm
AL=[chr(c) for c in range(35,127) if chr(c) not in '\\`$"\'']   # 87 sikre tegn
B=len(AL)-64   # 23
def tal(z):
    """0-63: ét tegn. op til 64+22*87: to tegn. ellers fire"""
    if z<64: return AL[z]
    q=z-64
    if q<(B-1)*len(AL): return AL[64+q//len(AL)]+AL[q%len(AL)]
    return AL[-1]+AL[z//len(AL)**2]+AL[z//len(AL)%len(AL)]+AL[z%len(AL)]
sgn=lambda v: tal(2*v if v>=0 else -2*v-1)
def omrids(g):
    """TrueType-punkter: antal, om de ligger på kurven, og skridtene fra punkt til punkt"""
    co,ends,fl=GL[g].getCoordinates(GL); ud=''; a=0; x0=y0=0
    for e in ends:
        p=[(round(co[i][0]*K),round(-co[i][1]*K),fl[i]&1) for i in range(a,e+1)]; a=e+1
        ud+=tal(len(p)); bits=[q[2] for q in p]
        for i in range(0,len(p),6): ud+=AL[sum(v<<j for j,v in enumerate(bits[i:i+6]))]
        for x,y,_ in p: ud+=sgn(x-x0)+sgn(y-y0); x0,y0=x,y
    return ud
def boks(g):
    co,_,_=GL[g].getCoordinates(GL); return (min(c[1] for c in co)*K,max(c[1] for c in co)*K) if len(co) else (0,0)
def saet(t,maal=()):
    """ét ord -> (bredde, [(glyf, vokal?, mål?, x, y)])"""
    bu=hb.Buffer(); bu.add_str(t); bu.direction='rtl'; bu.script='Arab'; bu.language='ar'; hb.shape(hbf,bu,{})
    x=0; ud=[]
    for i,p in zip(bu.glyph_infos,bu.glyph_positions):
        g=GO[i.codepoint]; m=i.cluster in maal
        if i.codepoint==0: raise SystemExit(f'skriften mangler et tegn i {t!r}')
        for n,c in ([(l.name,l.colorID==0) for l in COLR[g]] if g in COLR else [(g,False)]):
            if GL[n].numberOfContours: ud.append((n,c,m,round((x+p.x_offset)*K),round(-p.y_offset*K)))
        x+=p.x_advance
    return round(x*K),ud
def ord_af(s):
    """deler en sætning i ord og husker, hvilke bogstaver der er målordet"""
    s=re.sub('[\u200c-\u200f]','',s); ud=[]; t=''; m=set(); inde=False
    for c in s+' ':
        if c in '[]': inde=c=='['; continue
        if c==' ':
            if t: ud.append((t,frozenset(m)))
            t=''; m=set(); continue
        if inde: m.add(len(t))
        t+=c
    return ud
def egnet(k): return len(k['a'])<=26 and not re.search(r'(^| )ج( |$)|[↔·+a-zA-Z]',k['a'])
O=json.load(open(R+'data/ord.json',encoding='utf-8')); Q=json.load(open(R+'data/kilder.json',encoding='utf-8'))
HAD={'B':'al-Bukhārī','M':'Muslim','D':'Abū Dāwūd','T':'at-Tirmidhī','N':'an-Nasāʾī','I':'Ibn Mājah','A':'al-Adab al-Mufrad'}
def kilde(r):
    if r=='own': return 'Øvesætning'
    m=re.fullmatch(r'Q(\d+):(\d+)(?:-(\d+))?',r)
    if m: return f"{Q['sure'][int(m[1])-1]} {m[1]}:{m[2]}"+('–'+m[3] if m[3] else '')
    m=re.fullmatch(r'([BMDTNIA])(\d+)',r)
    if m: return f'{HAD[m[1]]} {m[2]}'
    m=re.fullmatch(r'([a-z]+)(?::(\d+)/(\d+))?',r); x=Q['bog'][m[1]]
    return x[0]+((', '+(m[2]+'/' if len(x)>6 and x[6] else 's. ')+m[3]) if m[3] else '')
# ordkortene fra lektionerne h01, h02 … hører til lektionen og er ikke med i dagens ord. Samme regel står i dagensOrd i js/app.js
liste={o:[i for i,k in O['kort'].items() if k['o']==o and not re.match(r'h\d',k['s']) and egnet(k)] for o in ('ord','fiqh','snak','bro')}
kort={i:O['kort'][i] for l in liste.values() for i in l}
sat={i:([saet(t,m) for t,m in ord_af(k['a'])],[saet(t,m) for t,m in ord_af(k['x'])]) for i,k in kort.items()}
# tegnene i koden: dem, der bruges, de hyppigste først. Rækkefølgen ligger fast i glyffer.txt, så widgetten kan læse nye ord bagefter
FAST='/home/claude/dars-src/glyffer.txt'; brug=collections.Counter(g[0] for a,x in sat.values() for _,l in a+x for g in l)
kendt=open(FAST).read().split() if os.path.exists(FAST) else []
if not kendt or '--nye' in sys.argv: kendt=[g for g,_ in brug.most_common()]; open(FAST,'w').write('\n'.join(kendt))
nr={g:i for i,g in enumerate(kendt)}
def pak(bredde,l):
    ud=tal(bredde); x0=0
    for g,c,m,x,y in l: ud+=tal(nr[g]*4+c+2*m)+sgn(x-x0)+sgn(y); x0=x
    return ud
if __name__=='__main__':
    os.makedirs(UD,exist_ok=True); [os.remove(UD+f) for f in os.listdir(UD)]; st=[]
    for i,k in kort.items():
        a,x=sat[i]; nye=[g for g in {g[0] for _,l in a+x for g in l} if g not in nr]
        for g in nye: nr[g]=len(nr)
        top=min(round(y-boks(g)[1]) for _,l in a for g,_,_,_,y in l); bund=max(round(y-boks(g)[0]) for _,l in a for g,_,_,_,y in l)
        d={'i':i,'o':k['o'],'a':k['a'],'d':k['d'],'x':re.sub('[\\[\\]\u200c-\u200f]','',k['x']),'y':k['y'],'r':kilde(k['r']),'h':[top,bund],'w':[pak(*t) for t in a],'s':[pak(*t) for t in x]}
        if nye: d['g']={nr[g]:omrids(g) for g in nye}
        for g in nye: del nr[g]
        t=json.dumps(d,ensure_ascii=False,separators=(',',':')); st.append(len(t.encode())); open(UD+i+'.json','w',encoding='utf-8').write(t)
    json.dump(liste,open(UD+'liste.json','w'),separators=(',',':'))
    G=[omrids(g) for g in kendt]; open('/home/claude/dars-src/glyffer.js','w').write('const GLYF = '+json.dumps(' '.join(G))+'.split(" ");\n')
    print('ord',{o:len(l) for o,l in liste.items()},'filer',len(st),'største',max(st),'i alt KB',sum(st)//1024,'| tegn',len(G),'KB',os.path.getsize('/home/claude/dars-src/glyffer.js')/1024)
