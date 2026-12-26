import sys,re; sys.path.insert(0,'/home/claude/work'); import corp
b=corp.openiti(sys.argv[1]); v=int(sys.argv[2]); a,z=int(sys.argv[3]),int(sys.argv[4])
prev=0
for (pos,vv,pp) in b.pages:
    if vv==v and a<=pp<=z:
        t=re.sub(r'<[^>]+>','',b.raw[prev:pos]); t=re.sub(r'[#|]+',' ',t); print(f'[{vv}/{pp}]',re.sub(r'\s+',' ',t).strip())
    prev=pos
