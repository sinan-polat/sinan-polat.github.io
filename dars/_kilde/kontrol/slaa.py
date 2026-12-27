# Slå en vending op i en bog fra verify.BOOKS: python3 slaa.py <nøgle> [-c bredde] "ord" …
import sys; sys.path.insert(0,'/home/claude/work')
import corp,verify,re
a=sys.argv[1:]; k=a.pop(0); c=160
if a[0]=='-c': c=int(a[1]); a=a[2:]
b=corp.openiti(verify.BOOKS[k][0])
for q in a:
    r=b.find(q,3,True) or b.find(q,3,False); print('##',q,len(r))
    for i,j in r: print('  ',b.page_at(b.pos[i]),b.ctx(i,j,c))
