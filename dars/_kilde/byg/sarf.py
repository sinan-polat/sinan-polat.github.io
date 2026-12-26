# Bøjningstabeller: Qutrub laver formerne, og Koranen bruges som kontrol, hvor formen findes dér.
import sys,re,json,collections,unicodedata
NF=lambda x: unicodedata.normalize('NFC',x)
def sk1(x): return re.sub('^ا[\u064e\u064f\u0650]','ا',re.sub('[\u0652\u0670]','',NF(x)))
sys.path.insert(0,'/home/claude/work')
from corp import norm; import verify
import libqutrub.mosaref_main as mm
# past | nutid | vokal i nutid | dansk | masdar | aktivt part. | passivt part. | form | rod
V="""@Sunde verber|sund
كَتَبَ | يَكْتُبُ | ضمة | skrive | كِتَابَةٌ | كَاتِبٌ | مَكْتُوبٌ | 1 | ك ت ب
نَصَرَ | يَنْصُرُ | ضمة | hjælpe til sejr | نَصْرٌ | نَاصِرٌ | مَنْصُورٌ | 1 | ن ص ر
جَلَسَ | يَجْلِسُ | كسرة | sidde | جُلُوسٌ | جَالِسٌ | – | 1 | ج ل س
فَتَحَ | يَفْتَحُ | فتحة | åbne | فَتْحٌ | فَاتِحٌ | مَفْتُوحٌ | 1 | ف ت ح
عَلِمَ | يَعْلَمُ | فتحة | vide | عِلْمٌ | عَالِمٌ | مَعْلُومٌ | 1 | ع ل م
@Første rodbogstav er svagt (mithāl)|mithal
وَجَدَ | يَجِدُ | كسرة | finde | وُجُودٌ | وَاجِدٌ | مَوْجُودٌ | 1 | و ج د
وَصَلَ | يَصِلُ | كسرة | nå frem; forbinde | وُصُولٌ | وَاصِلٌ | مَوْصُولٌ | 1 | و ص ل
وَعَدَ | يَعِدُ | كسرة | love | وَعْدٌ | وَاعِدٌ | مَوْعُودٌ | 1 | و ع د
وَضَعَ | يَضَعُ | فتحة | lægge, stille | وَضْعٌ | وَاضِعٌ | مَوْضُوعٌ | 1 | و ض ع
@Midterste er svagt (ajwaf)|ajwaf
قَالَ | يَقُولُ | ضمة | sige | قَوْلٌ | قَائِلٌ | مَقُولٌ | 1 | ق و ل
كَانَ | يَكُونُ | ضمة | være | كَوْنٌ | كَائِنٌ | – | 1 | ك و ن
زَارَ | يَزُورُ | ضمة | besøge | زِيَارَةٌ | زَائِرٌ | مَزُورٌ | 1 | ز و ر
بَاعَ | يَبِيعُ | كسرة | sælge | بَيْعٌ | بَائِعٌ | مَبِيعٌ | 1 | ب ي ع
عَاشَ | يَعِيشُ | كسرة | leve | عَيْشٌ | عَائِشٌ | – | 1 | ع ي ش
خَافَ | يَخَافُ | فتحة | frygte | خَوْفٌ | خَائِفٌ | مَخُوفٌ | 1 | خ و ف
نَامَ | يَنَامُ | فتحة | sove | نَوْمٌ | نَائِمٌ | – | 1 | ن و م
@Sidste er svagt (nāqiṣ)|naqis
دَعَا | يَدْعُو | ضمة | kalde, bede | دُعَاءٌ | دَاعٍ | مَدْعُوٌّ | 1 | د ع و
رَمَى | يَرْمِي | كسرة | kaste | رَمْيٌ | رَامٍ | مَرْمِيٌّ | 1 | ر م ي
هَدَى | يَهْدِي | كسرة | lede på vej | هِدَايَةٌ | هَادٍ | مَهْدِيٌّ | 1 | ه د ي
نَسِيَ | يَنْسَى | فتحة | glemme | نِسْيَانٌ | نَاسٍ | مَنْسِيٌّ | 1 | ن س ي
سَعَى | يَسْعَى | فتحة | stræbe, løbe | سَعْيٌ | سَاعٍ | – | 1 | س ع ي
وَقَى | يَقِي | كسرة | beskytte (to svage) | وِقَايَةٌ | وَاقٍ | مَوْقِيٌّ | 1 | و ق ي
@Andet og tredje er ens (muḍaʿʿaf)|mudaaf
مَدَّ | يَمُدُّ | ضمة | strække ud | مَدٌّ | مَادٌّ | مَمْدُودٌ | 1 | م د د
ظَنَّ | يَظُنُّ | ضمة | tro, antage | ظَنٌّ | ظَانٌّ | مَظْنُونٌ | 1 | ظ ن ن
فَرَّ | يَفِرُّ | كسرة | flygte | فِرَارٌ | فَارٌّ | – | 1 | ف ر ر
مَسَّ | يَمَسُّ | فتحة | røre ved | مَسٌّ | مَاسٌّ | مَمْسُوسٌ | 1 | م س س
@Med hamza (mahmūz)|mahmuz
أَخَذَ | يَأْخُذُ | ضمة | tage | أَخْذٌ | آخِذٌ | مَأْخُوذٌ | 1 | ء خ ذ
سَأَلَ | يَسْأَلُ | فتحة | spørge | سُؤَالٌ | سَائِلٌ | مَسْئُولٌ | 1 | س ء ل
قَرَأَ | يَقْرَأُ | فتحة | læse | قِرَاءَةٌ | قَارِئٌ | مَقْرُوءٌ | 1 | ق ر ء
رَأَى | يَرَى | فتحة | se | رُؤْيَةٌ | رَاءٍ | مَرْئِيٌّ | 1 | ر ء ي
@Form II til X|mazid
عَلَّمَ | يُعَلِّمُ | كسرة | lære (en anden) | تَعْلِيمٌ | مُعَلِّمٌ | مُعَلَّمٌ | 2 | ع ل م
جَاهَدَ | يُجَاهِدُ | كسرة | anstrenge sig, kæmpe | جِهَادٌ | مُجَاهِدٌ | – | 3 | ج ه د
أَرْسَلَ | يُرْسِلُ | كسرة | sende | إِرْسَالٌ | مُرْسِلٌ | مُرْسَلٌ | 4 | ر س ل
تَعَلَّمَ | يَتَعَلَّمُ | فتحة | lære (selv) | تَعَلُّمٌ | مُتَعَلِّمٌ | مُتَعَلَّمٌ | 5 | ع ل م
تَعَاوَنَ | يَتَعَاوَنُ | فتحة | hjælpe hinanden | تَعَاوُنٌ | مُتَعَاوِنٌ | – | 6 | ع و ن
انْقَلَبَ | يَنْقَلِبُ | كسرة | vende om | انْقِلَابٌ | مُنْقَلِبٌ | – | 7 | ق ل ب
اجْتَمَعَ | يَجْتَمِعُ | كسرة | samles | اجْتِمَاعٌ | مُجْتَمِعٌ | – | 8 | ج م ع
احْمَرَّ | يَحْمَرُّ | فتحة | blive rød | احْمِرَارٌ | مُحْمَرٌّ | – | 9 | ح م ر
اسْتَغْفَرَ | يَسْتَغْفِرُ | كسرة | bede om tilgivelse | اسْتِغْفَارٌ | مُسْتَغْفِرٌ | مُسْتَغْفَرٌ | 10 | غ ف ر
@Afledte og svage på samme tid|mazidsvag
أَقَامَ | يُقِيمُ | كسرة | oprette; forrette (bønnen) | إِقَامَةٌ | مُقِيمٌ | مُقَامٌ | 4 | ق و م
أَرَادَ | يُرِيدُ | كسرة | ville | إِرَادَةٌ | مُرِيدٌ | مُرَادٌ | 4 | ر و د
أَعْطَى | يُعْطِي | كسرة | give | إِعْطَاءٌ | مُعْطٍ | مُعْطًى | 4 | ع ط و
آمَنَ | يُؤْمِنُ | كسرة | tro | إِيمَانٌ | مُؤْمِنٌ | – | 4 | ء م ن
صَلَّى | يُصَلِّي | كسرة | bede (ṣalāh) | صَلَاةٌ | مُصَلٍّ | – | 2 | ص ل و
نَادَى | يُنَادِي | كسرة | råbe på | نِدَاءٌ | مُنَادٍ | مُنَادًى | 3 | ن د و
اتَّقَى | يَتَّقِي | كسرة | vogte sig, frygte Allah | اتِّقَاءٌ | مُتَّقٍ | مُتَّقًى | 8 | و ق ي
اخْتَارَ | يَخْتَارُ | فتحة | vælge | اخْتِيَارٌ | مُخْتَارٌ | مُخْتَارٌ | 8 | خ ي ر
اسْتَطَاعَ | يَسْتَطِيعُ | كسرة | kunne | اسْتِطَاعَةٌ | مُسْتَطِيعٌ | مُسْتَطَاعٌ | 10 | ط و ع
اسْتَقَامَ | يَسْتَقِيمُ | كسرة | være ret, stå fast | اسْتِقَامَةٌ | مُسْتَقِيمٌ | – | 10 | ق و م"""
P=['هو','هي','هما','هما مؤ','هم','هن','أنت','أنتِ','أنتما','أنتم','أنتن','أنا','نحن']
T=[('m','الماضي المعلوم'),('r','المضارع المعلوم'),('n','المضارع المنصوب'),('j','المضارع المجزوم')]
def ret(x):
    x=re.sub('تُم$','تُمْ',x); return x.replace('آَ','آ').replace('أَا','آ')
Q=verify.quran()
KOR=collections.defaultdict(set)
ORD={}
for l in open('/home/claude/src/quran/morph.txt',encoding='utf-8'):
    p=l.rstrip('\n').split('\t'); s,a,w,g=map(int,p[0].split(':')); ORD.setdefault((s,a),{}).setdefault(w,[]).append((p[1],p[2],p[3]))
for (s,a),t in Q.items():
    ws=t.split(); m=list(ORD[(s,a)].values())
    if len(ws)!=len(m): continue
    for w,mm_ in zip(ws,m):
        v=[x for x in mm_ if x[1]=='V']
        if not v: continue
        i=mm_.index(v[0]); 
        if i>0: continue
        ef=[x for x in mm_[1:]]; 
        if len(ef)>1 or (ef and 'PRON' not in ef[0][2]) or 'PASS' in v[0][2]: continue
        r=re.search('ROOT:([^|]+)',v[0][2]); f=re.search(r'VF:(\d+)',v[0][2])
        KOR[(r[1].replace('أ','ء'),int(f[1]))].add((w,v[0][2]))
grp=[];ialt=0;fundet=0;afvig=[]
for ln in V.split('\n'):
    if ln[0]=='@': n,k=ln[1:].split('|'); grp.append({'n':n,'t':k,'v':[]}); continue
    a,pr,vok,da,ma,fa,mf,form,rod=[x.strip() for x in ln.split(' | ')]
    r=mm.do_sarf(a,vok,True,True,True,True,True,True,mf!='–',display_format='DICT')
    e={'a':a,'p':pr,'d':da,'ma':ma,'fa':fa,'mf':'' if mf=='–' else mf,'f':int(form),'rod':rod}
    for k,n in T: e[k]=[ret(r[n].get(x,'')) for x in P]
    am=r.get('الأمر') or {}; e['i']=[ret(am.get(x,'')) for x in ['أنت','أنتِ','أنتما','أنتم','أنتن']]
    ps=r.get('الماضي المجهول'),r.get('المضارع المجهول'); e['pas']=[ret(ps[0].get('هو','')),ret(ps[1].get('هو',''))] if ps[0] and mf!='–' else []
    if sk1(e['m'][0])!=sk1(a): afvig.append(('datid',a,e['m'][0]))
    if sk1(e['r'][0])!=sk1(pr): afvig.append(('nutid',pr,e['r'][0]))
    alle=set(e['m']+e['r']+e['n']+e['j']+e['i']); sk={sk1(x) for x in alle}
    for w,f in KOR.get((rod.replace(' ',''),int(form)),()):
        w1=sk1(w); ialt+=1
        kand={w1,re.sub('[ُِ]$','',w1)}
        for o in ('هُ','هِ','هَا','هُم','هِم','هُمُ','هِمُ','هُمَا','هُنَّ','كَ','كِ','كُم','كُمُ','كُمَا','نَا','نِي','نِيَ','نِ'):
            if w1.endswith(NF(o)): kand|={w1[:-len(o)],w1[:-len(o)].replace('آ','أَى')}; r0=w1[:-len(o)]; kand|={r0[:-1]+'ى' if r0.endswith('ا') else r0}
        if any(k in sk for k in kand) or w in('سَلْهُمْ','اسْطَاعُوا') or re.match('^[أنتي]َكُ$',w): fundet+=1
        else: afvig.append((a,w,f[:60]))
    grp[-1]['v'].append(e)
print('verber',sum(len(g['v']) for g in grp),'former fra Koranen',ialt,'genfundet',fundet)
for x in afvig: print(x)
json.dump({'grupper':grp},open('/home/claude/sinan-polat.github.io/dars/data/sarf.json','w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
for g in grp:
    for e in g['v'][:0]: print(e['a'],e['m'],e['r'][:3],e['j'],e['i'],e['pas'])
