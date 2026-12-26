import sys,os,re
root=sys.argv[1]
T=re.compile('[\u064b-\u0652\u0670]'); L=re.compile('[\u0621-\u064a]')
for d in sorted(os.listdir(root)):
    p=os.path.join(root,d,'text')
    s=open(p,encoding='utf-8').read()
    n=len(L.findall(s)); t=len(T.findall(s))
    ed=re.search(r'#META#.*(?:EdEDITOR|EdPUBLISHER|021\.|040\.|043\.|بيانات|الطبعة|Publisher).*',s)
    print('%-66s letters %9d tashkil %.2f pages %d'%(d[:66],n,t/max(n,1),len(re.findall(r'PageV\d+P\d+',s))))
