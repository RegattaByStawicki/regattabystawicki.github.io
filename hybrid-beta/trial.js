/* Beta H-02. Native coordinates +Z forward at heading 0, +X to starboard. */
(()=>{
 const $=id=>document.getElementById(id)
 window.h02Helm=false
 const css=document.createElement('style')
 css.textContent=`
 #h02{position:fixed;top:10px;left:50%;transform:translateX(-50%);z-index:39;background:#061925ed;color:#effaff;border:1px solid #ffffff36;box-shadow:0 6px 21px #001c3330;border-radius:14px;padding:9px 14px;display:flex;align-items:center;gap:15px;white-space:nowrap;font:600 16px system-ui}
 #h02 small{color:#9bc0d0;font:700 10px system-ui;display:block;letter-spacing:1px}
 #h02 button,#h02go{cursor:pointer;background:#16384a;color:#def6ff;border:1px solid #53869d;border-radius:9px;padding:8px;font:bold 12px system-ui}
 #h02go{width:100%;margin:8px 0;padding:13px;font-size:15px}
 #h02go,#h02 .yes{background:#75ebce;color:#052939}
 #h02 #h02leg{color:#ffcb78}
 @media(min-width:760px){
 body.h02race #rgSUI{left:16px;right:16px;justify-content:space-between;transform:none;width:auto;pointer-events:none}
 body.h02race #rgSUI .pnl{pointer-events:auto;transform:scale(.84);transform-origin:bottom left}
 body.h02race #rgSUI .pnl:last-child{transform-origin:bottom right}
 }
 #h02[hidden]{display:none}
 @media(max-width:850px){#h02{top:48px;gap:7px;font-size:13px;padding:6px}#h02 button{font-size:10px;padding:6px}#h02 small{font-size:8px}#h02 .extra{display:none}}
 @media(max-width:490px){#h02{gap:4px}#h02 .more{display:none}}
 `
 document.head.append(css)
 const panel=document.createElement('section')
 panel.id='h02';panel.hidden=true
 panel.innerHTML='<div><small>BETA H-02</small><span id="h02leg"></span></div><div><small>KN</small><span id="h02spd"></span></div><div class="more"><small>KURS</small><span id="h02hdg"></span></div><div class="extra"><small>VMG</small><span id="h02vmg"></span></div><div class="extra"><small>AWA / AWS</small><span id="h02aw"></span></div><button id="h02steer"></button><button id="h02trim"></button><button id="h02turn">Zwrot</button><button id="h02stop">×</button>'
 document.body.append(panel)
 const go=document.createElement('button')
 go.id='h02go';go.textContent='▶  DĄBIE  ·  3 BOJE  /  H-02'
 go.disabled=true
 $('menuCard').prepend(go)
 const rad=Math.PI/180
 let marks=[],index=0,time=0,active=false,last=0
 function init(){
  const rp=window.__regattaPlus,d=window.__rgDabie
  if(!rp?.actions||!d||!$('rgSUI'))return setTimeout(init,100)
  const {E,se,T,wt}=rp.R
  const stop=()=>{
   document.body.classList.remove('h02race')
   active=false;panel.hidden=true;window.h02Helm=false
   for(const m of marks){wt.remove(m);m.geometry.dispose();m.material.dispose()}
   marks=[]
  }
  $('h02stop').onclick=stop
  $('h02stop').title='Zakończ próbę i żegluj swobodnie'
  $('h02turn').onclick=rp.actions.tack
  $('h02trim').onclick=rp.actions.autoTrim
  $('h02steer').onclick=()=>window.h02Helm=!window.h02Helm
  // Equilateral course with 18 m clearance sampled along all three legs.
  function route(){
   const {start,ox,oz}=d.data
   const home=[start[0]+ox,start[1]+oz]
   for(const len of [130,105,80,60])for(const offset of [0,15,-15,30,-30,45,-45,60,-60,75,-75,90,-90])for(const sign of [1,-1]){
    const a=se.from+(90+offset)*rad*sign
    const point=h=>[home[0]+len*Math.sin(h),home[1]+len*Math.cos(h)]
    const points=[home,point(a),point(a+sign*60*rad),home]
    let clear=true
    for(let i=1;i<=3&&clear;i++)for(let n=0;n<=32;n++){
     const [x,z]=points[i].map((v,j)=>v*n/32+points[i-1][j]*(1-n/32))
     if(d.isLand(x,z)||d.clearance(x,z,20)<20){clear=false;break}
    }
    if(clear)return {points,a}
   }
  }
  go.disabled=false
  go.onclick=()=>{
   stop();d.setAkwen('dabie')
   const plan=route()
   if(!plan){go.textContent='Brak miejsca na trasę · wybierz swobodną żeglugę';return}
   document.querySelector('[data-ui="simple"]')?.click()
   localStorage.setItem('regattaPlus.helpSeen','true')
   $('startBtn').click()
   const [x,z]=plan.points[0]
   Object.assign(E,{x,z,heading:plan.a,v:0,yawRate:0,heel:0})
   rp.R.yo();rp.R.hs(0)
   if(!(E.fokTarget>0))rp.actions.fok()
   if(!(E.grotTarget>0))rp.actions.grot()
   rp.autoTrim=true
   marks=plan.points.slice(1).map(([x,z])=>{
    const mesh=new T.C(new T.vt(1.35,16,12),new T.Dt({color:0xff7816,roughness:.45}))
    mesh.name="H02-mark";mesh.position.set(x,.85,z);wt.add(mesh);return mesh
   })
   document.body.classList.add('h02race')
   index=time=last=0;active=true;window.h02Helm=true
   rp.toast('Dąbie 1:3 · Podejdź do pomarańczowej boi na 15 m. A/D ster · X trym · T zwrot')
  }
  rp.onTick((dt,t)=>{
   if(!active)return
   if(d.cur!=='dabie'||rp.R.Ee.active){stop();return}
   panel.hidden=getComputedStyle($('menu')).display!=='none'||!document.body.classList.contains('rgSimple')
   if(panel.hidden)return
   if(index<3)time+=dt
   marks.forEach((m,i)=>{
    m.visible=i>=index&&(i<2||index>0)
    m.position.y=.85+.16*Math.sin(2*t+i)
    m.material.color.set(i===index?0xff6500:0x019697)
   })
   if(t-last<.07)return
   last=t
   if(index<3){
    const p=marks[index].position,dx=p.x-E.x,dz=p.z-E.z
    const dist=Math.hypot(dx,dz),err=rp.R.Mt(Math.atan2(dx,dz)-E.heading)/rad
    $('h02leg').textContent=(index+1)+'/3 · '+Math.round(dist)+' m '+(Math.abs(err)<5?'↑':(err>0?'→':'←')+Math.round(Math.abs(err))+'°')
    if(dist<=15){index++;rp.toast(index===3?'Meta! '+time.toFixed(1)+' s':'Zaliczono boję '+index)}
   }
   if(index===3)$('h02leg').textContent='META · '+time.toFixed(1)+' s'
   const a=rp.R.Pn(),u=se.speed*Math.cos(a)+E.v,v=se.speed*Math.sin(a)
   $('h02spd').textContent=(E.v*1.944).toFixed(1)
   $('h02hdg').textContent=(Math.round(E.heading/rad)%360+360)%360+'°'
   $('h02vmg').textContent=(E.v*Math.cos(a)*1.944).toFixed(1)
   $('h02aw').textContent=Math.round(Math.atan2(v,u)/rad)+'° / '+(Math.hypot(u,v)*1.944).toFixed(1)
   $('h02steer').textContent=window.h02Helm?'Ster 36°':'Ster 90°'
   $('h02steer').classList.toggle('yes',window.h02Helm)
   const auto=rp.R.eo.on?$('tzTrim').classList.contains('on'):rp.autoTrim
   $('h02trim').textContent=auto?'AUTO':'RĘCZNY'
   $('h02trim').classList.toggle('yes',auto)
  })
 }
 init()
})()
