# Laver en farvelagt udgave af en OFL-naskh: bogstaver i tekstfarven, tashkīl i palettens farve (kan skjules uden at linjen flytter sig).
import sys
from fontTools.ttLib import TTFont, newTable
from fontTools.colorLib.builder import buildCOLR, buildCPAL
def lav(ind, ud, navn):
    f=TTFont(ind); cm=f.getBestCmap(); go=f.getGlyphOrder()
    T={cm[c] for c in list(range(0x64B,0x653))+list(range(0x656,0x660))+[0x670]+list(range(0x6D6,0x6DD))+list(range(0x6DF,0x6E5))+[0x6E7,0x6E8]+list(range(0x6EA,0x6EE)) if c in cm}
    n0=len(T); KL=f['GDEF'].table.GlyphClassDef.classDefs; mk=lambda g: KL.get(g)==3
    if 'GSUB' in f:
        lk=f['GSUB'].table.LookupList.Lookup
        for _ in range(4):
            for l in lk:
                for st in l.SubTable:
                    st=getattr(st,'ExtSubTable',st); t=st.LookupType
                    if t==1:
                        for a,b in st.mapping.items():
                            if a in T and mk(b): T.add(b)
                    elif t==3:
                        for a,bs in st.alternates.items():
                            if a in T: T.update(x for x in bs if mk(x))
                    elif t==4:
                        for a,ls in st.ligatures.items():
                            for L in ls:
                                if a in T and all(c in T for c in L.Component) and mk(L.LigGlyph): T.add(L.LigGlyph)
                    elif t==2:
                        for a,bs in st.mapping.items():
                            if a in T: T.update(x for x in bs if mk(x))
    print('farves:',' '.join(sorted(T))[:900])
    lag={g:[(g,0)] for g in sorted(T)}
    # hamza og vokal bygget sammen i ét tegn: del dem, så kun vokalen får farve
    G=f['glyf']; import copy
    from fontTools.pens.ttGlyphPen import TTGlyphPen
    from fontTools.pens.recordingPen import DecomposingRecordingPen
    from fontTools.pens.boundsPen import BoundsPen
    for l in f['GSUB'].table.LookupList.Lookup:
        for st in l.SubTable:
            st=getattr(st,'ExtSubTable',st)
            if st.LookupType!=4: continue
            for a,ls in st.ligatures.items():
                for L in ls:
                    if a in T and L.Component==['uni0654'] and L.LigGlyph not in lag:
                        g=L.LigGlyph; p=DecomposingRecordingPen(f.getGlyphSet()); f.getGlyphSet()[g].draw(p); kon=[];cur=[]
                        for op in p.value:
                            cur.append(op)
                            if op[0] in('closePath','endPath'): kon.append(cur);cur=[]
                        def boks(c):
                            b=BoundsPen(None); [getattr(b,o)(*x) for o,x in c]; return b.bounds
                        # hamza er den nederste kontur med størst areal af de to typer
                        kon.sort(key=lambda c:(boks(c)[1])); hz=[kon[0]]; vk=kon[1:]
                        for navn_,ks in ((g+'.h',hz),(g+'.v',vk)):
                            t=TTGlyphPen(None); [getattr(t,o)(*x) for c in ks for o,x in c]; G[navn_]=t.glyph(); f['hmtx'][navn_]=f['hmtx'][g]
                        lag[g]=[(g+'.h',0xFFFF),(g+'.v',0)]; print('delt',g,[boks(c) for c in kon])
    f.setGlyphOrder(list(G.glyphOrder)); f['maxp'].numGlyphs=len(G.glyphOrder); f._reverseGlyphOrderDict={g:i for i,g in enumerate(G.glyphOrder)}
    if 'GDEF' in f: pass
    f['COLR']=buildCOLR(lag,version=0,glyphMap={g:i for i,g in enumerate(f.getGlyphOrder())})
    f['CPAL']=buildCPAL([[(0.13,0.33,0.80,1)],[(0,0,0,0)]])
    for r in f['name'].names:
        if r.nameID in (1,3,4,6,16): r.string=navn.replace(' ','') if r.nameID==6 else navn
    f.flavor='woff2'; f.save(ud)
    print(navn,'marks',n0,'->',len(T),'upem',f['head'].unitsPerEm,'glyffer',len(go))
B='/home/claude/src/npm/fonts/'
lav(B+'fontsource-amiri-6.0.0/package/files/amiri-arabic-400-normal.woff2','a400.woff2','Dars A')
lav(B+'fontsource-scheherazade-new-6.0.0/package/files/scheherazade-new-arabic-500-normal.woff2','s500.woff2','Dars S')
lav(B+'fontsource-noto-naskh-arabic-6.0.0/package/files/noto-naskh-arabic-arabic-500-normal.woff2','n500.woff2','Dars N')
