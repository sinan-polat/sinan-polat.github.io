# saml skærmbilleder: python3 ark.py ud.png navn navn …
import sys
from PIL import Image
ims=[Image.open(f'/tmp/s/{n}.png').convert('RGB') for n in sys.argv[2:]]; b=4; ims=[i.resize((393,int(i.size[1]*393/i.size[0]))) for i in ims]; w=393; h=max(i.size[1] for i in ims); r=(len(ims)+b-1)//b
S=Image.new('RGB',(min(b,len(ims))*(w+12),r*(h+12)),(120,120,120))
for i,m in enumerate(ims): S.paste(m,((i%b)*(w+12),(i//b)*(h+12)))
S.save(sys.argv[1])
