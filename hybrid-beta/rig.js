// The local X axis of the player model points to port. Sail groups point aft (-Z).
let h4CameraSide=0
const h4Rad=Math.PI/180
const h4Clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
function h4Air(twa){
 const wind=h4Clamp(se.speed+(se.gust||0),0,24)
 const x=wind*Math.cos(twa)+E.v,y=wind*Math.sin(twa)
 const angle=Math.atan2(y,x),awa=Math.abs(angle)/h4Rad
 const opt=h4Clamp((awa-14)*.79,5,76)
 return {angle,awa,aws:Math.hypot(x,y),wind,opt,sheet:(opt-5)/71}
}
function h4Loads(twa){
 const air=h4Air(twa),side=Math.sign(twa)||1
 const A=air.awa*h4Rad
 const polar=Vs(Math.abs(twa))
 function foil(group,trim,base){
  const set=h4Clamp(5+71*E.sheet-trim*side,0,80)
  const angle=air.awa-Math.abs(group.rotation.y)/h4Rad
  const flow=h4Clamp((air.awa-set+1)/10,0,1)*h4Clamp(angle/9,0,1)
  const stall=Math.max(0,angle-22)
  const lift=1.14*Math.exp(-stall/38)*flow
  const drag=(.055+1.23*Math.sin(h4Clamp(angle,0,90)*h4Rad)**2)*flow
  const drive=Math.max(0,lift*Math.sin(A)-drag*Math.cos(A))
  const cross=Math.abs(lift*Math.cos(A)+drag*Math.sin(A))
  const quality=h4Clamp(1-Math.abs(set-base)/48,0,1)
  return {drive,cross,quality,flow}
 }
 const main=foil(ai,E.grotTrim,air.opt),jib=foil(xi,E.fokTrim,air.opt)
 const m=E.grot*U0[E.reef],j=E.fok*.62,total=Math.max(.001,m+j)
 const mean=k=>(m*main[k]+j*jib[k])/total
 const load=mean('flow'),q=mean('quality')
 const pressure=(air.aws/Math.max(air.wind,1))**2
 const aero=h4Clamp(pressure*mean('drive'),0,1.35)
 // Blend the original polar with apparent-wind forces. Preserve hull drag and sail inventory.
 const power=polar*(.54*load*(.23+.77*q)+.46*aero)*Math.cos(E.heel)**2
 const heel=h4Clamp(mean('cross')*pressure*.65,0,1.35)*h4Clamp(polar*1.6,0,1)
 return {power,heel,match:q*load,luff:load<.23&&m+j>.04}
}
function h4SetRig(dt,twa){
 const air=h4Air(twa)
 // Wind direction hysteresis prevents repeated gybes in light crossflow.
 if(!ai.userData.tack||Math.abs(Math.sin(twa))>.034)ai.userData.tack=Math.sign(twa)||1
 const side=ai.userData.tack
 h4CameraSide+=(-side-h4CameraSide)*(1-Math.exp(-dt*2.15))
 const free=Math.max(0,air.awa-2)
 for(const [g,trim,max,rate] of [[ai,E.grotTrim,74,65],[xi,E.fokTrim,80,89]]){
  const desired=h4Clamp(5+71*E.sheet-trim*side,0,Math.min(max,free))
  const target=-side*desired*h4Rad
  const limit=rate*dt*h4Rad
  g.rotation.y+=h4Clamp((target-g.rotation.y)*(1-Math.exp(-dt*5.2)),-limit,limit)
 }
 // The stock boom scaled with J to 10.43 m. The wing rig has aft blocks at 9.28 m.
 ai.scale.z=Dn?.spec.rig==='wing'?.765:1
 // Keep the forestay on the centreline. Only the cloth and its clew change tack.
 eh.rotation.y=-xi.rotation.y
 const runners=Dn?.built.root.userData.h4Runners
 if(runners)for(const r of runners){
  const open=h4Clamp((-r.side*ai.rotation.y/h4Rad-1)/7,0,1)
  const ease=open*open*(3-2*open)
  r.bend.copy(r.foot).lerp(r.forward,ease)
  const p=r.line.geometry.attributes.position
  p.setXYZ(1,r.bend.x,r.bend.y,r.bend.z);p.needsUpdate=true
 }
}
function h4Runner(root,side,top,foot,boomY){
 const forward=new I(side*1.85,boomY-.86,.32)
 const line=new wc(new ct().setFromPoints([top,foot,foot]),new Bs({color:0x394857}))
 line.frustumCulled=false;line.name='Running backstay'
 root.add(line)
 ;(root.userData.h4Runners??=[]).push({side,top,foot,forward,bend:foot.clone(),line})
}
function Dv(time){
 const air=h4Air(Pn())
 for(const [sail,group,jib] of [[Qi,ai,false],[es,xi,true]]){
  const geo=sail.geometry,pos=geo.attributes.position,uv=geo.attributes.uv
  const rot=group.rotation.y
  const side=h4Clamp(-rot/(4*h4Rad),-1,1)
  const fill=h4Clamp((air.awa-Math.abs(rot)/h4Rad-1)/12,0,1)*h4Clamp((Math.abs(Pn())/h4Rad-24)/11,0,1)
  const fullness=(jib?.123:.096)*(.8+.39*E.sheet)*h4Clamp(1.19-air.aws*.021,.68,1.12)
  const twist=Math.min((4+E.sheet*11)*h4Rad,Math.max(0,79*h4Rad-Math.abs(rot)))
  const wing=Dn?.spec.rig==='wing'
  if(!sail.userData.h04){
   sail.userData.h04=true;sail.frustumCulled=false
   Object.assign(sail.material,{transparent:false,opacity:1,depthWrite:true,side:Et,needsUpdate:true})
   sail.castShadow=true;sail.receiveShadow=true
  }
  for(let k=0;k<pos.count;k++){
   const u=uv.getX(k),v=uv.getY(k),f=1-v
   const chord=(jib?(2.03+.51*h4Clamp(Math.abs(rot)/.225,0,1))*f:gn*.965*(f+(wing?.135*v+.055*Math.sin(v*Math.PI):0)))
   const draft=4*u*(1-u)*(1.23-.5*u)
   const flutter=side*(1-fill)*.044*u*f*Math.sin(16*time+v*21-5*u)
   const camber=side*chord*fullness*draft*(1-.32*v)*fill+flutter
   const a=side*twist*v
   let x=camber*Math.cos(a)+u*chord*Math.sin(a),z=camber*Math.sin(a)-u*chord*Math.cos(a)
   const height=jib?6.4*v+.22*u*f:(Jn-1.9)*v+.035*Math.sin(u*Math.PI)*f
   if(jib){
    // Offset by the inverse yaw so that the luff never orbits the mast.
    x+=1.75*v*es.scale.y*Math.sin(rot);z-=1.75*v*es.scale.y*Math.cos(rot)
   }else z-=.038
   pos.setXYZ(k,x,height,z)
  }
  pos.needsUpdate=true;geo.computeVertexNormals()
 }
 // Bind both jib sheets and the clew ring to the very same corner.
 const p=es.geometry.attributes.position
 const local=new I(p.getX(26),p.getY(26)*es.scale.y,p.getZ(26)).applyQuaternion(xi.quaternion)
 eh.children[2].position.copy(local)
 h4Clew.copy(local).add(xi.position)
 for(const t of kv){
  const mesh=t.sail==='m'?Qi:es,p=mesh.geometry.attributes.position
  const k=27*21+6
  t.line.position.set(p.getX(k)+(t.phase===0||t.phase===4.2?.012:-.012),mesh.position.y+p.getY(k)*mesh.scale.y,p.getZ(k))
 }
 ta.visible=E.reef>0&&E.grot>.2
 if(ta.visible){const radius=.06+E.reef*.055;ta.scale.set(radius,1,radius)}
 zv()
}
const h4Clew=new I()
