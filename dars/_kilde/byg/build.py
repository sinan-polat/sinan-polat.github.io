# Bygger appens datafiler ud af indholdet og stopper, hvis ét citat ikke findes i sin kilde.
import sys,re,json,os,hashlib,collections
sys.path.insert(0,'/home/claude/work')
import verify; from verify import check,Err,INL,unbr,quran
from corp import norm
C='/home/claude/work/content/'; UD='/home/claude/sinan-polat.github.io/dars/data/'
os.makedirs(UD,exist_ok=True)
fejl=[]
SURE="al-Fātiḥah,al-Baqarah,Āl ʿImrān,an-Nisāʾ,al-Māʾidah,al-Anʿām,al-Aʿrāf,al-Anfāl,at-Tawbah,Yūnus,Hūd,Yūsuf,ar-Raʿd,Ibrāhīm,al-Ḥijr,an-Naḥl,al-Isrāʾ,al-Kahf,Maryam,Ṭā-Hā,al-Anbiyāʾ,al-Ḥajj,al-Muʾminūn,an-Nūr,al-Furqān,ash-Shuʿarāʾ,an-Naml,al-Qaṣaṣ,al-ʿAnkabūt,ar-Rūm,Luqmān,as-Sajdah,al-Aḥzāb,Sabaʾ,Fāṭir,Yā-Sīn,aṣ-Ṣāffāt,Ṣād,az-Zumar,Ghāfir,Fuṣṣilat,ash-Shūrā,az-Zukhruf,ad-Dukhān,al-Jāthiyah,al-Aḥqāf,Muḥammad,al-Fatḥ,al-Ḥujurāt,Qāf,adh-Dhāriyāt,aṭ-Ṭūr,an-Najm,al-Qamar,ar-Raḥmān,al-Wāqiʿah,al-Ḥadīd,al-Mujādilah,al-Ḥashr,al-Mumtaḥanah,aṣ-Ṣaff,al-Jumuʿah,al-Munāfiqūn,at-Taghābun,aṭ-Ṭalāq,at-Taḥrīm,al-Mulk,al-Qalam,al-Ḥāqqah,al-Maʿārij,Nūḥ,al-Jinn,al-Muzzammil,al-Muddaththir,al-Qiyāmah,al-Insān,al-Mursalāt,an-Nabaʾ,an-Nāziʿāt,ʿAbasa,at-Takwīr,al-Infiṭār,al-Muṭaffifīn,al-Inshiqāq,al-Burūj,aṭ-Ṭāriq,al-Aʿlā,al-Ghāshiyah,al-Fajr,al-Balad,ash-Shams,al-Layl,aḍ-Ḍuḥā,ash-Sharḥ,at-Tīn,al-ʿAlaq,al-Qadr,al-Bayyinah,az-Zalzalah,al-ʿĀdiyāt,al-Qāriʿah,at-Takāthur,al-ʿAṣr,al-Humazah,al-Fīl,Quraysh,al-Māʿūn,al-Kawthar,al-Kāfirūn,an-Naṣr,al-Masad,al-Ikhlāṣ,al-Falaq,an-Nās".split(',')
assert len(SURE)==114
# nøgle: (titel, arabisk titel, forfatter, død hijrī, udgave, shamela-id)
BOG={
'ajr':('al-Ājurrūmiyya','متن الآجرومية','Ibn Ājurrūm','723','Dār aṣ-Ṣumayʿī, 1419/1998',11371),
'qud':('Mukhtaṣar al-Qudūrī','مختصر القدوري','al-Qudūrī','428','red. Kāmil Muḥammad ʿUwayḍa, Dār al-Kutub al-ʿIlmiyya, 1418/1997',None),
'lub':('al-Lubāb fī Sharḥ al-Kitāb','اللباب في شرح الكتاب','al-Maydānī','1298','red. Muḥammad Muḥyī ad-Dīn ʿAbd al-Ḥamīd, al-Maktaba al-ʿIlmiyya',21496),
'nur':('Nūr al-Īḍāḥ','نور الإيضاح','ash-Shurunbulālī','1069','red. Muḥammad Anīs Mahrāt, al-Maktaba al-ʿAṣriyya, 2005',12117),
'mar':('Marāqī al-Falāḥ','مراقي الفلاح','ash-Shurunbulālī','1069','al-Maktaba al-ʿAṣriyya, 1425/2005',412),
'jaw':('al-Jawhara an-Nayyira','الجوهرة النيرة','al-Ḥaddādī','800','al-Maṭbaʿa al-Khayriyya, 1322',21596),
'tar':('at-Taʿrīfāt','التعريفات','ash-Sharīf al-Jurjānī','816','Dār al-Kutub al-ʿIlmiyya, 1403/1983',7312),
'anis':('Anīs al-Fuqahāʾ','أنيس الفقهاء','Qāsim al-Qūnawī','978','red. Yaḥyā Ḥasan Murād, Dār al-Kutub al-ʿIlmiyya, 2004',10930),
'hid':('al-Hidāya','الهداية في شرح بداية المبتدي','al-Marghīnānī','593','red. Ṭalāl Yūsuf, Dār Iḥyāʾ at-Turāth al-ʿArabī',11820),
'say':('Ṣayd al-Khāṭir','صيد الخاطر','Ibn al-Jawzī','597','Dār al-Qalam, Damaskus',12028),
'kal':('Kalīla wa-Dimna','كليلة ودمنة','Ibn al-Muqaffaʿ','142','al-Maṭbaʿa al-Amīriyya, Būlāq, 1355/1936',26537),
'misb':('al-Miṣbāḥ al-Munīr','المصباح المنير','al-Fayyūmī','770','al-Maktaba al-ʿIlmiyya',12145),
'mukh':('Mukhtār aṣ-Ṣiḥāḥ','مختار الصحاح','Muḥammad ibn Abī Bakr ar-Rāzī','666','red. Yūsuf ash-Shaykh Muḥammad, al-Maktaba al-ʿAṣriyya, 5. udg., 1420/1999',23193),
'lis':('Lisān al-ʿArab','لسان العرب','Ibn Manẓūr','711','Dār Ṣādir, 3. udg., 1414',1687),
'asas':('Asās al-Balāgha','أساس البلاغة','az-Zamakhsharī','538','Dār al-Kutub al-ʿIlmiyya, 1419/1998',21568),
'bukh':('al-Bukhalāʾ','البخلاء','al-Jāḥiẓ','255','Dār wa-Maktabat al-Hilāl, 1419',10501),
'adab':('al-Adab al-Mufrad','الأدب المفرد','al-Bukhārī','256','red. Muḥammad Fuʾād ʿAbd al-Bāqī, Dār al-Bashāʾir al-Islāmiyya, 3. udg., 1409/1989',12991),
'talk':('Talkhīṣ al-Miftāḥ','تلخيص المفتاح','al-Qazwīnī','739','Maktabat al-Madīna, Karachi, 2. udg., 1437/2016',None),
'idah':('al-Īḍāḥ','الإيضاح في علوم البلاغة','al-Qazwīnī','739','red. Bahīj Ghazzāwī, Dār Iḥyāʾ al-ʿUlūm, Beirut, 4. udg., 1419/1998',None),
'asr':('Asrār al-Balāgha','أسرار البلاغة','ʿAbd al-Qāhir al-Jurjānī','471','Maṭbaʿat al-Madanī, Kairo, og Dār al-Madanī, Jidda',8187),
'dal':('Dalāʾil al-Iʿjāz','دلائل الإعجاز','ʿAbd al-Qāhir al-Jurjānī','471','red. Yāsīn al-Ayyūbī, al-Maktaba al-ʿAṣriyya, 1. udg.',22664),
'mift':('al-Miftāḥ fī aṣ-Ṣarf','المفتاح في الصرف','ʿAbd al-Qāhir al-Jurjānī','471','red. ʿAlī Tawfīq al-Ḥamad, Muʾassasat ar-Risāla, Beirut, 1407/1987',11562),
'shaf':('ash-Shāfiya','الشافية','Ibn al-Ḥājib','646','red. Ḥasan Aḥmad al-ʿUthmān, al-Maktaba al-Makkiyya, 1415/1995',22391),
'qatr':('Sharḥ Qaṭr an-Nadā','شرح قطر الندى','Ibn Hishām','761','red. Muḥammad Muḥyī ad-Dīn ʿAbd al-Ḥamīd, Kairo, 11. udg., 1383',6970),
'aqil':('Sharḥ Ibn ʿAqīl','شرح ابن عقيل','Ibn ʿAqīl','769','red. Muḥammad Muḥyī ad-Dīn ʿAbd al-Ḥamīd, Dār at-Turāth, Kairo, 20. udg., 1400/1980',9904),
'alf':('al-Alfiyya','ألفية ابن مالك','Ibn Mālik','672','Dār at-Taʿāwun',8522),
'mugh':('Mughnī al-Labīb','مغني اللبيب','Ibn Hishām','761','red. Māzin al-Mubārak og Muḥammad ʿAlī Ḥamd Allāh, Dār al-Fikr, Damaskus, 6. udg., 1985',6972),
'burh':('al-Burhān fī ʿUlūm al-Qurʾān','البرهان في علوم القرآن','az-Zarkashī','794','red. Muḥammad Abū al-Faḍl Ibrāhīm, Dār Iḥyāʾ al-Kutub al-ʿArabiyya, 1376/1957',11436),
'itq':('al-Itqān','الإتقان في علوم القرآن','as-Suyūṭī','911','red. Muḥammad Abū al-Faḍl Ibrāhīm, al-Hayʾa al-Miṣriyya al-ʿĀmma li-l-Kitāb, 1394/1974',11728),
'riy':('Riyāḍ aṣ-Ṣāliḥīn','رياض الصالحين','an-Nawawī','676','red. Shuʿayb al-Arnaʾūṭ, Muʾassasat ar-Risāla, Beirut, 3. udg., 1419/1998',12014),
'adh':('al-Adhkār','الأذكار','an-Nawawī','676','al-Jaffān wa-l-Jābī og Dār Ibn Ḥazm, 1425/2004',10639),
'uyun':('ʿUyūn al-Akhbār','عيون الأخبار','Ibn Qutayba','276','Dār al-Kutub al-ʿIlmiyya, Beirut, 1418',23790),
'nahw':('an-Naḥw al-Wāḍiḥ','النحو الواضح','Muṣṭafā Amīn og ʿAlī al-Jārim','1368','ad-Dār al-Miṣriyya as-Suʿūdiyya',10018),
'bad':('Badāʾiʿ aṣ-Ṣanāʾiʿ','بدائع الصنائع','al-Kāsānī','587','Dār al-Kutub al-ʿIlmiyya, 2. udg., 1406/1986',8183),
'kash':('al-Kashshāf','الكشاف','az-Zamakhsharī','538','Dār al-Kitāb al-ʿArabī, 3. udg., 1407',23627),
'maqs':('al-Maqṣad al-Asnā','المقصد الأسنى','al-Ghazālī','505','red. Bassām al-Jābī, al-Jaffān wa-l-Jābī, 1407/1987',6465),
'sir':('as-Sīra an-Nabawiyya','السيرة النبوية','Ibn Hishām','213','red. as-Saqqā, al-Abyārī og Shalabī, Muṣṭafā al-Bābī al-Ḥalabī, 2. udg., 1375/1955',23833),
'adhk':('al-Adhkiyāʾ','الأذكياء','Ibn al-Jawzī','597','Maktabat al-Ghazālī',6938),
'bay':('al-Bayān wa-t-Tabyīn','البيان والتبيين','al-Jāḥiẓ','255','Dār wa-Maktabat al-Hilāl, 1423',10614),
'shas':('Uṣūl ash-Shāshī','أصول الشاشي','Abū ʿAlī ash-Shāshī','344','Dār al-Kitāb al-ʿArabī, Beirut, 1402/1982',6302),
'jal':('Tafsīr al-Jalālayn','تفسير الجلالين','al-Maḥallī og as-Suyūṭī','864/911','Dār al-Ḥadīth, Kairo',12876),
}
HAD={'B':('Ṣaḥīḥ al-Bukhārī','صحيح البخاري','al-Bukhārī','256','https://sunnah.com/bukhari:'),'M':('Ṣaḥīḥ Muslim','صحيح مسلم','Muslim','261','https://sunnah.com/muslim:'),
'D':('Sunan Abī Dāwūd','سنن أبي داود','Abū Dāwūd','275','https://sunnah.com/abudawud:'),'T':('Jāmiʿ at-Tirmidhī','جامع الترمذي','at-Tirmidhī','279','https://sunnah.com/tirmidhi:'),
'N':('Sunan an-Nasāʾī','سنن النسائي','an-Nasāʾī','303','https://sunnah.com/nasai:'),'I':('Sunan Ibn Mājah','سنن ابن ماجه','Ibn Mājah','273','https://sunnah.com/ibnmajah:'),
'A':('al-Adab al-Mufrad','الأدب المفرد','al-Bukhārī','256','https://sunnah.com/adab:')}
brugt=set(); hadbrugt=set(); ANT=collections.Counter(); SETE=set()
def chk(cid,ar,ref):
    """-> opløst ref; samler fejl"""
    if not ref or ref in('-','own'): return ref if ref=='own' else ''
    try: r=check(cid,ar,ref)[1]
    except Err as e: fejl.append(str(e)); return ref
    n=(r,re.sub('[^\u0621-\u064a]','',ar))
    if n not in SETE: SETE.add(n); ANT['Q' if r[0]=='Q' else 'H' if re.match('[A-Z]',r) else 'B']+=1
    if re.match(r'^[BMDTNIA]\d',r): hadbrugt.add(r[0])
    m=re.match(r'^([a-z]+)(:|$)',r)
    if m:
        brugt.add(m[1])
        if m[1] not in BOG: fejl.append(f'{cid}: mangler oplysninger om {m[1]}')
    return r
def inl(cid,t):
    """{{ref|arabisk}} kontrolleres og bliver til ⟦arabisk¦ref⟧"""
    if not t: return ''
    def f(m): return '⟦'+m[2]+'¦'+chk(cid+'/note',m[2],m[1])+'⟧'
    return INL.sub(f,t)
# --- Koranens morfologi: rod, form og hyppighed ud fra det markerede ord
MORF=collections.defaultdict(list); LEMN=collections.Counter()
for l in open('/home/claude/src/quran/morph.txt',encoding='utf-8'):
    p=l.rstrip('\n').split('\t')
    if len(p)<4: continue
    s,a,w,g=map(int,p[0].split(':')); MORF[(s,a)].append((w,g,p[1],p[2],p[3]))
    m=re.search(r'LEM:([^|]+)',p[3]); r=re.search(r'ROOT:([^|]+)',p[3])
    if m and r: LEMN[(m[1],r[1],p[2])]+=1
def ordliste(s,a):
    ws=collections.OrderedDict()
    for w,g,t,pos,f in MORF[(s,a)]: ws.setdefault(w,[]).append((t,pos,f))
    return ws
def slaa_op(ex,ref):
    """find målordet i verset -> (rod, antal, form)"""
    m=re.match(r'^Q(\d+):(\d+)(?:-(\d+))?$',ref or '')
    t=re.search(r'\[([^\]]+)\]',ex)
    if not m or not t: return None
    maal=norm(t[1]).split()
    for v in range(int(m[2]),int(m[3] or m[2])+1):
        ws=list(ordliste(int(m[1]),v).values()); ns=[norm(''.join(x[0] for x in w)) for w in ws]
        for i in range(len(ws)):
            for mo in maal:
                a=re.sub('ا','',mo); b=re.sub('ا','',ns[i])
                if a==b or mo==ns[i]:
                    for tt,pos,f in ws[i]:
                        r=re.search(r'ROOT:([^|]+)',f); lm=re.search(r'LEM:([^|]+)',f); vf=re.search(r'VF:(\d+)',f)
                        if r: return ' '.join(r[1]),LEMN[(lm[1],r[1],pos)],int(vf[1]) if vf else 0,pos
    return None
FORB=set('بتثجحخسشصضطظعغفقكلمنهيئـ')
def zwj(ex):
    """sæt ZWJ på begge sider, når en markering deler et ord midt i en forbindelse"""
    def deler(s,i):
        a=re.sub('[\u064b-\u0652\u0670]','',s[:i].replace('[','').replace(']','')); b=re.sub('[\u064b-\u0652\u0670]','',s[i+1:].replace('[','').replace(']',''))
        return a and b and a[-1] in FORB and re.match('[\u0621-\u064a]',b) and b[0]!='ء'
    ud='';
    for i,c in enumerate(ex):
        if c in '[]' and deler(ex,i): ud+='\u200d'+c+'\u200d'
        else: ud+=c
    return ud
kort={}
def nyt_kort(f,saet,omr):
    cid,ar,da,ex,exda,ref=f[:6]; note=f[6] if len(f)>6 else ''; rod=f[7] if len(f)>7 else ''
    if cid in kort: fejl.append('dublet '+cid)
    r=chk(cid,ex,ref); k={'a':ar,'d':da,'x':zwj(ex),'y':exda,'r':r,'n':inl(cid,note),'s':saet,'o':omr}
    if '[' not in ex: fejl.append(cid+': uden markering')
    u=slaa_op(ex,r)
    if u and omr=='ord':
        k['rod']=u[0]; k['q']=u[1]
    elif rod: k['rod']=rod
    kort[cid]=k; return cid
def laes_kort(fil,omr):
    saet=[]
    for ln in open(C+fil,encoding='utf-8'):
        ln=ln.rstrip('\n')
        if not ln.strip() or ln.startswith('#'): continue
        if ln.startswith('@set '): saet.append({'id':f'{omr}{len(saet)+1}','n':ln[5:].strip(),'o':omr,'k':[]}); continue
        f=[x.strip() for x in ln.split(' | ')]
        if len(f)<6: fejl.append('for få felter: '+ln[:70]); continue
        saet[-1]['k'].append(nyt_kort(f,saet[-1]['id'],omr))
    return saet
def oid(l,q,a): return l+'.'+hashlib.sha1((q+'|'+a).encode()).hexdigest()[:4]
KAS={'NOM':'مرفوع','ACC':'منصوب','GEN':'مجرور'}
def irab_kontrol(cid,ref,linjer):
    m=re.match(r'^Q(\d+):(\d+)',ref or '')
    if not m: return
    ws=list(ordliste(int(m[1]),int(m[2])).values())
    for w,i in linjer:
        nw=re.sub('ا','',norm(w))
        for x in ws:
            if re.sub('ا','',norm(''.join(t[0] for t in x)))==nw:
                n=norm(i)
                for tt,pos,f in x:
                    c=re.search(r'\|(NOM|ACC|GEN)\b',f); md=re.search(r'MOOD:(\w+)',f)
                    if c and pos=='N' and 'ضمير' not in n:
                        want=KAS[c[1]]; har=[k for k in ('مرفوع','منصوب','مجرور') if k in n]
                        if har and want not in har and not ('محل' in n): fejl.append(f'{cid}: iʿrāb af {w} siger {har}, korpus {want}')
                    if md:
                        want={'IND':'مرفوع','SUBJ':'منصوب','JUS':'مجزوم'}[md[1]]
                        if want not in n: fejl.append(f'{cid}: iʿrāb af {w} mangler {want}')
                break
KL=lambda q: q.replace('ordet i klammen','det markerede ord').replace('sætningen i klammen','den markerede sætning')
def opgave(L,sted,ln):
    sv=int(ln[1]) if ln[1] in '23' else 0; f=[x.strip() for x in ln[2+(1 if sv else 0):].split(' | ')]; k=f[0]; foer=len(L['o'])
    try:
        if k=='mc':
            _,q,a,o,fo,r=f; op=[x.strip() for x in o.split(' ; ')]; hv={}
            for i,x in enumerate(op):
                if ' :: ' in x: x,g=x.split(' :: ',1); op[i]=x.strip(); hv[x.strip().lstrip('*')]=inl(sted,g.strip())
            rig=[x[1:] for x in op if x.startswith('*')]
            if len(rig)!=1: fejl.append(sted+': ikke præcis ét rigtigt svar')
            op=[x.lstrip('*') for x in op]
            if len(set(op))!=len(op): fejl.append(sted+': ens svar')
            aa='' if a=='-' else a; kk=aa
            if '…' in aa and '[' not in aa and re.search('[\u0621-\u064a]',rig[0]): kk=re.sub(r'ـ?…',rig[0],aa,count=1) if r.startswith('Q') else aa
            rr=chk(sted,kk,r) if aa and r not in('-','ajr') else ('' if r=='-' else r)
            if rr=='ajr': rr='ajr'; brugt.add('ajr')
            L['o'].append({'id':oid(L['id'],q,a+rig[0]),'k':'mc','q':KL(inl(sted,q)),'a':zwj(aa),'o':[rig[0]]+[x for x in op if x!=rig[0]],'f':inl(sted,fo),'r':rr,**({'w':hv} if hv else {})})
        elif k=='tap':
            _,q,a,fo,r,d=f
            if '[' not in a: fejl.append(sted+': tap uden mål')
            if re.search(r'\[[^\]]*\s[^\]]*\]',a): fejl.append(sted+': flere ord i én klamme')
            L['o'].append({'id':oid(L['id'],q,a),'k':'tap','q':q,'a':a,'f':inl(sted,fo),'r':chk(sted,a,r),'d':d})
        elif k=='ord':
            _,d,a,fo,r=f; L['o'].append({'id':oid(L['id'],d,a),'k':'ord','q':d,'a':a,'f':inl(sted,fo),'r':chk(sted,a,r)})
        else: fejl.append(sted+': ukendt opgave '+k)
        if sv and len(L['o'])>foer: L['o'][-1]['s']=sv
    except ValueError: fejl.append(sted+f': forkert antal felter ({len(f)}) i '+k+': '+ln[:70])
def laes_lektioner(filer,spor):
    ud=[]; L=None
    for fil in filer:
        if not os.path.exists(C+fil): continue
        for nr,ln in enumerate(open(C+fil,encoding='utf-8'),1):
            ln=ln.rstrip('\n'); sted=f'{fil}:{nr}'
            if not ln.strip() or ln.startswith('//'): continue
            if ln.startswith('@lesson '):
                i,t,ar=[x.strip() for x in ln[8:].split(' | ')]; L={'id':i,'spor':spor,'t':t,'ar':ar,'maal':'','b':[],'o':[],'k':[]}; ud.append(L); continue
            if ln.startswith('@maal '): L['maal']=ln[6:]; continue
            if ln.startswith('@matn '):
                a,d,r=[x.strip() for x in ln[6:].split(' | ')]; L['b'].append({'k':'matn','a':a,'d':d,'r':chk(sted,a,r)}); continue
            if ln.startswith('@p '): L['b'].append({'k':'p','t':inl(sted,ln[3:])}); continue
            if ln.startswith('@h '): L['b'].append({'k':'h','t':ln[3:]}); continue
            if ln.startswith('@tab '):
                rk=[[c.strip() for c in r.split(' ; ')] for r in ln[5:].split(' / ')]
                if len({len(r) for r in rk})>1: fejl.append(sted+': ulige rækker i tabel')
                L['b'].append({'k':'tab','h':rk[0],'r':[[zwj(c) for c in r] for r in rk[1:]]}); continue
            if ln.startswith('@ex '):
                f=[x.strip() for x in ln[4:].split(' | ')]
                if len(f)<3: fejl.append(sted+': @ex'); continue
                L['b'].append({'k':'ex','a':zwj(f[0]),'d':f[1],'r':chk(sted,f[0],f[2]),'n':inl(sted,f[3] if len(f)>3 else '')}); continue
            if ln.startswith('@irab '):
                a,r,d=[x.strip() for x in ln[6:].split(' | ')]; L['b'].append({'k':'irab','a':a,'d':d,'r':chk(sted,a,r),'l':[]}); continue
            if ln.startswith('- '):
                w,i=[x.strip() for x in ln[2:].split(' | ')]; L['b'][-1]['l'].append([w,i]); irab_kontrol(sted,L['b'][-1]['r'],[(w,i)]); continue
            if ln.startswith('#kort '):
                f=[x.strip() for x in ln[6:].split(' | ')]
                if len(f)<6: fejl.append(sted+': kort'); continue
                L['k'].append(nyt_kort(f,L['id'],spor)); continue
            if re.match(r'\?[23]? ',ln): opgave(L,sted,ln); continue
            fejl.append(sted+': uforståelig linje '+ln[:60])
    ids=[o['id'] for l in ud for o in l['o']]
    for x,n in collections.Counter(ids).items():
        if n>1: fejl.append('dobbelt opgave-id '+x)
    return ud

# --- læsestykker: @tekst id | titel | kilde ; @intro ; @s arabisk | dansk | ref  (eller: @s Q31:13 | dansk) ; * ord | betydning | note ; ? opgaver som i lektionerne
import unicodedata
RYD=lambda w: unicodedata.normalize('NFC',re.sub('[،.؛:!؟?«»()"]','',w))
def laes_tekster(fil):
    ud=[]; T=None; opg=[]
    for nr,ln in enumerate(open(C+fil,encoding='utf-8'),1):
        ln=ln.rstrip('\n'); sted=f'{fil}:{nr}'
        if not ln.strip() or ln.startswith('//'): continue
        if ln.startswith('@tekst '):
            i,t,u=[x.strip() for x in ln[7:].split(' | ')]; T={'id':i,'spor':'laes','t':t,'u':u,'i':'','s':[],'o':[]}; ud.append(T); continue
        if ln.startswith('@intro '): T['i']=inl(sted,ln[7:]); continue
        if ln.startswith('@s '):
            f=[x.strip() for x in ln[3:].split(' | ')]
            m=re.fullmatch(r'Q(\d+):(\d+)',f[0])
            if m: a=re.sub('[\u06d6-\u06ed\u0670]','',quran()[(int(m[1]),int(m[2]))]); a=re.sub(' +',' ',a).strip(); f=[a,f[1],f[0]]
            if len(f)!=3: fejl.append(sted+': @s skal have tre felter'); continue
            T['s'].append({'a':f[0],'d':f[1],'r':chk(sted,f[0],f[2]),'g':{}}); continue
        if ln.startswith('* '):
            f=[x.strip() for x in ln[2:].split(' | ')]; S=T['s'][-1]; w=[RYD(x) for x in S['a'].split(' ')]
            k=[j for j,x in enumerate(w) if x==RYD(f[0]) and str(j) not in S['g']]
            if not k: fejl.append(f'{sted}: ordet {f[0]} står ikke i sætningen'); continue
            S['g'][str(k[0])]=[inl(sted,f[1]),inl(sted,f[2]) if len(f)>2 else '']; continue
        if re.match(r'\?[23]? ',ln): opg.append((T,sted,ln)); continue
        fejl.append(sted+': uforståelig linje '+ln[:60])
    for T,sted,ln in opg: opgave(T,sted,ln)
    return ud
saet=laes_kort('ord.txt','ord')+laes_kort('bro.txt','bro')+laes_kort('fiqh.txt','fiqh')+laes_kort('snak.txt','snak')
lek=laes_lektioner(['nahw1.txt','nahw2.txt','nahw3.txt','nahw4.txt'],'nahw')+laes_lektioner(['sarf1.txt','sarf2.txt'],'sarf')+laes_lektioner(['bal1.txt','bal2.txt'],'balagha')+laes_lektioner(['hur.txt'],'fiqh')
laes=laes_tekster('laes.txt')
# --- uddybninger: @dyb id ; @a forklaret anderledes ; @t et skridt på vejen ; @v arabisk | dansk | kilde | gennemgang ; @f den typiske fejl ; ?2 og ?3 sværere opgaver
def laes_dyb():
    ud={}; vis={x['id']:x for x in [*lek,*laes]}; D=L=None
    for fil in sorted(x for x in os.listdir(C) if x.startswith('dyb')):
        for nr,ln in enumerate(open(C+fil,encoding='utf-8'),1):
            ln=ln.rstrip('\n'); sted=f'{fil}:{nr}'
            if not ln.strip() or ln.startswith('//'): continue
            if ln.startswith('@dyb '):
                i=ln[5:].strip(); L=vis.get(i)
                if not L and i not in kort: fejl.append(sted+': ukendt id '+i)
                if i in ud: fejl.append(sted+': dublet '+i)
                D=ud[i]={'a':[],'t':[],'f':''}; continue
            if ln.startswith('@a '): D['a'].append(inl(sted,ln[3:])); continue
            if ln.startswith('@t '): D['t'].append(inl(sted,ln[3:])); continue
            if ln.startswith('@f '): D['f']=inl(sted,ln[3:]); continue
            if ln.startswith('@v '):
                f=[x.strip() for x in ln[3:].split(' | ')]
                if len(f)!=4: fejl.append(sted+': @v'); continue
                D['v']={'a':zwj(f[0]),'d':f[1],'r':chk(sted,f[0],f[2]),'n':inl(sted,f[3])}; continue
            if re.match(r'\?[23]? ',ln): opgave(L,sted,ln); continue
            fejl.append(sted+': uforståelig linje '+ln[:60])
    for l in [*lek,*laes]:
        t=collections.Counter(o['id'] for o in l['o'])
        for i,n in t.items():
            if n>1: fejl.append('dobbelt opgave-id '+i)
    return ud
def laes_vej():
    niv=[]; mod={}; alle={x['id'] for x in lek}; saetid={x['id'] for x in saet}; tid={x['id'] for x in laes}; brugte=collections.Counter()
    for nr,ln in enumerate(open(C+'vej.txt',encoding='utf-8'),1):
        ln=ln.strip()
        if not ln or ln.startswith('//'): continue
        if ln.startswith('@niveau '):
            i,n,u=[x.strip() for x in ln[8:].split(' | ')]; niv.append({'id':i,'n':n,'u':u,'m':[]}); continue
        i,o,n,ind,foer,u=[x.strip() for x in ln.split(' | ')]; m={'id':i,'niv':niv[-1]['id'],'spor':o,'n':n,'u':u,'foer':None if foer=='-' else foer,'lek':[],'saet':[],'laes':[]}
        for x in ind.split():
            brugte[x]+=1
            if x in alle: m['lek'].append(x)
            elif x in saetid: m['saet'].append(x)
            elif x in tid: m['laes'].append(x)
            else: fejl.append(f'vej.txt:{nr}: ukendt {x}')
        if m['foer'] and m['foer'] not in mod: fejl.append(f'vej.txt:{nr}: ukendt forgænger {foer}')
        mod[i]=m; niv[-1]['m'].append(i)
    for x in alle|saetid|tid:
        if brugte[x]!=1: fejl.append(f'vej.txt: {x} står {brugte[x]} gange')
    return {'niveau':niv,'modul':mod}
def laes_glos():
    """kortenes eksempler ord for ord: id | glose ; glose … med præcis én glose til hvert ord"""
    g={}
    for fil in sorted(x for x in os.listdir(C) if x.startswith('glos')):
        for nr,ln in enumerate(open(C+fil,encoding='utf-8'),1):
            ln=ln.rstrip('\n'); sted=f'{fil}:{nr}'
            if not ln.strip() or ln.startswith('//'): continue
            i,x=ln.split(' | ',1); x=[y.strip() for y in x.split(' ; ')]
            if i not in kort: fejl.append(sted+': ukendt kort '+i); continue
            n=sum(1 for w in kort[i]['x'].split(' ') if re.search('[\u0621-\u064a]',w))
            if n!=len(x) or '' in x: fejl.append(f'{sted}: {i} har {n} ord og {len(x)} gloser')
            if i in g: fejl.append(sted+': dublet '+i)
            g[i]=x
    for i in kort:
        if i not in g: fejl.append('glos: mangler '+i)
    return g
dyb=laes_dyb(); vej=laes_vej(); glos=laes_glos()
# --- hver opgave fører tilbage til reglen i bogen: g = nummeret på lektionens matn-stykke, eller [henvisning, citat]
REGEL={i:n for n,l in {
 0:'n03.7534 n03.b797 n05.ac17 n05.717e n08.2d0b n08.6d34 n08.07ca n09.1d6d n13.14f0 n13.e6f4 n20.8ba4 n24.ab15 n24.6a24 n24.80b1 n24.2660 n25.41e7 n28.86e1 n31.af4e n31.9673 n31.2cb4 n31.2dfa n33.49df n35.cd18 n35.1154 n35.b575 n36.fabc h03.d0dd s03.7dae s06.2db0 s09.2527 s10.893f s10.f4f3 s13.a6c9 s13.2bed s18.15d4',
 1:'n02.24a7 n02.e160 n03.3203 n04.dab5 n04.776b n04.db58 n04.073c n05.0a2e n05.751e n06.97e6 n06.0ee6 n06.e557 n06.f5fb n07.ef64 n07.d221 n07.77bc n08.e71f n09.ec7c n09.3480 n09.a84d n11.f46f n11.579d n11.53b8 n11.905e n11.b249 n12.067a n12.95b1 n12.c650 n12.93ad n12.1c64 n12.8a92 n12.7a38 n12.c8e7 n13.b1ed n14.6ec7 n14.fdc7 n19.e74d n19.26bc n20.acd4 n20.d7c7 n20.22eb n21.c40f n21.435c n21.de95 n21.4331 n21.eac9 n22.5773 n26.db6b n27.92e0 n29.096b n30.932b n30.c15c n30.d698 n30.3e3f n30.d037 n31.78ee n31.fc61 n32.c72e n32.9c86 n33.1f20 n34.649e n34.3e0d n35.0de8 n35.1c74 n35.a34a n36.65f7 n36.1edf h02.e9a1 h04.3a0b h05.e302 h05.d00f h05.4229 s03.540a s07.bf38 s07.8a08 s07.208e s07.73d7 s11.f106 s12.d7ea s12.b787 s12.fc37 s12.2dec s15.e858 s17.e305 s17.7c99 s18.07f0 s18.95b5 b03.18f8 b03.5341 b03.be47 b05.3a34 b05.7554 b05.4c1c b05.48a8 b05.921f b08.697a b08.b630 b08.a5e0 b08.2add b11.dc87 b11.cf4d b11.3623 b13.0a8b b13.dece b13.6a70 b13.f7f4 b13.1fbb b13.5ae5 b13.e428 b14.4f53',
 2:'n26.1546 n26.29fa n26.9a55 n28.408b n28.c583 n28.6f14 n28.d435 n28.6cb8 n32.57f0 n32.762b n32.5c83 h01.1dae h01.29cf h02.f3ad s12.99e7 s12.9627'}.items() for i in l.split()}
REGEL.update({
 'n06.80f8':['ajr:1/7','وَأَمَّا الْيَاءُ: فَتَكُونُ عَلَامَةً لِلْخَفْضِ فِي ثَلَاثَةِ مَوَاضِعَ: فِي الْأَسْمَاءِ الْخَمْسَةِ، وَفِي التَّثْنِيَةِ، وَالْجَمْعِ'],
 'n08.3c4c':['ajr:1/9','وَأَمَّا الْأَفْعَالُ الْخَمْسَةُ: فَتُرْفَعُ بِالنُّونِ وَتُنْصَبُ وَتُجْزَمُ بِحَذْفِهَا'],
 'n26.f380':['ajr:1/20','وَالْمُسْتَثْنَى بِغَيْرٍ … مَجْرُورٌ لَا غَيْرُ'],
 'n27.5b5b':['ajr:1/21','فَإِنْ تَكَرَّرَتْ "لَا" جَازَ إِعْمَالُهَا وَإِلْغَاؤُهَا'],
 'n30.a92b':['ajr:1/23','وَالَّذِي يُقَدَّرُ بِمِنْ، نَحْوُ: "ثَوْبُ خَزٍّ" وَ"بَابُ سَاجٍ" وَ"خَاتَمُ حَدِيدٍ"'],
 'n34.c6d9':['aqil:4/55','أَحَدُهُمَا: أَنْ يَكُونَا دَالَّيْنِ عَلَى امْتِنَاعِ الشَّيْءِ لِوُجُودِ غَيْرِهِ'],
 'n34.e806':['qatr:1/125','وَيَجِبُ حَذْفُ الْخَبَرِ قَبْلَ جَوَابَيْ "لَوْلَا" وَالْقَسَمِ الصَّرِيحِ'],
 's03.1839':['shaf:1/23','أَوْ فُتِحَتْ إِنْ كَانَ الْعَيْنُ أَوِ اللَّامُ حَرْفَ حَلْقٍ غَيْرَ أَلِفٍ'],
 's03.138c':['shaf:1/23','أَوْ فُتِحَتْ إِنْ كَانَ الْعَيْنُ أَوِ اللَّامُ حَرْفَ حَلْقٍ غَيْرَ أَلِفٍ'],
 's03.5d90':['shaf:1/23','أَوْ فُتِحَتْ إِنْ كَانَ الْعَيْنُ أَوِ اللَّامُ حَرْفَ حَلْقٍ غَيْرَ أَلِفٍ'],
 's03.d2bc':['shaf:1/23','وَإِنْ كَانَ عَلَى فَعِلَ فُتِحَتْ عَيْنُهُ'],
 's03.872f':['shaf:1/23','وَإِنْ كَانَ عَلَى فَعِلَ فُتِحَتْ عَيْنُهُ'],
 's04.d9b9':['mift:1/49','وَلِلتَّعْدِيَةِ، نَحْوُ: فَرَّحْتُهُ، وَمِنْهُ: فَسَّقْتُهُ'],
 's06.2296':['mift:1/49','وَفَاعَلَ لِنِسْبَةِ أَصْلِهِ إِلَى أَحَدِ الْأَمْرَيْنِ مُتَعَلِّقًا بِالْآخَرِ لِلْمُشَارَكَةِ صَرِيحًا'],
 'h06.df56':['shas:1/233','لِأَنَّ الْفِعْلَ إِنَّمَا يَتَحَقَّقُ بِأَثَرِهِ وَأَثَرُهُ فِي الْمَحَلِّ']})
def ordposer(t):
    ar={re.sub('^(وال|بال|فال|لل|ال|و|ف|ب|ل)','',norm(w)) for w in re.findall('[\u0621-\u0652]+',t)}; da={w[:5] for w in re.findall('[a-zæøåāīūḥṣḍṭẓʿʾ]{5,}',t.lower())}
    return {w for w in ar if len(w)>2}|da
for l in lek:
    m=[b for b in l['b'] if b['k']=='matn']; pos=[ordposer(b['a']+' '+b['d']) for b in m]
    for o in l['o']:
        if re.match('^[a-z]+$',o['r']) and o['r']!='own': o['r']=''
        if o['id'] in REGEL:
            g=REGEL.pop(o['id'])
            if isinstance(g,list): g=[chk(o['id'],g[1],g[0]),g[1]]
        else:
            x=ordposer(' '.join([o['q'],o['a'],o['f'],*o.get('o',[])])); v=[sum(1/sum(w in q for q in pos) for w in p&x) for p in pos]; g=v.index(max(v))
        o['g']=g
for i in REGEL: fejl.append('REGEL: ukendt opgave '+i)
DAN={'d','y','n','t','f','q','maal','u','i','a_'}
def anf(x,k=None):
    """danske anførselstegn i dansk tekst: »sådan«; arabisk tekst røres ikke"""
    if isinstance(x,dict): return {a:(b if a in('a','x','ar','r','rod','id','o','k','s') and isinstance(b,str) else anf(b,a)) for a,b in x.items()}
    if isinstance(x,list): return [anf(y,k) for y in x]
    if isinstance(x,str) and re.search('[a-zæøå]',x) and re.search('[«»]',x):
        n=[0]
        def f(m): n[0]+=1; return '»' if n[0]%2 else '«'      # første tegn åbner, næste lukker, uanset hvordan de er skrevet
        y=re.sub('[«»]',f,x)
        if n[0]%2: print('ULIGE ANTAL ANFØRSELSTEGN:',x[:120])
        return y
    return x
def fast(x):
    """vokalrækker som a – ā – i må ikke brydes over to linjer"""
    if isinstance(x,dict): return {a:fast(b) for a,b in x.items()}
    if isinstance(x,list): return [fast(y) for y in x]
    return re.sub(r'(?<![^\s(»«])([aiuāīū]) – (?=[aiuāīū](?![a-zæøåāīū]))','\\1\u00a0–\u00a0',x) if isinstance(x,str) and ' – ' in x else x
def skriv(n,d):
    d=fast(anf(d))
    s=json.dumps(d,ensure_ascii=False,separators=(',',':')); open(UD+n,'w',encoding='utf-8').write(s); print(n,len(s.encode())//1024,'KB')
if verify.report:
    print('--- vokaler, der afviger fra den vokaliserede udgave'); print('\n'.join(x for x in verify.report if not x.startswith(('f-','b-fain'))))
if fejl: print('--- FEJL',len(fejl)); print('\n'.join(fejl[:60]))
if fejl and '--gem' not in sys.argv: sys.exit(1)
skriv('ord.json',{'saet':saet,'kort':kort})
skriv('lektioner.json',lek)
skriv('laes.json',laes)
skriv('dyb.json',dyb); skriv('vej.json',vej); skriv('glos.json',glos)
import corp
BEM={'kash':'Az-Zamakhsharī var muʿtazilit i spørgsmål om tro. Her bruges bogen kun til at forklare sproget.',
 'shas':'Udgaven angiver ash-Shāshī (død 344) som forfatter. Men bogen henviser selv til al-Qāḍī Abū Zayd (s. 108 og 373). Er det ad-Dabūsī (død 430), som navnet plejer at betyde, er bogen skrevet senere.'}
def flerbind(k): return 1 if max([p[1] for p in corp.openiti(verify.BOOKS[k][0]).pages] or [0])>1 else 0
skriv('kilder.json',{'sure':SURE,'bog':{k:[*BOG[k],flerbind(k),*([BEM[k]] if k in BEM else [])] for k in BOG if k in brugt},'had':{k:v for k,v in HAD.items() if k in hadbrugt},'antal':[ANT['Q'],ANT['H'],ANT['B']]})
print('kontrollerede citater (hvert talt én gang)',dict(ANT)); import corp as _c, verify as _v; print('bøger uden sidetal:',[k for k in brugt if not _c.openiti(_v.BOOKS[k][0]).pages])
print('kort',len(kort),'lektioner',len(lek),'opgaver',sum(len(l['o']) for l in lek),'uden rod i ord:',[c for c,k in kort.items() if k['o']=='ord' and 'rod' not in k][:12])
