import subprocess,sys,os
sys.argv=['x']; exec(open('lav.py').read().split("B='/home")[0])
from fontTools.ttLib import TTFont
from fontTools.colorLib.builder import buildCPAL
B='/home/claude/src/npm/fonts/fontsource-scheherazade-new-6.0.0/package/files/scheherazade-new-arabic-500-normal.woff2'
UD='/home/claude/sinan-polat.github.io/dars/fonts/'
U='U+0020,U+060C,U+061B,U+061F,U+0621-063A,U+0640-0656,U+0660-066D,U+0670,U+0671,U+06D6-06ED,U+FDFA,U+FDFB,U+FD3E,U+FD3F,U+200C-200F,U+25CC'
subprocess.run(['pyftsubset',B,'--unicodes='+U,'--layout-features=*','--glyph-names','--notdef-outline','--output-file=/tmp/sub.woff2','--flavor=woff2'],check=True)
# tegnsætningen hentes fra skriftens latinske del, så en linje ikke skifter skrift midtvejs (WebKit forskyder da ordet foran)
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.recordingPen import DecomposingRecordingPen
f=TTFont('/tmp/sub.woff2'); la=TTFont(B.replace('arabic-500','latin-500')); lc=la.getBestCmap(); gs=la.getGlyphSet()
for ch in '!:.…«»()–-':
    g=lc[ord(ch)]; r=DecomposingRecordingPen(gs); gs[g].draw(r); p=TTGlyphPen(None); r.replay(p); f['glyf'][g]=p.glyph(); f['hmtx'][g]=la['hmtx'][g]
    for t in f['cmap'].tables:
        if t.isUnicode(): t.cmap[ord(ch)]=g
for t in f['cmap'].tables:
    if t.isUnicode(): t.cmap[0xA0]=f.getBestCmap()[0x20]
f['maxp'].numGlyphs=len(f.getGlyphOrder()); f.flavor='woff2'; f.save('/tmp/sub.woff2')
def gem(f,navn,fil):
    for r in f['name'].names:
        if r.nameID in (1,3,4,6,16): r.string=navn.replace(' ','') if r.nameID==6 else navn
    f.flavor='woff2'; f.save(UD+fil); print(fil,os.path.getsize(UD+fil)//1024,'KB')
gem(TTFont('/tmp/sub.woff2'),'Dars Naskh Ens','dars-ens.woff2')
for navn,fil,farve in (('Dars Naskh Lys','dars-lys.woff2',(0.17,0.35,0.85,1)),('Dars Naskh Moerk','dars-moerk.woff2',(0.53,0.67,1.0,1)),('Dars Naskh Guld','dars-guld.woff2',(1.0,0.80,0.45,1)),('Dars Naskh Uden','dars-uden.woff2',(0,0,0,0))):
    lav('/tmp/sub.woff2','/tmp/x.woff2',navn); f=TTFont('/tmp/x.woff2'); f['CPAL']=buildCPAL([[farve]]); gem(f,navn,fil)
