# Hvert eneste citat i appen skal kunne genfindes og markeres på den side, dets kilde åbner. Bruger appens egen kode.
import asyncio,json
import os; U=os.environ.get('DARS','http://127.0.0.1:8080/dars/')
from playwright.async_api import async_playwright
JS=r"""async()=>{
 const K=await import('./js/kilde.js'), {D}=await import('./js/data.js'), j=async(n)=>(await fetch('data/'+n)).json()
 const par=new Map(), til=(r,q,hvor)=>{ if(!r||r==='own'||!q) return; const k=r+'|'+q; if(!par.has(k)) par.set(k,[r,q,hvor]) }
 const inl=(t,hvor)=>{ for(const m of String(t||'').matchAll(/⟦([^¦]*)¦([^⟧]*)⟧/g)) til(m[2],m[1],hvor) }
 const gaa=(x,hvor)=>{ if(typeof x==='string') return inl(x,hvor); if(Array.isArray(x)) return x.forEach((y)=>gaa(y,hvor)); if(x&&typeof x==='object') Object.values(x).forEach((y)=>gaa(y,hvor)) }
 const o=await j('ord.json'), l=await j('lektioner.json'), t=await j('laes.json'), d=await j('dyb.json'), dr=await j('drill.json')
 for(const [i,k] of Object.entries(o.kort)){ til(k.r,k.x,i); gaa(k.n,i) }
 for(const x of l){ for(const b of x.b){ if(b.a&&b.r) til(b.r,b.a,x.id) } gaa(x,x.id); for(const p of x.o){ if(p.r&&p.a) til(p.r,p.a,p.id); if(Array.isArray(p.g)) til(p.g[0],p.g[1],p.id+' regel') } }
 for(const x of t){ for(const y of x.s||[]) if(y.r||x.r) til(y.r||x.r,y.a,x.id); gaa(x,x.id); for(const p of x.o) if(p.r&&p.a) til(p.r,p.a,p.id) }
 for(const [i,x] of Object.entries(d)){ if(x.v) til(x.v.r,x.v.a,i); gaa(x,i) }
 for(const [a,x] of Object.entries(dr)) for(const y of x) til(y.r,y.fa||y.a,'drill '+a)
 const cache={}, f=(n)=>cache[n] ||= j('kilde/'+n+'.json'), mm=(s)=>'m'+String(Math.floor((s-1)/20)).padStart(2,'0'), fejl=[], tal={Q:0,H:0,B:0,uden:0}
 for(const [r,q,hvor] of par.values()){
  let m, res
  try{
   if((m=/^Q(\d+):(\d+)(?:-(\d+))?$/.exec(r))){ const s=+m[1],a=+m[2],b=+(m[3]||m[2]), nr=K.muSide(s,a), v=[...(await f(mm(nr)))[nr]]; if(K.muSide(s,b)!==nr) v.push(...(await f(mm(nr+1)))[nr+1]); const i=v.findIndex((x)=>x[0]===s&&x[1]===a), e=v.findIndex((x)=>x[0]===s&&x[1]===b); if(i<0||e<0) { fejl.append?.call; fejl.push([hvor,r,'vers ikke på siden']); continue } res=K.find(v.map((x)=>x[2]),q,i,e); tal.Q++ }
   else if(/^[BMDTNIA]\d+$/.test(r)){ const h=(await f('had'))[r]; if(!h){ fejl.push([hvor,r,'mangler']); continue } res=K.find([h],q); tal.H++ }
   else if((m=/^([a-z]+)(?::(\d+)\/(\d+))?$/.exec(r))){ if(!m[3]){ tal.uden++; continue } const b=(await f(m[1])).s[m[2]+'/'+m[3]]; if(!b){ fejl.push([hvor,r,'siden mangler']); continue } if((await f(m[1])).sid&&b.b.some(([id])=>!id)) fejl.push([hvor,r,'side-id mangler']); res=K.find(b.b.flatMap(([,l])=>l.map((x)=>x[1])),q); tal.B++ }
   else { fejl.push([hvor,r,'ukendt kilde']); continue }
   if(res.fundet<res.af||!res.af) fejl.push([hvor,r,q.slice(0,60),res.fundet+'/'+res.af])
  }catch(e){ fejl.push([hvor,r,String(e)]) }
 }
 return {par:par.size,tal,fejl}
}"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); c=await b.new_context(); await c.route('**/functions/v1/**',lambda r: r.fulfill(status=200,content_type='application/json',body='{"rev":1}'))
        g=await c.new_page(); await g.goto(U+''); await g.wait_for_timeout(1500); x=await g.evaluate(JS); print(x['par'],x['tal'],'fejl',len(x['fejl']))
        for f in x['fejl'][:40]: print(f)
        await b.close()
asyncio.run(main())
