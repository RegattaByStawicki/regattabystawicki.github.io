/* H-04. Both entry paths use the same controls. No extra physics loop. */
(()=>{
 const $=id=>document.getElementById(id),rad=Math.PI/180
 const css=document.createElement('style')
 css.textContent=`
 body.rgSimple.rgPlaying #rgSUI{display:none!important}
 #helm03{position:fixed;inset:0;pointer-events:none;z-index:35;font:600 14px system-ui;color:#fff;--ice:#7bf1d7;--glass:#071c2ceb;--gold:#ffce80}
 #helm03[hidden],#helm03 [hidden]{display:none!important}
 #helm03 .card{position:absolute;background:var(--glass);border:1px solid #c5eeff38;border-radius:16px;box-shadow:0 6px 25px #001c292a;display:flex;align-items:center;gap:14px;padding:12px 16px}
 #helm03 .top{top:12px;left:50%;transform:translateX(-50%);white-space:nowrap;gap:21px}
 #helm03 small{display:block;color:#a6c5d5;font:700 10px system-ui;letter-spacing:1.3px}
 #helm03 b{font:650 19px system-ui;font-variant-numeric:tabular-nums}
 #helm03 .speed b{color:var(--ice);font-size:24px}
 #helm03 .dock{bottom:18px;width:min(280px,31vw);flex-direction:column;align-items:stretch;gap:9px;pointer-events:auto}
 #helm03 .left{left:18px}#helm03 .right{right:18px}
 #helm03 .row{display:flex;align-items:center;justify-content:space-between;gap:7px}
 #helm03 button,#h03go,#free03{pointer-events:auto;touch-action:none;cursor:pointer;background:#18384b;color:#f8fbff;border:1px solid #92c6da4d;border-radius:10px;font:650 14px system-ui;min-height:40px;padding:6px 10px;flex:1}
 #helm03 button:hover,#helm03 button:active{background:#285b72}
 #helm03 .on,#free03{background:#77edd3;color:#052b36}
 #helm03 input{touch-action:none;width:100%;margin:0;height:22px;accent-color:var(--ice);cursor:pointer}
 #helm03 #tip03{position:absolute;left:50%;transform:translateX(-50%);top:100px;border-radius:12px;background:#10293af2;color:var(--gold);flex:none;white-space:nowrap}
 #helm03 #leg03{color:var(--gold)}
 #h03go,#free03{display:block;width:100%;margin-bottom:8px}
 @media(max-width:1030px){#helm03 .top{gap:10px}#helm03 .extra{display:none}#helm03 .dock{width:32vw;padding:9px}#helm03 button{font-size:12px;padding:5px}}
 @media(max-width:700px),(max-height:490px){#helm03 .top{top:6px;padding:5px 9px;gap:10px}#helm03 .opt{display:none}#helm03 b,#helm03 .speed b{font-size:15px}#helm03 small{font-size:8px}#helm03 .dock{bottom:6px;width:36vw;gap:4px;padding:6px}#helm03 .left{left:5px}#helm03 .right{right:5px}#helm03 #tip03{top:62px}#helm03 button{min-height:32px;font-size:11px;padding:3px}#helm03 .row{gap:3px}}
 @media(max-width:510px){#helm03 .top{top:60px}#helm03 #tip03{top:116px}#helm03 .dock{width:46vw}}
 `
 document.head.append(css)
 const panel=document.createElement('div')
 panel.id='helm03';panel.hidden=true
 panel.innerHTML=`
 <div class="top card">
 <div class="speed"><small>PRĘDKOŚĆ · KN</small><b id="spd03"></b></div>
 <div><small>KURS</small><b id="hdg03"></b></div>
 <div><small>WIATR · TWA</small><b id="wind03"></b></div>
 <div class="opt"><small>TWS · KN</small><b id="tws03"></b></div>
 <div class="extra"><small>PRZECHYŁ</small><b id="heel03"></b></div>
 <div class="extra"><small>VMG · KN</small><b id="vmg03"></b></div>
 <button id="quarter04" class="opt">Widok rufy</button><button id="leg03" hidden></button></div>
 <button id="tip03" hidden></button>
 <div class="left dock card">
 <div class="row"><small>STER</small><span id="rud03"></span></div>
 <input id="wheel03" aria-label="Wychylenie steru" type="range" min="-36" max="36" value="0">
 <div class="row"><button id="l03">◀ A</button><button id="turn03">Zwrot</button><button id="r03">D ▶</button></div></div>
 <div class="right dock card">
 <div class="row"><small>SZOT · W / S</small><span id="val03"></span></div>
 <input id="sheet03" aria-label="Luzowanie szotu" type="range" min="0" max="100">
 <div class="row"><button id="trim03">Auto</button><button id="sail03">Żagle</button></div></div>`
 document.body.append(panel)
 $('menuCard').insertAdjacentHTML('afterbegin','<button id="free03" disabled>▶ Dąbie · Zacznij płynąć</button><button id="h03go" disabled>Dąbie · 3 boje</button>')
 let marks=[],index=0,time=0,active=false,last=0
 function init(){
  const rp=window.__regattaPlus,d=window.__rgDabie
  if(!rp?.actions||!d||!$('rgSUI'))return setTimeout(init,100)
  window.h4Beam=true
  $('quarter04').onclick=()=>{
   window.h4Beam=!window.h4Beam
   rp.R.Pe.mode=0;rp.R.Pe.fpp=false
   $('quarter04').textContent=window.h4Beam?'Widok rufy':'Widok żagli'
  }
  const R=rp.R,{E,se,T,wt}=R
  let assist=0,drag=false,first=true,reset=false
  const stop=()=>{
   active=false;$('leg03').hidden=true
   for(const m of marks){wt.remove(m);m.geometry.dispose();m.material.dispose()}
   marks=[]
  }
  $('leg03').onclick=stop
  $('leg03').title='Zakończ próbę i żegluj swobodnie'
  const cancel=()=>{assist=window.h03Assist=0}
  const auto=()=>R.eo.on?$('tzTrim').classList.contains('on'):rp.autoTrim
  const manual=()=>{if(auto())rp.actions.autoTrim()}
  const recover=()=>{
   R.yo();R.xo(0)
   assist=R.Pn()>=0?-1:1
   if(!auto())rp.actions.autoTrim()
   if(!E.fokTarget)rp.actions.fok()
   if(!E.grotTarget)rp.actions.grot()
  }
  $('tip03').onclick=()=>{if(assist)cancel();else if(!E.fokTarget&&!E.grotTarget)rp.actions.sails();else recover()}
  $('turn03').onclick=()=>{cancel();rp.actions.tack()}
  $('trim03').onclick=rp.actions.autoTrim
  $('sail03').onclick=()=>{cancel();rp.actions.sails()}
  for(const [id,key] of [['l03','ArrowLeft'],['r03','ArrowRight']]){
   const b=$(id)
   b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);cancel();R.dn[key]=true}
   b.onlostpointercapture=b.onpointercancel=b.onpointerup=()=>R.dn[key]=false
  }
  const wheel=$('wheel03'),sheet=$('sheet03')
  wheel.onpointerdown=e=>{wheel.setPointerCapture(e.pointerId);drag=true;cancel();R.yo()}
  wheel.oninput=()=>{cancel();R.yo();R.xo(+wheel.value)}
  wheel.onlostpointercapture=wheel.onpointerup=wheel.onpointercancel=()=>{drag=false;R.xo(0)}
  sheet.oninput=()=>{manual();R.cs(+sheet.value/100);rp.lastSheetInput=rp.now()}
  addEventListener('keydown',e=>{
   if(panel.hidden||e.repeat||e.ctrlKey||e.metaKey||e.altKey||R.Pe.mode===5)return
   if(/^Key[WS]$|^Arrow(Up|Down)$/.test(e.code))manual()
   if(/^Key[ADT]$|^Arrow(Left|Right)$|^Space$/.test(e.code))cancel()
   if(e.code==='KeyB'&&!$('tip03').hidden)$('tip03').click()
  },true)
  addEventListener('blur',()=>{drag=false;cancel();R.dn.ArrowLeft=R.dn.ArrowRight=false})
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
  function launch(plan){
   const [x,z]=plan.points[0]
   Object.assign(E,{x,z,heading:plan.a,v:1.45,yawRate:0,heel:0,rudder:0})
   R.yo();R.xo(0);cancel()
   if(!E.fokTarget)rp.actions.fok()
   if(!E.grotTarget)rp.actions.grot()
   if(!auto())rp.actions.autoTrim()
   rp.lastSheetInput=-10;R.cs(window.h4Trim())
   first=false
  }
  $('startBtn').addEventListener('click',()=>{
   stop();cancel()
   if(d.cur!=='dabie'||!document.body.classList.contains('rgSimple'))return
   if(first||reset){
    const plan=route()
    if(plan)launch(plan)
   }else if(E.v<.5&&Math.abs(R.Pn())<32*rad)recover()
  })
  function play(race){
   d.setAkwen('dabie')
   document.querySelector('[data-ui="simple"]').click()
   try{localStorage.setItem('regattaPlus.helpSeen','true')}catch{}
   reset=true;$('startBtn').click();reset=false
   if(!race)return
   const plan=route()
   if(!plan){rp.toast('Brak miejsca na trasę · swobodna żegluga');return}
   marks=plan.points.slice(1).map(([x,z])=>{
    const mesh=new T.C(new T.vt(1.35,16,12),new T.Dt({color:0xff7816,roughness:.45}))
    mesh.name="H03-mark";mesh.position.set(x,.85,z);wt.add(mesh);return mesh
   })
   index=time=0;active=true;$('leg03').hidden=false
  }
  $('free03').disabled=$('h03go').disabled=false
  $('free03').onclick=()=>play(false)
  $('h03go').onclick=()=>play(true)
  rp.onTick((dt,t)=>{
   if(active&&(d.cur!=='dabie'||R.Ee.active))stop()
   panel.hidden=getComputedStyle($('menu')).display!=='none'||!document.body.classList.contains('rgSimple')
   window.h03Helm=!panel.hidden
   if(panel.hidden){cancel();return}
   if(drag)R.xo(+wheel.value)
   const a=R.Pn(),angle=Math.abs(a)/rad
   if(assist){
    if(angle>=58||!E.grotTarget&&!E.fokTarget)cancel()
    else window.h03Assist=assist*rad*17
   }
   if(active){
   if(index<3)time+=dt
   marks.forEach((m,i)=>{
    m.visible=i>=index&&(i<2||index>0)
    m.position.y=.85+.16*Math.sin(2*t+i)
    m.material.color.set(i===index?0xff6500:0x019697)
   })
   if(index<3){
    const p=marks[index].position,dx=p.x-E.x,dz=p.z-E.z
    const dist=Math.hypot(dx,dz),err=rp.R.Mt(Math.atan2(dx,dz)-E.heading)/rad
    $('leg03').textContent=(index+1)+'/3 · '+Math.round(dist)+' m '+(Math.abs(err)<5?'↑':(err>0?'→':'←')+Math.round(Math.abs(err))+'°')
    if(dist<=15){index++;rp.toast(index===3?'Meta! '+time.toFixed(1)+' s':'Zaliczono boję '+index)}
   }
   if(index===3)$('leg03').textContent='META · '+time.toFixed(1)+' s'
   }
   if(t-last<.07)return
   last=t
   const down=!E.fokTarget&&!E.grotTarget
   const tip=$('tip03')
   tip.hidden=!(down||assist||angle<32&&E.v<1.2)
   tip.textContent=down?'Postaw żagle':assist?'Odpadanie · anuluj':'Pod wiatr · odpadnij [B]'
   $('spd03').textContent=(E.v*1.944).toFixed(1)
   $('hdg03').textContent=(Math.round(E.heading/rad)%360+360)%360+'°'
   $('wind03').textContent=(a<0?'L ':'P ')+Math.round(angle)+'°'
   $('tws03').textContent=((se.speed+(se.gust||0))*1.944).toFixed(1)
   $('heel03').textContent=Math.round(Math.abs(E.heel)/rad)+'°'
   $('vmg03').textContent=(E.v*Math.cos(a)*1.944).toFixed(1)
   $('rud03').textContent=(Math.abs(E.rudder)<.5?'':E.rudder<0?'L ':'P ')+Math.round(Math.abs(E.rudder))+'°'
   if(!drag)wheel.value=E.rudder
   if(!sheet.matches(':active'))sheet.value=100*E.sheet
   $('val03').textContent=Math.round(E.sheet*100)+'%'
   $('trim03').textContent=auto()?'Auto ✓':'Ręczny'
   $('trim03').classList.toggle('on',auto())
   $('sail03').textContent=down?'Postaw':'Opuść'
  })
 }
 init()
})()
