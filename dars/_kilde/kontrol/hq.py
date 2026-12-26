import json,sys,re; sys.path.insert(0,'/home/claude/work'); from corp import norm_map,norm
H={}
import pickle,os
C='/home/claude/work/cache/hadith.pkl'
if os.path.exists(C): H=pickle.load(open(C,'rb'))
else:
    for s,f in {'B':'bukhari','M':'muslim','D':'abudawud','T':'tirmidhi','N':'nasai','I':'ibnmajah','Mk':'malik'}.items():
        d=json.load(open(f'/home/claude/src/hadith/fawaz/ara-{f}.json'))
        for h in d['hadiths']:
            if h['text']:
                n,p=norm_map(h['text']); H[(s,str(h['hadithnumber']))]=(h['text'],n,p,h.get('arabicnumber'))
    pickle.dump(H,open(C,'wb'))
if __name__=='__main__':
    cb,ca,mx=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]); cols=sys.argv[4].split(',')
    for ph in sys.argv[5:]:
        q=norm(ph); r=[]
        for (s,no),(t,n,p,an) in H.items():
            if s not in cols: continue
            i=(' '+n+' ').find(' '+q+' ')
            if i>=0: r.append((len(n),s,no,i,t,n,p,an))
        r.sort(key=lambda x:x[:3]); print('#',ph,len(r))
        for L,s,no,i,t,n,p,an in r[:mx]:
            a=p[max(0,i-cb)]; z=p[min(len(p)-1,i+len(q)+ca)]
            print(f'  {s}{no}({an}):',re.sub(r'\s+',' ',t[a:z+1]))
