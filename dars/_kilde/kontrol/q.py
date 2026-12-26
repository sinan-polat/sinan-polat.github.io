import sys,re,argparse; sys.path.insert(0,'/home/claude/work')
import corp
ap=argparse.ArgumentParser();ap.add_argument('phrase',nargs='+');ap.add_argument('-o',default='');ap.add_argument('-t',default='');ap.add_argument('-c',type=int,default=70);ap.add_argument('-n',type=int,default=4);ap.add_argument('-p',action='store_true')
a=ap.parse_args()
for ph in a.phrase:
    print('######',ph)
    if a.o:
        for k in corp.all_openiti():
            if re.search(a.o,k):
                b=corp.openiti(k)
                for i,j in b.find(ph,a.n,not a.p): 
                    pg=b.page_at(b.pos[i]); print(f' [{k.split(".")[1]} {pg[0]}/{pg[1] if pg else "?"}]' if pg else f' [{k.split(".")[1]}]', b.ctx(i,j,a.c))
    if a.t:
        for k in corp.all_tk():
            if re.search(a.t,k):
                b=corp.tk(k[:-4])
                for i,j in b.find(ph,a.n,not a.p): print(f' <{k[:-4]}>', b.ctx(i,j,a.c))
