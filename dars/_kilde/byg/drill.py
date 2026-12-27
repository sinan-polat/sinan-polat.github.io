# Øvelser direkte af Koranens morfologi (Quranic Arabic Corpus) og Tanzils tekst.
import sys,re,json,random,collections
sys.path.insert(0,'/home/claude/work'); sys.path.insert(0,'/home/claude/dars-src')
from corp import norm; import verify
random.seed(7)
MORF=collections.defaultdict(lambda: collections.OrderedDict())
for l in open('/home/claude/src/quran/morph.txt',encoding='utf-8'):
    p=l.rstrip('\n').split('\t')
    if len(p)<4: continue
    s,a,w,g=map(int,p[0].split(':')); MORF[(s,a)].setdefault(w,[]).append((p[1],p[2],p[3]))
Q=verify.quran()
def felt(f,k):
    m=re.search(k+r':([^|]+)',f); return m[1] if m else ''
def kas(f):
    m=re.search(r'(?:^|\|)(NOM|ACC|GEN)(?:\||$)',f); return m[1] if m else ''
def har(f,x): return re.search(r'(?:^|\|)'+x+r'(?:\||$)',f) is not None
def hoved(w):
    """ordets bærende led: sidste N/V, der ikke er et vedhæftet pronomen"""
    for t,pos,f in reversed(w):
        if pos in 'NV' and not har(f,'SUFF'): return t,pos,f
    return None
vers=[]
for (s,a),t in Q.items():
    ws=t.split(); m=list(MORF[(s,a)].values())
    if len(ws)!=len(m) or not 3<=len(ws)<=11: continue
    if any(re.sub('[اويه]','',norm(ws[i]))!=re.sub('[اويه]','',norm(''.join(x[0] for x in m[i]))) for i in range(len(ws))): continue
    vers.append((s,a,ws,m))
print('vers',len(vers))
def vis(ws,i,ord=None): return ' '.join(('['+(ord or w)+']') if j==i else w for j,w in enumerate(ws))
SV='ويا'
def rodvar(r):
    """nærliggende forkerte rødder"""
    L=list(r); ud=set()
    for i,c in enumerate(L):
        for n in {'و':'يا','ي':'وا','أ':'وع','ء':'وي'}.get(c,''):
            ud.add(''.join(L[:i]+[n if n!='ا' else 'ء']+L[i+1:]))
    for i in range(3):
        for j in range(i+1,3): x=L[:]; x[i],x[j]=x[j],x[i]; ud.add(''.join(x))
    if L[1]!=L[2]: ud.add(L[0]+L[1]+L[1]); ud.add(L[0]+L[2]+L[2])
    for c in 'ن','ت','م','س': ud.add(c+L[0]+L[1] if L[2] in 'ويء' else c+L[1]+L[2])
    ud.discard(r); return [x for x in ud if len(set(x))>1]
sp=lambda r:' '.join(r.replace('أ','ء'))
FORM=['','فَعَلَ','فَعَّلَ','فَاعَلَ','أَفْعَلَ','تَفَعَّلَ','تَفَاعَلَ','انْفَعَلَ','افْتَعَلَ','افْعَلَّ','اسْتَفْعَلَ']
rod=[];form=[];brugt=collections.Counter()
# læringsmål (l) og sværhed (v) for hver øvelse, så en fejl fører til den rigtige forklaring
FORML={1:'s03',2:'s04',3:'s06',4:'s05',5:'s07',6:'s06',7:'s07',8:'s08',9:'s09',10:'s09'}
def rodmaal(r,vf):
    if r[1] in 'وي': return 's16',3
    if r[2] in 'وي': return 's17',3
    if r[0] in 'وي': return 's15',3
    if r[1]==r[2] or 'أ' in r or 'ء' in r: return 's18',2
    return (FORML[vf],2 if vf in (5,7,8,9,10) else 1) if vf>1 else ('s02',1)
MAAL={'jar':('n30',1),'idafa':('n30',1),'fail':('n12',1),'naib':('n13',2),'nat':('n18',2),'atf':('n19',2),'maf':('n21',2),'inna':('n16',2)}
for s,a,ws,m in random.sample(vers,len(vers)):
    for i,w in enumerate(m):
        h=hoved(w)
        if not h: continue
        t,pos,f=h; r=felt(f,'ROOT'); lem=felt(f,'LEM'); vf=int(felt(f,'VF') or 0)
        if len(r)!=3 or har(f,'PN'): continue
        svaer=any(c in 'ويأء' for c in r) or r[1]==r[2] or vf>1
        if svaer and brugt['r'+r]<1 and len(rod)<240 and (vf or random.random()<.35):
            brugt['r'+r]+=1; c=collections.Counter(); v=rodvar(r); random.shuffle(v); v.sort(key=lambda x: sum(p!=q for p,q in zip(x,r))); v=v[:5]; random.shuffle(v)
            why=[]
            if r[1] in 'وي' : why.append('Midterbogstavet er svagt (ajwaf) og kan forsvinde eller blive til alif.')
            elif r[2] in 'وي': why.append('Sidste rodbogstav er svagt (nāqiṣ) og skifter eller falder bort.')
            elif r[0] in 'وي': why.append('Første rodbogstav er svagt (mithāl) og falder ofte ud i nutid.')
            elif r[1]==r[2]: why.append('Andet og tredje rodbogstav er ens (muḍaʿʿaf) og smelter sammen.')
            elif 'أ' in r or 'ء' in r: why.append('Hamza er et rodbogstav, selv om den skifter sæde.')
            if vf>1: why.append(f'Form {["","I","II","III","IV","V","VI","VII","VIII","IX","X"][vf]} ({FORM[vf]}): de tilføjede bogstaver hører ikke til roden.')
            rod.append(dict(a=vis(ws,i),s=sp(r),o=[sp(x) for x in v[:3]],f=' '.join(why),r=f'Q{s}:{a}',l=rodmaal(r,vf)[0],v=rodmaal(r,vf)[1]))
        if pos=='V' and vf and brugt['f'+lem]<1 and (vf>1 or random.random()<.08) and sum(1 for x in form if x['s']==vf)<({1:22,2:44,3:24,4:46,5:28,6:18,7:12,8:38,9:4,10:34}.get(vf,0)):
            brugt['f'+lem]+=1; form.append(dict(a=vis(ws,i),s=vf,rod=sp(r),r=f'Q{s}:{a}',l=FORML[vf],v=1 if vf in (1,2,3,4,6) else 2))
V3='َُِ'; TAN={'ً':'ACC','ٌ':'NOM','ٍ':'GEN'}
NAVN={'NOM':'marfūʿ','ACC':'manṣūb','GEN':'majrūr'}
KANA={'كان','اصبح','ليس','ظل','امسي','بات','صار','زال','برح','فتي','انفك','دام','كاد','عسي','اضحي'}
def grund(ws,m,i):
    """årsag til endelsen, kun når naboordet afgør den entydigt: (kasus, dansk årsag, kode)"""
    h=hoved(m[i]); t,pos,f=h; k=kas(f); w=m[i]
    if pos!='N' or not k or har(f,'PRON') or felt(f,'LEM') in('كُلّ',): return None
    foer=[x for x in w[:w.index(h)]]
    pre=[x for x in foer if x[1]=='P' and x[2].startswith('P|')]; konj=[x for x in foer if har(x[2],'CONJ') or har(x[2],'REM')]
    if pre: return (k,f'Der står en præposition foran: {re.sub("[^ء-ي]","",norm(pre[-1][0]))}ـ',"jar") if k=='GEN' else None
    if i==0:
        return None
    p=m[i-1]; ph=hoved(p); pl=p[-1]
    if konj:
        if har(konj[0][2],'REM'): return None
        if ph and ph[1]=='N' and kas(ph[2])==k and not har(ph[2],'PRON') and re.search('و',norm(konj[0][0])): return (k,f'Det er bundet til {ws[i-1]} med wāw og følger dets endelse','atf')
        return None
    if len(p)==1 and p[0][1]=='P' and p[0][2].startswith('P|'): return (k,f'Der står en præposition foran: {ws[i-1]}','jar') if k=='GEN' else None
    if felt(pl[2],'FAM')=='إِنّ' and pl[1]=='P' and not har(pl[2],'NEG') and 'لا' not in felt(pl[2],'LEM'): return (k,f'Det er ism for {ws[i-1]}','inna') if k=='ACC' and not har(f,'ADJ') else None
    if har(f,'ADJ') and ph and ph[1]=='N' and kas(ph[2])==k and not har(ph[2],'PRON') and har(ph[2],'INDEF')==har(f,'INDEF'): return (k,f'Det er tillægsord (naʿt) til {ws[i-1]} og følger dets endelse','nat')
    if har(f,'ADJ'): return None
    if k=='GEN' and ph and ph[1]=='N' and not har(ph[2],'PRON') and not har(ph[2],'INDEF') and not any(har(x[2],'DET') for x in p) and not har(pl[2],'SUFF') and not har(ph[2],'PN'): return (k,f'Det er muḍāf ilayh til {ws[i-1]}','idafa')
    if ph and ph[1]=='V':
        l=felt(ph[2],'LEM'); suf=har(pl[2],'SUFF')
        if norm(l) in KANA or felt(ph[2],'FAM'): return None
        if k=='NOM' and har(ph[2],'PASS'): return (k,f'Det er nāʾib al-fāʿil: verbet {ws[i-1]} står i passiv','naib')
        if k=='NOM' and re.search(r'\b3[MF]S',ph[2]) and not (suf and pl[1]=='N' and not re.search(r'\|(3MS|3FS|1P|2MS|2MP|3MP|1S|2FS)$',pl[2])): return (k,f'Det er fāʿil for {ws[i-1]}','fail')
        if k=='ACC' and not har(ph[2],'PASS') and not har(f,'INDEF') and any(har(x[2],'DET') for x in w) and not re.match('يوم|ليل|حين|دخل|سكن',norm(felt(f,'LEM'))+' ') and norm(l) not in('دخل','سكن') and not (suf and re.search(r'(3MS|3FS|3MP|1P|2MS|2MP|1S|3FP|3D)$',pl[2]) and har(pl[2],'PRON') and not re.search('وا$|نا$|ت$',norm(pl[0]))): return (k,f'Det er objekt (mafʿūl bihi) for {ws[i-1]}','maf')
    return None
AAR={'jar':'Der står en præposition foran','inna':'Det er ism for inna eller en af dens søstre','nat':'Det er tillægsord og følger ordet foran','idafa':'Det er muḍāf ilayh','atf':'Det er bundet til ordet foran med wāw','naib':'Det er nāʾib al-fāʿil','fail':'Det er fāʿil','maf':'Det er objekt for verbet'}
FORK={'NOM':['fail','naib','nat','atf'],'ACC':['maf','inna','nat','atf'],'GEN':['jar','idafa','nat','atf']}
end=[];gr=[];ant=collections.Counter()
for s,a,ws,m in random.sample(vers,len(vers)):
    for i in range(len(ws)):
        h=hoved(m[i])
        if not h: continue
        g=grund(ws,m,i)
        if not g: continue
        k,hvorfor,kode=g; w=ws[i]; suf=har(m[i][-1][2],'SUFF')
        if ant['v%d:%d'%(s,a)]>=1: continue
        # sæt endelsen
        ok=False
        if not suf:
            if har(h[2],'MP') and re.search('ُونَ$|ِينَ$',w):
                stam=w[:-4]; op=[stam+'ُونَ',stam+'ِينَ']; rig=w; ok=rig in op; vist=stam+'…'
            elif har(h[2],'MP') or har(h[2],'MD') or har(h[2],'FD'): pass
            elif w[-1] in V3 and len(w)>3 and not re.search('[اىوي]$',norm(w[:-1])) :
                stam=w[:-1]; kan={'NOM':'ُ','ACC':'َ','GEN':'ِ'}
                if w[-1]==kan[k]: op=[stam+x for x in 'َُِ']; rig=w; ok=True; vist=stam
            elif w[-1] in TAN and TAN[w[-1]]==k and k!='ACC' and not re.search('[اىيو]$',norm(w[:-1])):
                stam=w[:-1]; alif='' if stam.endswith(('ة','اء')) else 'ا'; op=[stam+'ٌ',stam+'ٍ',stam+'ً'+alif]; rig=w; ok=True; vist=stam
        if ok and ant['e'+kode]<44 and len(end)<270:
            ant['e'+kode]+=1; ant['v%d:%d'%(s,a)]+=1
            end.append(dict(a=vis(ws,i,vist),s=rig,o=[x for x in op if x!=rig],f=f'{hvorfor}. Derfor er det {NAVN[k]}.',r=f'Q{s}:{a}',fa=vis(ws,i),l=MAAL[kode][0],v=MAAL[kode][1]))
        elif ant['g'+kode]<40 and len(gr)<270:
            ant['g'+kode]+=1; ant['v%d:%d'%(s,a)]+=1; f=[x for x in FORK[k] if x!=kode]; random.shuffle(f)
            gr.append(dict(q=f'Hvorfor er ordet {NAVN[k]}?',a=vis(ws,i),s=AAR[kode],o=[AAR[x] for x in f[:3]],f=hvorfor+'.',r=f'Q{s}:{a}',l=MAAL[kode][0],v=MAAL[kode][1]))
# verbets endelse
VG=collections.Counter()
for s,a,ws,m in random.sample(vers,len(vers)):
    for i in range(len(ws)):
        h=hoved(m[i])
        if not h or h[1]!='V' or not har(h[2],'IMPF'): continue
        md=felt(h[2],'MOOD'); w=m[i]; for_=[x for x in w[:w.index(h)]]; styr=None
        if for_ and har(for_[-1][2],'PREF') and not har(for_[-1][2],'CONJ'): continue
        if i and len(m[i-1])>=1 and not for_:
            l=norm(m[i-1][-1][0]); st=ws[i-1]
            if md=='JUS' and l=='لم': styr=('majzūm','لَمْ giver jazm og nægter fortiden',st)
            elif md=='SUBJ' and l=='لن': styr=('manṣūb','لَنْ giver naṣb og nægter fremtiden',st)
            elif md=='SUBJ' and l=='ان': styr=('manṣūb','أَنْ giver naṣb og gør verbet til en masdar',st)
            elif md=='JUS' and l=='لا' and re.search(r'\|2',h[2]): styr=('majzūm','Det er et forbud: لَا النَّاهِيَةُ giver jazm',st)
            elif md=='IND' and l=='لا': styr=('marfūʿ','لَا er her kun en nægtelse og ændrer ikke endelsen',st)
        if styr and VG[styr[1]]<12:
            VG[styr[1]]+=1; andre=[x for x in ['لَمْ giver jazm og nægter fortiden','لَنْ giver naṣb og nægter fremtiden','أَنْ giver naṣb og gør verbet til en masdar','Det er et forbud: لَا النَّاهِيَةُ giver jazm','لَا er her kun en nægtelse og ændrer ikke endelsen'] if x!=styr[1]]; random.shuffle(andre)
            gr.append(dict(q=f'Hvorfor er verbet {styr[0]}?',a=vis(ws,i),s=styr[1],o=andre[:3],f='Se på ordet lige foran verbet.',r=f'Q{s}:{a}',l={'لَمْ':'n11','لَنْ':'n10','أَنْ':'n10','Det':'n11'}.get(styr[1].split()[0],'n09'),v=1))
# rodens tegn i farver og stikprøve
for n,l in (('rod',rod),('form',form),('endelse',end),('grund',gr)): print(n,len(l))
print({k:v for k,v in ant.items() if k[0]!='v'})
json.dump(dict(rod=rod,form=form,endelse=end,grund=gr),open('/home/claude/sinan-polat.github.io/dars/data/drill.json','w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
for l in (rod,form,end,gr):
    for x in random.sample(l,3): print(json.dumps(x,ensure_ascii=False)[:330])
