# Henter sider fra shamela.ws (én ad gangen, med pause) og gemmer dem lokalt. Bruges til at finde den præcise side, et citat står på.
import os,re,json,time,html,subprocess
C='/home/claude/src/shamela/'
def raa(b,p):
    f=f'{C}{b}/{p}.html'
    if not os.path.exists(f) or os.path.getsize(f)<3000:
        os.makedirs(f'{C}{b}',exist_ok=True)
        for n in range(4):
            r=subprocess.run(['curl','-sS','-m','30','-w','%{http_code}','-o',f,f'https://shamela.ws/book/{b}/{p}'],capture_output=True,text=True)
            time.sleep(.35)
            if r.stdout=='200': break
            time.sleep(2+3*n)
        else: return None
    return open(f,encoding='utf-8').read()
def ren(t):
    t=re.sub(r'<a [^>]*btn_tag.*?</a>','',t,flags=re.S); t=re.sub(r'<br\s*/?>','\n',t); t=re.sub(r'<[^>]+>','',t); return re.sub(r'[ \t]+',' ',html.unescape(t)).strip()
def side(b,p):
    s=raa(b,p)
    if not s: return None
    m=re.search(r'<div class="nass[^"]*" data-page-id="(\d+)" data-page-num="([^"]*)"\s*>(.*?)</div>\s*<div id="appended_pages">',s,re.S)
    if not m: return None
    d=re.search(r'id="fld_part_top"[^>]*value="([^"]*)"',s) or re.search(r'id="fld_part_bottom"[^>]*value="([^"]*)"',s); krop=m[3]; ud=[]; fod=[]
    for q in re.finditer(r'<p( class="hamesh")?[^>]*>(.*?)</p>',krop,re.S):
        t=ren(q[2]); a=re.search(r'class="anchor"[^>]*id="(p\d+)"|id="(p\d+)"',q[2])
        if not t: continue
        (fod if q[1] else ud).append([a and (a[1] or a[2]) or '',t])
    tit=re.search(r'<title>(.*?)</title>',s,re.S)
    return dict(id=int(m[1]),num=m[2],del_=d and d[1] or '',p=ud,fod=fod,titel=ren(tit[1]) if tit else '')
if __name__=='__main__':
    import sys
    x=side(sys.argv[1],sys.argv[2]); print(json.dumps(x,ensure_ascii=False,indent=0)[:int(sys.argv[3]) if len(sys.argv)>3 else 4000])
