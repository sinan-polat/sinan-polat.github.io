# Gemmer kildeteksterne og byggeprogrammerne i dars/_kilde, så appen kan bygges videre på senere. Hent dem frem igen med: python3 dars/_kilde/byg/gem.py hent
import os,shutil,sys
REPO='/home/claude/sinan-polat.github.io/dars/_kilde/'
PAR=[('/home/claude/work/content/','indhold/'),('/home/claude/dars-src/','byg/'),('/home/claude/work/','kontrol/')]
KONTROL={'verify.py','corp.py','hq.py','q.py','q2.py','slaa.py','pg.py','dl.py','unpack.py','findbooks.py','lemmas.py','ratio.py','sider.py','shamela.py','sidekort.py','kildesider.py','ids1.txt'}
UDEN={'edge','__pycache__','glyffer.js','sample.js'}   # serverens program ligger i Supabase, de andre laves igen
def tag(fra,til,kun=None):
    for d,ds,fs in os.walk(fra):
        ds[:]=[x for x in ds if x not in UDEN and kun is None]
        for f in fs:
            if f in UDEN or f.endswith('.html') or (kun is not None and f not in kun): continue
            ud=os.path.join(til,os.path.relpath(d,fra),f); os.makedirs(os.path.dirname(ud),exist_ok=True); shutil.copyfile(os.path.join(d,f),ud)
if 'hent' in sys.argv:
    for lokalt,mappe in PAR: tag(REPO+mappe,lokalt)
else:
    for x in ('indhold','byg','kontrol'): shutil.rmtree(REPO+x,ignore_errors=True)
    for lokalt,mappe in PAR: tag(lokalt,REPO+mappe,KONTROL if mappe=='kontrol/' else None)
print(sum(len(fs) for _,_,fs in os.walk(REPO)),'filer',sum(os.path.getsize(os.path.join(d,f)) for d,_,fs in os.walk(REPO) for f in fs)//1024,'KB')
