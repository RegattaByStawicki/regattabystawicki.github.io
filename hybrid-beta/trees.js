      const willow=nearWater||rnd()<.6
      const h=willow?rr(7,14):rr(10,17),r=h*rr(.21,.32)
      parts.push({g:RP.cyl(.17,.34,h*.49,x,H+h*.245,z,5),c:0x574a39})
      // Layer crowns and vary the silhouette while retaining the original land checks.
      for(let j=0;j<3;j++){
        const a=made*2.4+j*2.094
        const radius=r*(willow?.85-.09*j:.84-.17*j)
        const crown=new T.vt(radius,7,5),p=crown.attributes.position
        for(let l=0;l<p.count;l++){
          const dx=p.getX(l),dy=p.getY(l),dz=p.getZ(l)
          const shape=1+.14*Math.sin(dx*4+dz*3+dy*7+made)
          const taper=willow?1:1-.63*dy/radius
          p.setXYZ(l,dx*shape*taper,dy*shape*(willow?1.1:1.55),dz*shape*taper)
        }
        crown.computeVertexNormals()
        const off=willow?r*.52:0
        crown.translate(x+off*Math.cos(a),H+h*(.47+j*.16),z+off*Math.sin(a))
        parts.push({g:crown,c:(willow?[0x30452b,0x49683c,0x678050]:[0x243d34,0x334f3c,0x49634c])[j],jit:.12})
      }
    }
