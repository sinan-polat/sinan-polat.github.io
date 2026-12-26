# sider.py <bog> <bind> <fra> <til>  – skriver siderne ud med sidetal
import sys,re; sys.path.insert(0,'/home/claude/work'); import corp,verify
k,v,a,z=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4])
b=corp.openiti(verify.BOOKS[k][0]); P=b.pages
for i,(p,vv,s) in enumerate(P):
    if vv==v and a<=s<=z:
        t=b.raw[P[i-1][0] if i else 0:p]; t=re.sub(r'\s+',' ',re.sub(r'[#|]+',' ',t)).strip()
        if t: print(f'[{s}] {t}')
