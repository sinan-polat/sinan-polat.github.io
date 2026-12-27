# Viser hvilken regel i bogen hver opgave fører til, så de automatiske valg kan ses efter: regelliste.py [alle] [lektion …]
import json,re,sys
D='/home/claude/sinan-polat.github.io/dars/data/'; L=json.load(open(D+'lektioner.json',encoding='utf-8'))
uv=lambda t: re.sub('[\u064b-\u0652\u0670\u200d]','',t)
kun=[a for a in sys.argv[1:] if a!='alle']
for l in L:
    m=[b for b in l['b'] if b['k']=='matn']
    if kun and l['id'] not in kun or len(m)<2 and not kun: continue
    print('==',l['id'],l['t']); 
    for i,b in enumerate(m): print('   [%d]'%i,uv(b['a'])[:95])
    for o in l['o']:
        g=o['g']; print('  ',o['id'],g if isinstance(g,int) else 'EGEN',o.get('s',1),'|',o['q'][:62],'|',uv(o['a'])[:46],'|',uv((o.get('o') or [''])[0])[:40])
