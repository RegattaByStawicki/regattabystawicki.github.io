"""Run after build.py. Requires Playwright Chromium with WebGL 2."""
import sys,tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright
s=Path('Regatta-Beta-H04.html').read_text(encoding='utf8')
tmp=tempfile.TemporaryDirectory()
path=Path(tmp.name)/'test.html'
path.write_text(s.replace('window.h4Trim=','window.devRig=()=>({Dn,ai,xi,Qi,es,eh,E,se,Dv,h4SetRig,h4Loads,TA,fo,wt,mt,Pe,pt});window.h4Trim='))
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=sys.argv[1] if len(sys.argv)>1 else None,args=['--enable-unsafe-swiftshader','--no-sandbox'])
 page=b.new_page(viewport={'width':1180,'height':700})
 page.context.set_offline(True)
 page.on('pageerror',lambda e: print('error',e,e.stack[:260]))
 page.on('console',lambda e:print(e.type,e.text[:290]) if e.type in ['error','warning'] and not 'ReadPixels' in e.text else None)
 page.add_init_script("addEventListener('regatta:ready',()=>window.__regatta.noRender=true)")
 page.goto(path.as_uri(),wait_until='domcontentloaded',timeout=90000)
 page.wait_for_function("document.querySelector('#free03')?.disabled===false",timeout=20000)
 page.evaluate("window.__regatta.noRender=true;document.getElementById('yImoca').click()")
 page.locator('#free03').click()
 page.wait_for_timeout(1700)
 assert page.evaluate("devRig().Dn.built.root.userData.h4Runners.length") == 2
 assert page.locator('#rgInstr').is_visible()
 page.locator('[data-k=mode]').click()
 page.wait_for_timeout(300)
 assert 'APP' in page.locator('.wMode').text_content()
 metrics=page.evaluate("""()=>{const {Dn,fo,ai,xi,Qi,es,E,se,Dv,h4SetRig,h4Loads}=devRig()
 let min=100,at=0,diff=0,pin=0,asym=0
 E.grot=E.fok=1;E.v=3.75;E.rudder=0;se.gust=0;se.speed=8
 const b=Dn.modelRoot
 const x=fo.scale.x/b.scale.x,y=(fo.position.y-b.position.y+1.55*fo.scale.y)/b.scale.y
 for(let d=-74;d<=74;d+=.25){
  ai.rotation.y=d*Math.PI/180;h4SetRig(0,1)
  for(const r of Dn.built.root.userData.h4Runners)for(const [a,end] of [[r.top,r.bend],[r.bend,r.foot]]){
   for(let j=0;j<=250;j++){
    const pt=a.clone().lerp(end,j/250),sn=-Math.sin(ai.rotation.y),cs=-Math.cos(ai.rotation.y)
    const t=Math.max(0,Math.min(3.1*ai.scale.z*x,pt.x*sn+pt.z*cs))
    const dist=Math.hypot(pt.x-sn*t,pt.z-cs*t,pt.y-y)
    if(dist<min){min=dist;at=d}
   }
  }
 }
 for(const deg of [38,45,64,90,120,150,175]){
  let prev=null
  for(const sign of [-1,1]){
   const a=sign*deg*Math.PI/180;E.heading=se.from-a;E.sheet=h4Trim()
   for(let i=0;i<500;i++)h4SetRig(1/60,a)
   Dv(0);let vals=[]
   for(const [m,g] of [[Qi,ai],[es,xi]]){
    const p=m.geometry.attributes.position
    for(let i=0;i<p.count;i++){
     let v=m.position.clone().fromBufferAttribute(p,i).multiply(g.scale).applyQuaternion(g.quaternion)
     vals.push(v.x*sign,v.y,v.z)
     if(m===es&&i%27===0)pin=Math.max(pin,Math.abs(v.x))
    }
   }
   const loads=h4Loads(a);vals.push(loads.power,loads.heel)
   if(prev)vals.forEach((v,i)=>{diff=Math.max(diff,Math.abs(v-prev[i]))})
   prev=vals
  }
 }
 return {min,at,diff,pin}}""")

 print(metrics)
 assert metrics['min']>.2 and metrics['pin']<1e-5 and metrics['diff']<1e-5
 b.close()
tmp.cleanup()
