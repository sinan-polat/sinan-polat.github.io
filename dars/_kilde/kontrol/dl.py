import csv,sys,os,subprocess,concurrent.futures as cf
csv.field_size_limit(10**9)
meta=sys.argv[1]; out=sys.argv[2]; ids=[l.strip() for l in open(sys.argv[3]) if l.strip() and not l.startswith('#')]
rows={r['versionUri']:r for r in csv.DictReader(open(meta,encoding='utf-8'),delimiter='\t')}
def get(i):
    r=rows.get(i)
    if not r: return i,'NOT IN META'
    d=os.path.join(out,i); os.makedirs(d,exist_ok=True); p=os.path.join(d,'text')
    if os.path.exists(p) and os.path.getsize(p)>5000: return i,'cached %d'%os.path.getsize(p)
    base=r['url']
    for suf in ('','.completed','.mARkdown','.inProgress'):
        c=subprocess.run(['curl','-sS','-m','280','-o',p,'-w','%{http_code}',base+suf],capture_output=True,text=True)
        if c.stdout.strip()=='200': return i,'ok %d%s'%(os.path.getsize(p),suf)
    return i,'FAIL '+c.stdout+c.stderr[:100]+' '+base
with cf.ThreadPoolExecutor(8) as ex:
    for i,s in ex.map(get,ids): print(i,s)
