import sys
from PIL import Image
ud,maks,*fil=sys.argv[1:]
ims=[Image.open(f).convert('RGB') for f in fil]; h=max(i.height for i in ims); o=Image.new('RGB',(sum(i.width for i in ims)+12*(len(ims)-1),h),'#777'); x=0
for i in ims: o.paste(i,(x,0)); x+=i.width+12
o.thumbnail((int(maks),int(maks))); o.save(ud); print(o.size)
