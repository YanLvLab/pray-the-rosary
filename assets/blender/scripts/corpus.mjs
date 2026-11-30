// Sculptural study for a hand-sized devotional crucifix. Coordinates use Y up.
// The body sections, facial relief and folds are modeled in three dimensions.
export function buildCrucifix(T) {
  const group = new T.Group()
  group.name = 'crucifix'
  const materials = {}
  function metal(key, color, metalness, roughness) {
    const m = new T.MeshStandardMaterial({color, metalness, roughness})
    m.name = key
    materials[key] = m
    return m
  }
  const silver = metal('Corpus · worn silver', '#afa99f', .79, .48)
  const charcoal = metal('Hair · oxidised silver', '#574f48', .75, .52)
  const linen = metal('Perizoma · chased silver', '#c1b8a8', .72, .55)
  const gold = metal('Frame · antique gold', '#b38752', .83, .33)
  const bright = metal('Engraving · burnished gold', '#d9b478', .86, .27)
  const nail = metal('Fastenings · gunmetal', '#59534c', .82, .38)
  const walnut = metal('Cross · oiled walnut', '#ffffff', .015, .57)
  walnut.vertexColors = true
  let part = 'cross'
  const batches = new Map()
  const vec = a => new T.Vector3(...a)
  const tau = 2 * Math.PI
  const gaussian = (x, y, cx, cy, sx, sy) => Math.exp(-(((x-cx)/sx)**2 + ((y-cy)/sy)**2))
  const woodDark=new T.Color('#21130f'), woodLight=new T.Color('#4b3025')
  function walnutColor(x,y){
    const across=Math.abs(x)>.049 && y>.17 && y<.31
    const u=across?y-.242:x, v=across?x:y
    const bow=.0016*Math.sin(v*13.7+u*24)+.0012*Math.sin(v*40.3+u*61)
    const f=(u+bow)*104
    const ring=Math.sin(5.3*f+.9*Math.sin(f*1.4+v*3.6))
    const pores=(.5+.5*Math.cos(f*23+.9*Math.cos(v*32+u*14)))**8
    return woodDark.clone().lerp(woodLight,.38+.13*Math.sin(f*1.1+v)+.14*ring-.08*pores)
  }
  // Batch each sculptable part/material, retaining topological islands for Blender selection.
  function add(geom, material, pos=[0,0,0], rot=[0,0,0], scale=[1,1,1]) {
    const key = part + ' / ' + material.name
    if (!batches.has(key)) batches.set(key, {pos:[], norm:[], uv:[], colors:[], idx:[],material})
    const b = batches.get(key)
    const matrix = new T.Matrix4().compose(vec(pos),new T.Quaternion().setFromEuler(new T.Euler(...rot)),vec(scale))
    geom.applyMatrix4(matrix)
    const p = geom.attributes.position, n=geom.attributes.normal, uv=geom.attributes.uv
    const base = b.pos.length/3
    for(let j=0;j<p.count;j++) {
      const x=p.getX(j), y=p.getY(j), z=p.getZ(j)
      b.pos.push(x,y,z); b.norm.push(n.getX(j),n.getY(j),n.getZ(j))
      b.uv.push(uv?.getX(j)??0,uv?.getY(j)??0)
      if(material===walnut) {
        const c=walnutColor(x,y)
        b.colors.push(c.r,c.g,c.b)
      }
    }
    const index=geom.index
    for(let j=0;j<(index?.count??p.count);j++) b.idx.push(base+(index?index.getX(j):j))
    geom.dispose()
  }
  function skin(rings, slices, sample, material, pos, rot) {
    const points=[], indices=[], uv=[]
    for(let i=0;i<=rings;i++) for(let j=0;j<=slices;j++) {
      const t=i/rings, a=j/slices*tau
      points.push(...sample(t,a)); uv.push(j/slices,t)
    }
    for(let i=0;i<rings;i++) for(let j=0;j<slices;j++) {
      const a=i*(slices+1)+j,b=a+1,c=a+slices+1,d=c+1
      indices.push(a,c,b,b,c,d)
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(points,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setIndex(indices);g.computeVertexNormals()
    // Smooth the shared longitudinal seam.
    const ns=g.attributes.normal
    for(let i=0;i<=rings;i++){
      const a=i*(slices+1),b=a+slices
      const v=new T.Vector3().fromBufferAttribute(ns,a).add(new T.Vector3().fromBufferAttribute(ns,b)).normalize()
      ns.setXYZ(a,v.x,v.y,v.z);ns.setXYZ(b,v.x,v.y,v.z)
    }
    add(g,material,pos,rot)
  }
  function egg(pos,scale,mat,rot=[0,0,0],segments=14) {
    add(new T.SphereGeometry(1,segments,10),mat,pos,rot,scale)
  }
  // Smooth tapered sweep with elliptical sections running along the local limb.
  function sweep(points,widths,depths,material,slices=12,subdivision=3,pos,rot) {
    const path=new T.CatmullRomCurve3(points.map(vec),false,'centripetal')
    const rows=(points.length-1)*subdivision
    const radii=new T.CatmullRomCurve3(widths.map((w,i)=>new T.Vector3(i/(widths.length-1),w,depths[i])),false,'catmullrom')
    skin(rows,slices,(t,a)=>{
      const p=path.getPoint(t), tangent=path.getTangent(t).normalize(), rr=radii.getPoint(t)
      let lateral=new T.Vector3().crossVectors(tangent,new T.Vector3(0,0,1))
      if(lateral.lengthSq()<1e-7) lateral.crossVectors(tangent,new T.Vector3(0,1,0))
      lateral.normalize()
      const normal=new T.Vector3().crossVectors(lateral,tangent).normalize()
      return p.addScaledVector(lateral,Math.max(.00004,rr.y)*Math.cos(a)).addScaledVector(normal,Math.max(.00004,rr.z)*Math.sin(a)).toArray()
    },material,pos,rot)
  }
  function wire(points,r,mat,sides=7,sub=3, pos, rot) {
    const path=new T.CatmullRomCurve3(points.map(vec))
    add(new T.TubeGeometry(path,(points.length-1)*sub,r,sides,false),mat,pos,rot)
  }
  // Narrow borders follow a single contiguous cross silhouette.
  const polygon=[
    [-.044,.614],[.044,.614],[.059,.59],[.050,.562],[.050,.294],[.332,.294],
    [.352,.306],[.374,.294],[.403,.294],[.428,.269],[.428,.214],[.403,.19],
    [.374,.19],[.352,.178],[.332,.19],[.050,.19],[.050,-.548],[.063,-.565],
    [.060,-.607],[.035,-.638],[0,-.666],[-.035,-.638],[-.060,-.607],[-.063,-.565],
    [-.050,-.548],[-.050,.19],[-.332,.19],[-.352,.178],[-.374,.19],[-.403,.19],
    [-.428,.214],[-.428,.269],[-.403,.294],[-.374,.294],[-.352,.306],[-.332,.294],
    [-.050,.294],[-.050,.562],[-.059,.59]
  ]
  const corners=polygon.map(([x,y])=>new T.Vector2(x,y))
  function outline(inset,z,height,mat) {
    const pts=corners.map((p,i)=>{
      const prev=corners[(i+corners.length-1)%corners.length],next=corners[(i+1)%corners.length]
      const n1=p.clone().sub(prev).normalize(), n2=next.clone().sub(p).normalize()
      const inward1=new T.Vector2(n1.y,-n1.x), inward2=new T.Vector2(n2.y,-n2.x)
      const b=inward1.clone().add(inward2).normalize()
      return p.clone().addScaledVector(b,inset/Math.max(.2,b.dot(inward1)))
    })
    const shape=new T.Shape(pts);shape.closePath()
    add(new T.ExtrudeGeometry(shape,{depth:height,bevelEnabled:true,bevelSegments:2,bevelSize:.0018,bevelThickness:.0018}),mat,[0,0,z])
  }
  outline(.001,-.038,.073,gold)
  outline(.007,.033,.005,bright)
  outline(.011,.039,.004,walnut)
  outline(.011,-.045,.005,walnut)
  // Longitudinal grain develops across the finely subdivided veneer.
  for(const sign of [-1,1]) {
    const z=sign===1?.0451:-.0471
    const rotation=sign===1?0:Math.PI
    add(new T.PlaneGeometry(.069,1.133,26,64),walnut,[0,-.001,z],[0,rotation,0])
    for(const x of [-.207,.207])
      add(new T.PlaneGeometry(.339,.067,70,12),walnut,[x,.242,z],[0,rotation,0])
  }
  // Openwork acanthus on finials and small granules in the terminals.
  for(const [cx,cy,r] of [[-.388,.242,Math.PI/2],[.388,.242,-Math.PI/2],[0,-.601,Math.PI]]) {
    for(const sign of [-1,1]){
      wire([[0,-.027,.05],[sign*.016,-.008,.051],[sign*.019,.008,.051],[sign*.012,.017,.052],[sign*.007,.011,.052],[sign*.013,.005,.052]],.0018,bright,7,2,[cx,cy,0],[0,0,r])
    }
    egg([cx,cy,.052],[.008,.01,.004],bright)
  }
  // Reverse engraving: Latin cross, rays and a beaded central roundel.
  add(new T.TorusGeometry(.035,.002,6,28),gold,[0,.242,-.048])
  wire([[-.019,.25,-.049],[.019,.25,-.049]],.002,gold)
  wire([[0,.267,-.049],[0,.216,-.049]],.002,gold)
  part='INRI titulus'
  const scroll=new T.Shape()
  scroll.moveTo(-.071,.392);scroll.quadraticCurveTo(0,.378,.071,.396)
  scroll.lineTo(.068,.447);scroll.quadraticCurveTo(0,.434,-.074,.448);scroll.closePath()
  add(new T.ExtrudeGeometry(scroll,{depth:.005,bevelEnabled:true,bevelSegments:2,bevelThickness:.0015,bevelSize:.0015}),gold,[0,0,.045])
  for(const [x,y] of [[-.064,.415],[.062,.417]]) egg([x,y,.053],[.003,.003,.0018],nail)
  // Engraved Roman capitals, generated from strokes for portable, font-free GLB.
  const I=[[[0,0],[.012,0]],[[.006,0],[.006,.023]],[[0,.023],[.012,.023]]]
  const glyphs=[I,[[[0,0],[0,.023],[.014,0],[.014,.023]]],[[[0,0],[0,.023],[.009,.023],[.015,.02],[.015,.015],[.01,.012],[0,.012]],[[.007,.012],[.016,0]]],I]
  glyphs.forEach((strokes,i)=>strokes.forEach(stroke=>{
    for(let j=1;j<stroke.length;j++) wire([stroke[j-1],stroke[j]].map(([x,y])=>[-.042+i*.023+x,.401+y,.053]),.00115,nail,5,1)
  }))
  // Body centerline. Torso profiles define pelvis, abdomen, rib cage, clavicles, neck.
  part='Corpus thorax and abdomen'
  const profiles=[
    [-.120,.001,.001,-.004,.080],[-.101,.049,.027,-.006,.085],[-.073,.064,.034,-.008,.092],
    [-.046,.055,.032,-.007,.097],[-.018,.044,.030,-.006,.101],[.009,.045,.032,-.005,.102],
    [.036,.053,.037,-.004,.101],[.073,.066,.039,-.003,.099],[.102,.076,.042,0,.097],
    [.129,.081,.043,.001,.095],[.151,.092,.036,.002,.090],[.167,.080,.028,.003,.089],
    [.177,.050,.024,.003,.088],[.185,.023,.019,.003,.09],[.205,.021,.023,.004,.092],[.217,.001,.001,.005,.092]
  ]
  const profCurve=new T.CatmullRomCurve3(profiles.map(p=>new T.Vector3(p[1],p[0],p[2])),false,'catmullrom')
  const centers=new T.CatmullRomCurve3(profiles.map(p=>new T.Vector3(p[3],p[0],p[4])),false,'catmullrom')
  function torsoPoint(t,a){
    const {x:width,y,z:depth}=profCurve.getPoint(t),center=centers.getPoint(t)
    const x=width*Math.cos(a), side=Math.abs(x),front=Math.max(0,Math.sin(a))**1.3
    // The lifted arms stretch the thorax. Shape broad planes first, then
    // add shallow ridges with softened edges and small left/right offsets.
    const handed=x<0?-1:1
    const chestBase=.103+.15*side+.002*handed
    let relief=.024*gaussian(side,y,.036,.127+.11*side+.004*handed,.033,.024)
    relief-=.009*gaussian(side,y,.038,chestBase,.033,.0065)
    relief-=.005*gaussian(x,y,0,.121,.0065,.032)
    relief+=.0027*gaussian(side,y,.040,.159-.12*side,.040,.007)
    // Costal margin curves toward the flank rather than repeating parallel bars.
    const costal=.057+.43*(side-.024)-3.2*(side-.044)**2
    relief+=.010*gaussian(side,y,.043,costal,.024,.008)
    relief-=.006*gaussian(side,y,.044,costal-.014,.023,.009)
    for(let k=0;k<3;k++){
      const ribY=.095-.014*k+.47*(side-.052)+.0018*handed
      relief+=.004*gaussian(side,y,.057-k*.004,ribY,.015,.0055)
    }
    // A continuous rectus mass with uneven shallow divisions and oblique flanks.
    relief+=.010*gaussian(side,y,.019,.027,.016,.056)
    relief-=.0041*gaussian(x,y,0,.024,.0055,.049)
    for(const [level,depth] of [[.049,.0045],[.018,.0034]]){
      relief-=depth*gaussian(side,y,.021,level+.12*(side-.02)+.0025*handed,.018,.005)
    }
    relief+=.006*gaussian(side,y,.040,.014-.28*(side-.038),.014,.038)
    relief-=.0035*gaussian(side,y,.032,.013+.25*(side-.03),.006,.041)
    relief-=.0019*gaussian(x,y,-.0005,-.013,.0048,.0055)
    return [center.x+x,y,center.z+Math.sin(a)*depth+front*relief]
  }
  // Build one continuous torso-to-wrist surface. The shoulder sockets are
  // openings in the ribcage grid; deltoid and upper-arm rings share their rim.
  const body=[], surface=[], tex=[]
  function vertex(p,u,v){const i=body.length/3;body.push(...p);tex.push(u,v);return i}
  const seam=(row,col)=>row*64+col%64
  const rowLo=42,rowHi=57,halfArc=10
  const armSections=[
    [.101,.153,.090,.0215,.0225],[.113,.155,.089,.0205,.021],
    [.130,.158,.087,.018,.020],[.151,.164,.083,.018,.020],
    [.177,.175,.080,.0175,.018],[.198,.184,.076,.0128,.0134],
    [.210,.188,.073,.0125,.012],[.228,.194,.071,.014,.014],
    [.249,.203,.069,.015,.013],[.273,.215,.066,.011,.0105],
    [.303,.225,.062,.0085,.008],[.324,.231,.061,.006,.005]]
  for(let i=0;i<=72;i++)for(let j=0;j<64;j++)
    vertex(torsoPoint(i/72,j/64*tau-Math.PI/2),j/64,i/72)
  for(let i=0;i<72;i++)for(let j=0;j<64;j++){
    if(i>=rowLo&&i<rowHi&&[16,48].some(c=>j>=c-halfArc&&j<c+halfArc)) continue
    const a=seam(i,j),b=seam(i,j+1),c=seam(i+1,j),d=seam(i+1,j+1)
    surface.push(a,c,b,b,c,d)
  }
  for(const s of [-1,1]){
    const mid=s===1?16:48,lo=mid-halfArc,hi=mid+halfArc
    const boundary=[]
    for(let i=rowLo;i<rowHi;i++) boundary.push(seam(i,lo))
    for(let j=lo;j<hi;j++) boundary.push(seam(rowHi,j))
    for(let i=rowHi;i>rowLo;i--) boundary.push(seam(i,hi))
    for(let j=hi;j>lo;j--) boundary.push(seam(rowLo,j))
    const angles=boundary.map(idx=>Math.atan2((body[3*idx+2]-.094)/.027,(body[3*idx+1]-.150)/.025))
    const paths=angles.map(angle=>{
      const ca=Math.cos(angle),sa=Math.sin(angle)
      return new T.CatmullRomCurve3(armSections.map(([x,y,z,ry,rz])=>{
        const anterior=Math.max(0,sa)
        const deltoid=.0064*Math.exp(-((x-.118)**2)/.00029)
        const biceps=.0051*Math.exp(-((x-.164)**2)/.00028)
        const tendon=.0013*Math.exp(-((x-.208)**2)/.00018)
        const forearm=.0023*Math.exp(-((x-.243)**2)/.00050)
        const contour=anterior**2*(deltoid*(.65+.35*ca)+biceps*(.8-.2*ca)+tendon*ca+forearm*(.7+.3*ca))
        return new T.Vector3(x*s,y+s*.004+ca*ry,z+sa*rz+contour)
      }),false,'centripetal')
    })
    let prev=boundary
    for(let ring=0;ring<=30;ring++){
      const next=paths.map((p,k)=>vertex(p.getPoint(ring/30).toArray(),k/paths.length,ring/30))
      for(let k=0;k<next.length;k++){
        const j=(k+1)%next.length
        surface.push(prev[k],prev[j],next[j],prev[k],next[j],next[k])
      }
      prev=next
    }
  }
  const anatomy=new T.BufferGeometry()
  const used=[...new Set(surface)],compact=new Map(used.map((n,i)=>[n,i]))
  anatomy.setAttribute('position',new T.Float32BufferAttribute(used.flatMap(i=>body.slice(i*3,i*3+3)),3))
  anatomy.setAttribute('uv',new T.Float32BufferAttribute(used.flatMap(i=>tex.slice(i*2,i*2+2)),2))
  anatomy.setIndex(surface.map(i=>compact.get(i)));anatomy.computeVertexNormals()
  add(anatomy,silver)
  part='Corpus arms and hands'
  for(const s of [-1,1]){
    const dy=s*.004
    const mirror=rows=>rows.map(([x,y,z])=>[x*s,y+dy,z])
    sweep(mirror([[.310,.228,.061],[.321,.231,.064],[.334,.234,.064],[.345,.237,.064],[.350,.238,.063]]),
      [.006,.010,.015,.014,.006],[.006,.006,.007,.006,.004],silver,14)
    for(let f=0;f<4;f++) {
      const sy=.246-.0065*f,len=[.023,.027,.024,.018][f]
      sweep(mirror([[.341,sy,.064],[.348,sy+.002,.065],[.349+len*.55,sy+.003,.065],[.349+len,sy+.003,.060],[.35+len,sy+.003,.06]]),
       [.0036,.0034,.0028,.0021,.0002],[.003,.003,.0026,.0019,.0002],silver,8,2)
    }
    sweep(mirror([[.332,.241,.066],[.338,.250,.068],[.345,.257,.069],[.350,.26,.068]]),[.004,.004,.003,.0005],[.004,.003,.0028,.0005],silver,8)
    egg([s*.336,.235+dy,.072],[.0048,.0048,.0023],nail)
  }
  part='Corpus bent legs and feet'
  for(const s of [-1,1]){
    const left=s===-1
    const x=left?.008:-.005
    const z=left?.09:.113
    sweep([[s*.031-.005,-.080,.09],[s*.036-.006,-.12,.091],[s*.044-.006,-.161,.098],[s*.048-.006,-.198,.105],[s*.041-.006,-.236,.116],[s*.037-.006,-.261,.122],[s*.033-.006,-.276,.117],[s*.030-.006,-.304,.108],[s*.023-.006,-.337,.097],[s*.014-.006,-.375,z],[x,-.406,z],[x,-.427,z+.006]],
      [.022,.032,.031,.023,.019,.018,.014,.017,.015,.010,.008,.008],
      [.022,.035,.032,.025,.022,.020,.017,.020,.016,.010,.009,.007],silver,19)
    sweep([[x,-.409,z],[x,-.426,z+.011],[x-.003,-.437,z+.018],[x-.005,-.448,z+.023],[x-.006,-.456,z+.022]],
      [.007,.009,.012,.014,.01],[.007,.009,.009,.008,.005],silver,14)
    for(let k=0;k<5;k++)egg([x-.015+k*.0043,-.455+.0014*k,z+.024],[.0029-.00018*k,.006-.0005*k,.0035],silver)
  }
  egg([-.006,-.443,.14],[.0045,.0045,.0028],nail)
  part='Perizoma folded wrap'
  function clothPoint(t,a){
    const side=Math.cos(a),front=Math.sin(a),face=Math.max(0,front)
    const low=-.130+.018*side-.028*face**3+.006*Math.sin(3*a+.4)
    const high=-.055-.015*side+.004*Math.sin(2*a)
    const y=low+(high-low)*t
    const pleat=t*(2.85+.55*side)+.66*side-.24*Math.cos(2*a)
    const trough=Math.sin(pleat*Math.PI*2)
    const fold=.0026*trough+.0012*Math.cos(13*a-3*t)+(1-t)*.0028*Math.cos(5*a+.9*t)
    const edge=(1-t)*.004+.003*Math.sin(t*Math.PI)
    return [-.006+(.066+fold+edge)*side,y,.092+(.043+fold+edge)*front]
  }
  skin(28,72,clothPoint,linen)
  // Narrow turned selvage casts a shadow along the irregular lower edge.
  wire(Array.from({length:81},(_,k)=>clothPoint(.006,k*tau/80)),.0014,linen,6,1)
  for(let j=0;j<2;j++) {
    sweep([[-.060,-.059,.106],[-.065,-.078,.103],[-.07-j*.008,-.10,.106],[-.067-j*.012,-.132,.108],[-.08+j*.006,-.159+j*.018,.106]],
      [.009,.011,.010,.008,.0003],[.004,.005,.004,.004,.0002],linen,10)
  }
  part='Corpus bowed face'
  const headPos=[.008,.231,.110],headRot=[.29,-.16,-.29]
  // Fine continuous face map: brow ridges, hollow orbits, malar bones,
  // nasal bridge, alae, philtrum, parted lip line, chin and jaw.
  const faceProfiles=[[0,-.045,.010],[.018,-.040,.021],[.028,-.029,.029],[.033,-.012,.031],[.037,.009,.032],[.038,.027,.031],[.032,.042,.027],[.017,.051,.017],[.0001,.054,.0001]]
  const cranium=new T.CatmullRomCurve3(faceProfiles.map(v=>vec(v)),false,'catmullrom')
  skin(69,66,(t,a)=>{
    const p=cranium.getPoint(t),x=p.x*Math.cos(a),y=p.y,side=Math.abs(x)
    let relief=.004*gaussian(side,y,.017,.013,.012,.004)-.005*gaussian(side,y,.016,.005,.009,.004)
    relief+=.0045*gaussian(side,y,.022,-.003,.009,.007)
    relief+=.008*gaussian(x,y,0,.001,.005,.016)+.009*gaussian(x,y,0,-.008,.006,.005)
    relief+=.004*gaussian(side,y,.006,-.009,.004,.003)-.0019*gaussian(side,y,.005,-.011,.002,.002)
    relief+=.002*gaussian(side,y,.005,-.02,.009,.0025)+.0022*gaussian(x,y,0,-.024,.011,.002)
    relief+=.003*gaussian(x,y,0,-.032,.012,.006)
    return [x,y,p.z*Math.sin(a)+Math.max(0,Math.sin(a))**2*relief]
  },silver,headPos,headRot)
  const faceAdd=(points,w,d,mat,sides=8)=>sweep(points,w,d,mat,sides,3,headPos,headRot)
  for(const s of [-1,1]){
    faceAdd([[s*.006,.007,.0308],[s*.013,.005,.031],[s*.021,.005,.0275],[s*.026,.007,.023]],
      [.0003,.001,.00085,.0002],[.0003,.001,.0008,.0002],charcoal)
    faceAdd([[s*.005,.014,.034],[s*.014,.016,.032],[s*.023,.015,.028],[s*.028,.012,.023]],
      [.0004,.0018,.0015,.0003],[.0004,.0012,.0008,.0003],charcoal)
  }
  // Hair cap follows the skull; center-parted locks sweep past the ears and down the neck.
  part='Corpus hair beard and crown'
  // Sample the actual jaw and cranium profile by height so the hairline
  // follows the forehead, including the silver highest point on the crown.
  function sectionAt(y){
    let lo=0,hi=1
    for(let i=0;i<13;i++){
      const mid=(lo+hi)*.5
      if(cranium.getPoint(mid).y<y)lo=mid;else hi=mid
    }
    return cranium.getPoint((lo+hi)*.5)
  }
  skin(38,76,(t,a)=>{
    const front=Math.max(0,Math.sin(a))
    const bottom=-.038+.069*front**2-.004*front**18
    const y=bottom+(.054-bottom)*t
    const p=sectionAt(y), fall=Math.sqrt(Math.max(.00001,1-t))
    const ridge=.0024+.0011*Math.cos(17*a+3*Math.sin(a)*t+1.3*Math.sin(7*t+a))
    return [(p.x+ridge*fall)*Math.cos(a),y+.0055*t*t,
      (p.z+(.0032+ridge)*fall)*Math.sin(a)]
  },charcoal,headPos,headRot)
  for(const s of [-1,1])for(let i=0;i<8;i++){
    const u=i/7,phase=2.5*i+s
    const rootY=.052+.004*Math.cos(phase)
    const wave=.003*Math.sin(phase)
    faceAdd([[s*.002,rootY,.014-.030*u],
      [s*(.012+.002*u),.052-.005*u,.019-.03*u],
      [s*(.026+.005*u),.044,.021-.033*u],
      [s*(.032+.005*u),.025,.022-.036*u],
      [s*(.035+.005*u),.009,.016-.036*u],
      [s*(.034+.006*u+wave),-.012,.015-.037*u],
      [s*(.038+.004*u-wave),-.029,.016-.033*u],
      [s*(.034+.009*u+wave),-.046-.006*Math.sin(phase),.011-.034*u]],
      [.001,.004,.0046,.0037,.0048,.004,.005,.0002],
      [.001,.0028,.0037,.0032,.0037,.0034,.0041,.0002],charcoal,10)
  }
  // One sculpted beard with an irregular cheek line and cleft at the chin.
  skin(25,70,(t,a)=>{
    const f=Math.max(0,Math.sin(a)),s=Math.cos(a)
    const top=-.006-.019*f**4+.0014*Math.cos(5*a)
    const y=-.044+(top+.044)*t
    const p=sectionAt(y)
    const fur=.0014*Math.cos(18*a+1.1*Math.sin(6*t+5*a))+.0007*Math.cos(29*a-2.1*t)
    const coverage=(1-t*.70)*(.0028+.003*f)+fur
    return [(p.x+coverage)*s, y-(1-t)**2*(.006+.003*Math.abs(s)),
      (p.z+coverage+.002*f)*Math.sin(a)]
  },charcoal,headPos,headRot)
  for(const s of [-1,1])faceAdd([[s*.001,-.014,.035],[s*.007,-.015,.033],[s*.013,-.018,.030],[s*.016,-.022,.028]],[.0004,.0024,.002,.0003],[.0004,.0017,.0015,.0003],charcoal)
  for(let k=0;k<2;k++){
    const points=[]
    for(let j=0;j<=56;j++) {
      const a=tau*j/56, twist=k*Math.PI+9*a
      points.push([(.043+.0018*Math.cos(twist))*Math.cos(a),.023+.004*Math.cos(a+.5)+.0023*Math.sin(twist),(.036+.0018*Math.cos(twist))*Math.sin(a)])
    }
    wire(points,.0017,nail,6,1,headPos,headRot)
  }
  for(let j=0;j<13;j++){
    const a=tau*j/13, h=.022+.004*Math.cos(a+.5)
    faceAdd([[.043*Math.cos(a),h,.036*Math.sin(a)],[.045*Math.cos(a+.035),h+.002,.038*Math.sin(a+.035)],[.047*Math.cos(a+.07),h+.007,.040*Math.sin(a+.07)]],[.0012,.001,.0001],[.0012,.001,.0001],nail,6)
  }
  part='Suspension eye'
  add(new T.TorusGeometry(.032,.0058,9,24),gold,[0,.639,0])
  for(const [name,b] of batches){
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(b.pos,3))
    geo.setAttribute('normal',new T.Float32BufferAttribute(b.norm,3))
    geo.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2))
    if(b.colors.length) geo.setAttribute('color',new T.Float32BufferAttribute(b.colors,3))
    geo.setIndex(b.idx);geo.computeBoundingBox()
    const mesh=new T.Mesh(geo,b.material)
    mesh.name=name;group.add(mesh)
  }
  return group
}

