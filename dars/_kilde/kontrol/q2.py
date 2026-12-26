# kompakt søgning: q2.py <regex-bog> <ctx-før> <ctx-efter> <max> fraser...
import sys,re; sys.path.insert(0,'/home/claude/work'); import corp
bk,cb,ca,mx=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4])
B=[(k.split('.')[1][:9],corp.openiti(k)) for k in corp.all_openiti() if re.search(bk,k)] if not bk.startswith('tk:') else [(k[:12],corp.tk(k[:-4])) for k in corp.all_tk() if re.search(bk[3:],k)]
for ph in sys.argv[5:]:
    print('#',ph,end=' ')
    tot=0;rows=[]
    for nm,b in B:
        r=b.find(ph,100000 if len(B)<3 else 400); tot+=len(r)
        step=max(1,len(r)//mx)
        for i,j in r[::step][:mx]:
            pg=b.page_at(b.pos[i]) if b.openiti else None
            a=b.pos[max(0,i-cb)];z=b.pos[min(len(b.pos)-1,j+ca)]
            t=re.sub(r'<[^>]+>|[#|]+|\s+',' ',b.raw[a:z]); t=re.sub(' +',' ',t)
            rows.append(f'  {nm[:4]} {pg[0]}/{pg[1]}: {t}' if pg else f'  {nm}: {t}')
    print(tot); print('\n'.join(rows[:mx*max(1,len(B))]))
