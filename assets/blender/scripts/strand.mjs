// Object space is Y-up. Link profiles are closed swept tubes; the metal batches
// contain disconnected shells to keep draw calls independent of link count.
export function buildStrand(THREE, beadData, anchors) {
  const {Vector3: V, Color, BufferGeometry, Float32BufferAttribute: Attr} = THREE
  const root = new THREE.Group()
  root.name = 'Garnet and gold strand'
  const v = array => new V(...array)
  const twoPi = 2 * Math.PI
  const up = new V(0,1,0)
  const front = new V(0,0,1)
  const eyeRadius = key => typeof anchors.eyeRadius === 'number'
    ? anchors.eyeRadius : (anchors.eyeRadius?.[key] ?? (key === 'cross' ? .029 : .0163))
  function metal(name, color, roughness) {
    const material = new THREE.MeshStandardMaterial({color, metalness:.91, roughness})
    material.name = name
    return material
  }
  const cupMat = metal('Dark gold | chased scallop cups','#977444',.38)
  const linkMat = metal('Antique gold | polished chain and rolled rims','#bd985d',.29)
  const gemMat = new THREE.MeshPhysicalMaterial({
    vertexColors:true, roughness:.185, metalness:0, ior:1.78,
    clearcoat:.24, clearcoatRoughness:.145, specularIntensity:.88,
  })
  gemMat.name = 'Almandine | polished garnet with growth bands'

  // Slightly alternating circumferential tiers capture a lapidary rose cut.
  // Corner normals retain the facet breaks with small softened transitions.
  function makeStone() {
    const geom = new BufferGeometry()
    const positions=[], normals=[], colors=[], uvs=[]
    const dark=new Color('#250810'), bright=new Color('#742037')
    const sectors=18, bands=10
    function sample(i,j) {
      const u=i/sectors, t=j/bands, angle=twoPi*(u+(j%2)*.38/sectors)
      const phi=t*Math.PI, sin=Math.sin(phi)
      return {p:new V(sin*Math.cos(angle),Math.cos(phi),sin*Math.sin(angle)),u,t}
    }
    function facet(a,b,c) {
      const face=new V().crossVectors(b.p.clone().sub(a.p),c.p.clone().sub(a.p)).normalize()
      for(const point of [a,b,c]) {
        const p=point.p
        positions.push(p.x,p.y,p.z)
        const normal=p.clone().lerp(face,.29).normalize()
        normals.push(normal.x,normal.y,normal.z)
        const band=.5+.5*Math.sin(5*p.y + 3*p.x + 1.2*Math.sin(3*p.z+1.8*p.y))
        const inclusion=.5+.5*Math.sin(12*p.y-7*p.z+3*p.x)
        const mix=.13+.49*band+.045*inclusion
        const color=dark.clone().lerp(bright,mix)
        colors.push(color.r,color.g,color.b)
        uvs.push(point.u,1-point.t)
      }
    }
    for(let j=0;j<bands;j++) for(let i=0;i<sectors;i++) {
      const a=sample(i,j),b=sample(i+1,j),c=sample(i+1,j+1),d=sample(i,j+1)
      if(j!==0) facet(a,b,c)
      if(j!==bands-1) facet(a,c,d)
    }
    geom.setAttribute('position',new Attr(positions,3))
    geom.setAttribute('normal',new Attr(normals,3))
    geom.setAttribute('color',new Attr(colors,3))
    geom.setAttribute('uv',new Attr(uvs,2))
    return geom
  }

  function batch(name,material) {
    const positions=[],normals=[],uv=[],indices=[]
    return {
      surface(around,along,sample,flip=false) {
        const first=positions.length/3
        for(let j=0;j<=along;j++) for(let i=0;i<=around;i++) {
          const [p,n]=sample(i/around,j/along)
          positions.push(p.x,p.y,p.z); normals.push(n.x,n.y,n.z); uv.push(i/around,j/along)
          if(i&&j) {
            const d=first+j*(around+1)+i-1, c=d+1, a=d-around-1,b=a+1
            if(flip) indices.push(a,c,b,a,d,c)
            else indices.push(a,b,c,a,c,d)
          }
        }
      },
      finish() {
        const g=new BufferGeometry()
        g.setAttribute('position',new Attr(positions,3))
        g.setAttribute('normal',new Attr(normals,3))
        g.setAttribute('uv',new Attr(uv,2)); g.setIndex(indices)
        const mesh=new THREE.Mesh(g,material);mesh.name=name;root.add(mesh)
        return mesh
      }
    }
  }
  const caps=batch('Stamped scallop end caps',cupMat)
  const links=batch('Alternating oval links',linkMat)
  const wire=batch('Scalloped rolled edges',linkMat)
  const geom=makeStone()
  function addCaps(center,axis,length,radius,standOff) {
    // Local X,Y,Z form a right-handed frame with Y the drilled axis.
    const x=new V().crossVectors(axis,front).normalize()
    const z=new V().crossVectors(x,axis).normalize()
    for(const sign of [-1,1]) {
      const rimPhi = t => .77+.072*Math.cos(8*t)
      function section(angle,phi) {
        const radial=x.clone().multiplyScalar(Math.cos(angle)).addScaledVector(z,Math.sin(angle))
        const h=length*Math.cos(phi)+.0014
        const r=radius*Math.sin(phi)+.0026
        const p=center.clone().addScaledVector(axis,sign*h).addScaledVector(radial,r)
        const n=radial.multiplyScalar(Math.sin(phi)/radius).addScaledVector(axis,sign*Math.cos(phi)/length).normalize()
        return [p,n]
      }
      caps.surface(32,4,(u,w)=>section(twoPi*u,(.018 + w*(rimPhi(twoPi*u)-.018))),sign<0)
      // Tapering ferrule solders each end link to the cap, outside the gemstone.
      caps.surface(12,5,(u,w)=>{
        const t=twoPi*u
        const radial=x.clone().multiplyScalar(Math.cos(t)).addScaledVector(z,Math.sin(t))
        const neck=.008 + .007*(1-w)**2 + .003*Math.sin(Math.PI*w)**4
        const p=center.clone().addScaledVector(axis,sign*(length-.003 + w*(standOff+.003))).addScaledVector(radial,neck)
        return [p,radial]
      },sign>0)
      // Wire follows the actual eight-lobed silhouette, with a smooth rolled edge.
      wire.surface(40,5,(u,w)=>{
        const t=twoPi*u
        const [p,n]=section(t,rimPhi(t))
        const [near]=section(t+.0001,rimPhi(t+.0001))
        const tangent=near.sub(p).normalize()
        const binormal=new V().crossVectors(n,tangent).normalize()
        const radial=n.clone().multiplyScalar(Math.cos(twoPi*w)).addScaledVector(binormal,Math.sin(twoPi*w)).normalize()
        return [p.addScaledVector(radial,.0034),radial]
      })
    }
  }
  let linkCount=0
  function connect(p,q,sourceEye=null,destEye=null) {
    // The return end of each ellipse passes through its neighbour's aperture.
    const length=p.distanceTo(q)
    if(length < .004) return
    const along=q.clone().sub(p).normalize()
    const cross=new V().crossVectors(front,along).normalize()
    const z=new V().crossVectors(along,cross).normalize()
    const n=Math.max(1,Math.round(length/.057))
    const half=length/(2+(n-1)*1.61)
    const tube=Math.min(.0083,half*.20,sourceEye ? sourceEye*.39 : Infinity,destEye ? destEye*.39 : Infinity)
    for(let i=0;i<n;i++) {
      const ringCenter=p.clone().addScaledVector(along,half + 1.61*half*i)
      let tilt=(i%2)*Math.PI/2+.28
      if(sourceEye!==null) tilt=Math.PI/2+(i%2)*Math.PI/2
      if(destEye!==null) tilt=Math.PI/2+((n-1-i)%2)*Math.PI/2
      const narrow=cross.clone().multiplyScalar(Math.cos(tilt)).addScaledVector(z,Math.sin(tilt))
      const normal=new V().crossVectors(along,narrow).normalize()
      const minor=Math.min(half*.70,.024)
      links.surface(14,6,(u,w)=>{
        const theta=twoPi*u, s=Math.sin(theta), c=Math.cos(theta)
        const path=ringCenter.clone().addScaledVector(along,half*c).addScaledVector(narrow,minor*s)
        const out=along.clone().multiplyScalar(c/half).addScaledVector(narrow,s/minor).normalize()
        const radial=out.multiplyScalar(Math.cos(twoPi*w)).addScaledVector(normal,Math.sin(twoPi*w))
        return [path.addScaledVector(radial,tube),radial]
      })
      linkCount++
    }
  }
  function buildRun(beads,a,b,startEye,endEye) {
    const pts=[v(a),...beads.map(record=>v(record.position)),v(b)]
    let previous=pts[0]
    for(let i=0;i<beads.length;i++) {
      const bead=beads[i], p=pts[i+1]
      const incoming=p.clone().sub(pts[i]).normalize()
      const outgoing=pts[i+2].clone().sub(p).normalize()
      const axis=incoming.add(outgoing).normalize()
      const large=bead.kind==='large', size=1+.009*Math.sin(i*17.3)
      const l=(large?.136:.102)*size, r=(large?.127:.094)*size
      const mesh=new THREE.Mesh(geom,gemMat)
      mesh.position.copy(p)
      mesh.quaternion.setFromUnitVectors(up,axis)
      mesh.rotateY(i*2.39996)
      mesh.scale.set(r,l,r*.985)
      mesh.name=bead.id
      mesh.userData={beadId:bead.id,kind:bead.kind,...(bead.decade?{decade:bead.decade}:{})}
      root.add(mesh)
      const standOff=bead.id==='decade-1-our-father'?.035:.015
      addCaps(p,axis,l,r,standOff)
      const end=p.clone().addScaledVector(axis,-(l+standOff))
      connect(previous,end,i===0?eyeRadius(startEye):null)
      previous=p.clone().addScaledVector(axis,l+standOff)
    }
    connect(previous,pts.at(-1),null,eyeRadius(endEye))
  }
  const ring=beadData.filter(b=>b.decade)
  const pendant=['intro-hail-3','intro-hail-2','intro-hail-1','intro-our-father'].map(id=>beadData.find(b=>b.id===id))
  buildRun(ring,anchors.right,anchors.left,'right','left')
  buildRun(pendant,anchors.bottom,anchors.cross,'bottom','cross')
  caps.finish(); wire.finish()
  links.finish().userData.linkCount=linkCount
  return root
}

