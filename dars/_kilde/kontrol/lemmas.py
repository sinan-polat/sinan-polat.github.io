import re,sys,collections
V=collections.Counter();N=collections.Counter()
for l in open('/home/claude/src/quran/morph.txt',encoding='utf-8'):
    p=l.rstrip('\n').split('\t')
    if len(p)<4: continue
    m=re.search(r'LEM:([^|]+)',p[3]); r=re.search(r'ROOT:([^|]+)',p[3])
    if not m or not r: continue
    if p[2]=='V':
        f=re.search(r'VF:(\d+)',p[3]); V[(m[1],f[1] if f else '')]+=1
    elif p[2]=='N' and not p[3].startswith('PN'): N[m[1]]+=1
print('VERBA',len(V)); print(' '.join(f'{k[0]}{c}' for k,c in V.most_common(420) if c<=140))
print('NOMINA',len(N)); print(' '.join(f'{k}{c}' for k,c in N.most_common(560) if c<=90))
