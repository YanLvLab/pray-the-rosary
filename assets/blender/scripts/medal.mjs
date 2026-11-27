/**
 * Original sculpted Marian centerpiece, expressed in thousandths of a scene unit.
 * The relief is formed by solid struck profiles, a sculpted head and draped
 * surfaces. The closed eyelids follow the evaluated surface of the cheeks.
 */
export function buildMedal(T) {
  const root = new T.Group();
  root.name = 'central-medal';
  const matte = (name, color, metalness, roughness) => {
    const material = new T.MeshStandardMaterial({name, color, metalness, roughness, vertexColors:true, side:T.DoubleSide});
    return material;
  };
  const bronze = matte('Medal • antique gilded bronze',0x7e603f,.85,.44);
  const lip = matte('Medal • burnished rim',0xc39d64,.89,.33);
  const gold = matte('Medal • satin relief',0xb69a70,.77,.47);
  const recessed = matte('Medal • oxidised recess',0x514939,.63,.59);
  const cloth = matte('Medal • brushed mantle',0xa0845d,.80,.49);
  const buckets = new Map();
  let part = 'Strike';
  const ident = new T.Matrix4();
  const matrix = (position=[0,0,0],scale=[1,1,1],rotate=[0,0,0]) => new T.Matrix4().compose(
    new T.Vector3(...position),new T.Quaternion().setFromEuler(new T.Euler(...rotate)),new T.Vector3(...scale)
  );
  function add(geo, mat, transform=ident) {
    geo.applyMatrix4(transform);
    const key=part+' / '+mat.name;
    if(!buckets.has(key)) buckets.set(key,{mat,positions:[],normals:[],colors:[],uv:[],indices:[]});
    const out=buckets.get(key);
    const p=geo.getAttribute('position'), n=geo.getAttribute('normal'), uv=geo.getAttribute('uv');
    const start=out.positions.length/3;
    for(let i=0;i<p.count;i++){
      out.positions.push(p.getX(i)*.001,p.getY(i)*.001,p.getZ(i)*.001);
      out.normals.push(n.getX(i),n.getY(i),n.getZ(i));
      // Oxide persists on the protected faces of the strike and in cloth troughs.
      // Store the effect on the metal itself so it remains fixed when the medal turns.
      const x=p.getX(i), y=p.getY(i), z=p.getZ(i), facing=n.getZ(i);
      let wear=.90+.035*Math.sin(.025*x+.036*y)*Math.cos(.051*y-.017*z);
      if(part==='Field'){
        const hood=Math.hypot((x+8)/86,(y-66)/104);
        const mantle=Math.hypot((x+2)/145,(y+66)/108);
        const silhouette=Math.min(hood,mantle);
        wear=.88-.41*Math.exp(-Math.max(0,silhouette-.78)*4.2)
          +.05*Math.sin(x*.047+Math.sin(y*.06))*Math.sin(y*.033+x*.024);
      } else if(part==='Veil'||part==='Tunic'||part==='Hands and sleeves') {
        wear-= .22*Math.min(1,Math.max(0,(84-z)/38))+.12*(1-Math.abs(facing));
      } else if(part==='Portrait') {
        wear-= .15*Math.max(0,1-Math.max(0,facing))+.09*Math.exp(-Math.abs(y-35)/8);
      }
      out.colors.push(wear,wear*(.96+.04*wear),wear*(.93+.07*wear));
      out.uv.push(uv?.getX(i)??0,uv?.getY(i)??0);
    }
    const indices=geo.getIndex();
    for(let i=0;i<(indices?.count??p.count);i++) out.indices.push(start+(indices?.getX(i)??i));
    geo.dispose();
  }
  function grid(nu,nv,point,flip=false){
    const pos=[],uv=[],ix=[];
    for(let j=0;j<=nv;j++) for(let i=0;i<=nu;i++){
      pos.push(...point(i/nu,j/nv));uv.push(i/nu,j/nv);
    }
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){
      const a=j*(nu+1)+i,b=a+1,c=a+nu+1,d=c+1;
      if(flip) ix.push(a,c,b,b,c,d); else ix.push(a,b,c,b,d,c);
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g;
  }
  function curve(points,closed=false){return new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)),closed,'centripetal');}
  function wire(points,r,mat,segments=20,closed=false,transform=ident,sides=6){
    add(new T.TubeGeometry(curve(points,closed),segments,r,sides,closed),mat,transform);
  }
  function bead(pos,scale,mat,transform=ident){
    add(new T.SphereGeometry(1,10,7),mat,transform.clone().multiply(matrix(pos,scale)));
  }
  const tau=Math.PI*2;
  function oval(cx,cy,rx,ry,z,r,mat,segments=88) {
    const points=Array.from({length:24},(_,i)=>[cx+rx*Math.cos(tau*i/24),cy+ry*Math.sin(tau*i/24),z]);
    wire(points,r,mat,segments,true);
  }
  function profile(t, rows){
    const value=t*(rows.length-1), i=Math.min(Math.floor(value),rows.length-2);
    return rows[i].map((n,k)=>T.MathUtils.lerp(n,rows[i+1][k],value-i));
  }
  const struck=(rows,mat)=>add(grid(96,rows.length-1,(u,v)=>{
    const [r,z]=profile(v,rows); return [245*r*Math.cos(tau*u),286*r*Math.sin(tau*u),z];
  }),mat);
  struck([[.0001,-23],[.8,-23],[.93,-26],[.982,-23],[1,-16],[1,13],[.987,22],[.966,28],[.924,31],[.87,24],[.83,24],[.805,32],[.76,29],[.0001,29]],bronze);
  part='Field';
  add(grid(72,22,(u,v)=>{
    const r=.0001+.7999*v;
    return [245*r*Math.cos(tau*u),286*r*Math.sin(tau*u),30+2*v**14];
  },true),recessed);
  part='Strike';
  oval(0,0,240,280,23,3.4,lip); oval(0,0,201,236,34,3.5,lip);
  oval(0,0,195,229,31,1.8,bronze);oval(0,0,231,270,-26,3,lip);
  // Hand-chased running leaves alternate over a rope border.
  part='Border chasing';
  const rotateAround=(x,y,a,dx,dy,z)=>[x+dx*Math.cos(a)-dy*Math.sin(a),y+dx*Math.sin(a)+dy*Math.cos(a),z];
  for(let i=0;i<56;i++){
    const a=tau*i/56,x=221*Math.cos(a),y=258*Math.sin(a),angle=Math.atan2(258*Math.cos(a),-221*Math.sin(a));
    const knot=[[-8,0,30],[-5,3.7,33],[0,4.5,35],[6,2.7,33],[9,0,30],[3,-2,33],[-4,-2,32],[-8,0,30]];
    wire(knot.map(([dx,dy,z])=>rotateAround(x,y,angle,dx,dy,z)),1.7,lip,12);
    if(i%2===0)bead([207*Math.cos(a),241*Math.sin(a),32],[2.9,2.9,2.3],lip);
  }
  part='Bails';
  for(const [x,y] of [[-165,245],[165,245],[0,-311]]){
    oval(x,y,29,30,0,7,lip,36);
    const vx=x*.90,vy=y*.89;
    bead([vx,vy,0],[13,16,12],bronze);
  }
  // Halo is recessed behind the figure; chased rays terminate under the hood.
  part='Nimbus';
  oval(-8,85,82,83,34,3.4,gold,72);
  oval(-8,85,88,89,33,1.7,lip,72);
  for(let i=0;i<29;i++){
    const a=tau*i/29;const c=Math.cos(a),s=Math.sin(a);
    wire([[-8+66*c,85+67*s,32],[-8+73*c,85+74*s,34],[-8+79*c,85+80*s,33]],1.3,gold,4);
  }
  // Truncated bust follows the arc of a struck portrait, with pleats in the surface.
  part='Tunic';
  add(grid(44,40,(u,v)=>{
    const xUnit=u*2-1, seam=Math.abs(xUnit);
    const width=51+100*Math.sin(v*Math.PI*.70);
    const x=width*xUnit;
    const y=27-203*v + (20+42*v)*seam**2 - 16*(1-v)*seam;
    const folds=6*Math.sin(xUnit*25-v*5)+3*Math.cos(xUnit*39+6*v);
    return [x,y,38+Math.sin(Math.PI*u)*(28+16*(1-v))+folds*Math.sin(Math.PI*u)*Math.sin(Math.PI*v)];
  },true),cloth);
  // Distinct neck with a tapered, gently skewed transition into the tunic.
  add(grid(24,12,(u,v)=>{
    const a=tau*u,r=17+5*v, y=-2+43*v;
    return [-5+v*4+Math.sin(a)*r,y,61+Math.cos(a)*r*.81];
  }),gold);
  const head=matrix([-6,66,67],[.92,1.04,.91],[.22,-.20,-.12]);
  const shapeRows=[
    [1,2,4], [15,16,9], [27,22,7], [33,25,3], [38,28,0], [39,28,-1], [39,28,-1],
    [38,28,0],[35,27,1],[29,23,1],[18,17,1],[1,2,0]
  ];
  const gauss=(x,y,cx,cy,wx,wy)=>Math.exp(-(((x-cx)/wx)**2+((y-cy)/wy)**2));
  function contour(y){return profile(Math.min(1,Math.max(0,(y+54)/115)),shapeRows);}
  function facialDetail(x,y){
    let z=10*gauss(x,y,0,2,6.4,20)+7.6*gauss(x,y,0,-6.3,5.4,6.4);
    for(const side of [-1,1]){
      z+=4*gauss(x,y,side*5,-6,4,4);
      z+=3.3*gauss(x,y,side*17,15,14,6);
      z-=2.8*gauss(x,y,side*16,7,11,5.5);
      z+=4.1*gauss(x,y,side*24,-3,12,12);
      z+=2.6*gauss(x,y,side*3.8,-18,4.8,2.3);
    }
    return z+2.7*gauss(x,y,0,-22.8,8,2.6)+3.7*gauss(x,y,0,-37,14,8);
  }
  function front(x,y){
    const [rx,rz,shift]=contour(y),c=Math.sqrt(Math.max(0,1-(x/rx)**2));
    return shift+rz*c+facialDetail(x,y)*c*c;
  }
  part='Portrait';
  add(grid(68,44,(u,v)=>{
    const a=tau*u,y=v*115-54,[rx,rz,shift]=contour(y);
    const x=rx*Math.sin(a), c=Math.cos(a);
    return [x,y,rz*c+shift+(c>0?facialDetail(x,y)*c*c:0)];
  }),gold,head);
  for(const side of [-1,1]){
    const eyelid=[[7,7],[12,5.9],[18,5.2],[23,6.1],[27,7.8]];
    wire(eyelid.map(([px,y])=>[side*px,y,front(side*px,y)+.14]),.56,bronze,12,false,head);
    wire(eyelid.slice(0,-1).map(([px,ey])=>{const y=ey+2;return [side*px,y,front(side*px,y)+.4]}),1.05,gold,12,false,head);
    wire([[7,15],[13,17.6],[20,18.1],[27,16],[29,14.5]].map(([px,y])=>[side*px,y,front(side*px,y)+.5]),1.05,bronze,12,false,head);
    bead([side*4.8,-7.7,front(side*4.8,-7.7)],[1.6,.9,.6],recessed,head);
  }
  wire([[-9,-20.6],[-5,-19.7],[0,-20.5],[5,-20],[9,-20.6]].map(([x,y])=>[x,y,front(x,y)+.3]),.66,recessed,12,false,head);
  // Each half of the veil is a broad folded sheet, with raised rolled hems.
  part='Veil';
  for(const s of [-1,1]){
    const mid=-6,sidePoints=(a)=>a.map(([x,y,z])=>[mid+s*x,y,z]);
    const inner=curve(sidePoints([[0,127,87],[21,120,97],[35,103,99],[41,78,89],[43,52,83],[37,27,82],[31,9,88],[37,-15,93],[58,-59,88],[67,-107,79],[55,-161,64]]));
    const outer=curve(sidePoints([[0,151,55],[35,143,55],[57,123,54],[70,94,52],[75,59,50],[88,30,46],[104,6,43],[129,-29,41],[150,-66,37],[139,-120,38],[101,-159,43]]));
    function fabric(u,v){
      const i=inner.getPoint(v),o=outer.getPoint(v),p=i.clone().lerp(o,u);
      const wave=Math.sin(Math.PI*u),drape=4+10*v;
      p.z+=wave*(12+drape*Math.sin(u*15+v*5)+3*Math.sin(25*u-v*6));
      return p;
    }
    add(grid(22,44,(u,v)=>fabric(u,v).toArray(),s>0),cloth);
    for(const [u,r,m] of [[.014,2.8,lip],[.059,1.15,bronze],[.986,2.3,gold]]){
      wire(Array.from({length:31},(_,i)=>fabric(u,i/30).toArray()),r,m,46);
    }
  }
  // Prayerful joined hands with tapered overlapping digits and gathered sleeves.
  part='Hands and sleeves';
  for(const s of [-1,1]){
    const mirror=(x,y,z)=>[s*x,y,z+(s===-1?1.2:0)];
    const limb=curve([[76,-91,58],[66,-89,66],[44,-75,75],[28,-58,79],[20,-48,81]].map(p=>mirror(...p)));
    add(grid(20,18,(u,v)=>{
      const p=limb.getPoint(v),t=limb.getTangent(v),a=tau*u,r=16-v*6+2*Math.cos(v*22);
      return [p.x-Math.sin(a)*t.y*r,p.y+Math.sin(a)*t.x*r,p.z+Math.cos(a)*r*.84];
    }),cloth);
    bead(mirror(16,-42,82),[10,17,6.8],gold);
    for(let f=0;f<4;f++){
      const base=9.5+f*3.4,tip=-8-f*2.9;
      const fingers=curve([[base,-40,87],[base-1.2,-30,89],[base-3,-21,89],[base-5,tip,86]].map(p=>mirror(...p)));
      add(grid(10,12,(u,v)=>{const p=fingers.getPoint(v),a=tau*u,r=(2.25-.6*v)*Math.min(1,Math.sin((1-v)*Math.PI/2)*8);return[p.x+Math.sin(a)*r,p.y,p.z+Math.cos(a)*r*.8]}),gold);
    }
    wire([[23,-47,85],[19,-44,90],[14,-36,92],[11,-29,90]].map(p=>mirror(...p)),2.75,gold,10);
  }
  // Reverse: a Marian M with a cross above and paired laurel sprays.
  part='Reverse device';
  oval(0,0,202,236,-24,2.5,bronze,84);
  wire([[-68,-68,-26],[-64,-64,-28],[-60,52,-28],[-9,-21,-30],[3,-36,-30],[58,53,-28],[63,-64,-28],[70,-68,-26]],4.6,gold,32);
  wire([[0,35,-26],[0,68,-29],[0,111,-27]],3.7,gold,8);wire([[-23,84,-27],[0,84,-29],[23,84,-27]],3.7,gold,8);
  for(const s of [-1,1]){
    const sc=curve([[17,-171,-25],[71,-138,-26],[110,-92,-26],[137,-18,-26],[146,45,-25]].map(([x,y,z])=>[s*x,y,z]));
    add(new T.TubeGeometry(sc,30,2.5,6,false),gold);
    for(let i=1;i<11;i++){
      const p=sc.getPoint(i/12),dir=(i%2?1:-1)*s;
      add(grid(10,8,(u,v)=>{
        const a=tau*u,bulge=Math.sin(v*Math.PI);
        return [p.x+dir*22*v+Math.cos(a)*bulge*5,p.y+22*v,p.z-1+Math.sin(a)*bulge*3];
      }),gold);
    }
  }
  for(const [name,out] of buckets){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(out.positions,3));
    g.setAttribute('normal',new T.Float32BufferAttribute(out.normals,3));
    g.setAttribute('color',new T.Float32BufferAttribute(out.colors,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(out.uv,2));g.setIndex(out.indices);
    const mesh=new T.Mesh(g,out.mat);mesh.name=name;root.add(mesh);
  }
  return root;
}
