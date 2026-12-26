"""passB.py root brand mode out.json : automated clip/contrast/RTL/error checks on key screens"""
import sys,json;sys.path.insert(0,'/tmp');import harness
from states import CLICK_TXT,PROD
R,br,md,out=sys.argv[1:5]
CHK=r'''()=>{
const vis=e=>{const r=e.getBoundingClientRect();if(r.width<2||r.height<2||r.bottom<0||r.top>innerHeight||r.right<0||r.left>innerWidth)return false;const s=getComputedStyle(e);return s.visibility!='hidden'&&+s.opacity>0.05};
const P=c=>{const m=c.match(/[\d.]+/g);return m?m.map(Number):[0,0,0,0]};
const L=([r,g,b])=>{const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*f(r)+.7152*f(g)+.0722*f(b)};
const bgOf=e=>{for(let x=e;x;x=x.parentElement){const s=getComputedStyle(x);if(s.backgroundImage!='none')return null;const c=P(s.backgroundColor);if(c.length<4||c[3]>0.9)return c.length<4||c[3]>0.9?c:null;if(c[3]>0.02)return null}return null};
const leaves=[...document.querySelectorAll('body *')].filter(e=>e.childElementCount==0&&(e.textContent||'').trim().length>1&&!/^(SCRIPT|STYLE|svg|path|OPTION)$/i.test(e.tagName)&&vis(e)&&!e.closest('#sheetbg:not(.show),[aria-hidden=true]'));
const clip=[],low=[];
for(const e of leaves){const s=getComputedStyle(e);const t=e.textContent.trim().slice(0,30);
  if((s.overflow+s.overflowX).match(/hidden|clip/)&&s.textOverflow!='ellipsis'&&e.scrollWidth>e.clientWidth+2&&s.display!='inline')clip.push(e.className+':'+t);
  if(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/u.test(t))continue;
  const fg=P(s.webkitTextFillColor&&s.webkitTextFillColor!='rgba(0, 0, 0, 0)'?s.webkitTextFillColor:s.color);if(fg.length>3&&fg[3]<0.3)continue;
  const bg=bgOf(e);if(!bg)continue;const a=L(fg),b=L(bg);const cr=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);if(cr<3)low.push(String(e.className).slice(0,30)+':'+t+' '+cr.toFixed(2))}
const sc=document.getElementById('scroll');const off=[];if(sc&&sc.scrollWidth>sc.clientWidth)sc.querySelectorAll('*').forEach(e=>{const r=e.getBoundingClientRect();if(r.width>0&&(r.right>innerWidth+1||r.left<-1))off.push(e.tagName+'.'+String(e.className).slice(0,40)+' L'+Math.round(r.left)+' R'+Math.round(r.right))});
return {off:off.slice(0,8),dir:document.documentElement.dir,viewdir:getComputedStyle(document.getElementById('view')||document.body).direction,hscroll:sc?sc.scrollWidth-sc.clientWidth:null,docx:document.documentElement.scrollWidth-innerWidth,clip:clip.slice(0,8),low:low.slice(0,8),n:leaves.length}}'''
SC=[('home','#/',None),('settings','#/settings',None),('offers','#/offers',None),('stores','#/stores',None),('cats','#/cats',None),('history','#/history',None),
    ('product',None,'prod'),('voice','#/','voice'),('island','#/','island'),('drawer','#/','drawer'),('theme','#/settings','theme')]
res={}
with harness.App(R,dpr=1) as a:
  p=a.page(br,md,'#/',wait=4.5)
  cons=[]; p.on('console',lambda m: cons.append(m.text[:120]) if m.type=='error' else None)
  for name,h,act in SC:
    try:
      p.evaluate("()=>{document.querySelectorAll('#sheetbg.show,#drawerbg.show').forEach(e=>e.click());const x=document.querySelector('.ts-x');x&&x.offsetParent&&x.click()}"); p.wait_for_timeout(300)
      if h: a.go(p,'#/x',0.2); a.go(p,h,1.8)
      if act=='prod': p.evaluate(PROD); p.wait_for_timeout(2200)
      if act=='voice': p.evaluate(CLICK_TXT,'#talkAiBtn'); p.wait_for_timeout(1300)
      if act=='island':
        try: p.locator('#mz2130island').click(position={'x':150,'y':20},timeout=3000)
        except Exception: pass
        p.wait_for_timeout(1300)
      if act=='drawer': p.evaluate(CLICK_TXT,'#hMenu'); p.wait_for_timeout(1200)
      if act=='theme': p.wait_for_timeout(1500); p.evaluate(CLICK_TXT,'الثيم'); p.wait_for_timeout(1200)
      r=p.evaluate(CHK)
    except Exception as e: r={'exc':str(e)[:150]}
    res[name]=r
    if act=='island': p.evaluate("()=>{const i=document.getElementById('mz2130island');const x=i&&i.querySelector('[class*=close],.mz31-x');x&&x.click()}"); p.wait_for_timeout(400)
  res['_pageerrors']=p.errors[:10]; res['_console_errors']=cons[:15]
json.dump(res,open(out,'w'),ensure_ascii=False,indent=1)
print(br,md,'errors',len(res['_pageerrors']),'console',len(res['_console_errors']),{k:(len(v.get('clip',[])),len(v.get('low',[])),v.get('hscroll'),v.get('dir')) for k,v in res.items() if isinstance(v,dict)})
