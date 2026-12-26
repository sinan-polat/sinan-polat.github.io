import csv,sys,re
csv.field_size_limit(10**9)
rows=list(csv.DictReader(open(sys.argv[1],encoding='utf-8'),delimiter='\t'))
pats=sys.argv[2:]
for p in pats:
    print('##',p)
    n=0
    for r in rows:
        s=r['versionUri']+' '+r['title_ar']+' '+r['author_ar']+' '+r['title_lat']
        if re.search(p,s,re.I):
            print('  ',r['versionUri'],r['status'],r['tok_length'],'|',r['title_ar'][:60]); n+=1
            if n>14: break
