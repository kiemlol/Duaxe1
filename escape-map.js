// Âm Viện • two circulation wings and two cross-wards around the original
// Khoa Nội / Khu lưu trữ. No new asset fetches: keep the Blender envelope's
// tiled finishes, apparatus and plumbing. Replace the outer wall *geometry*
// (not just its collision) and reuse those finishes on the new perimeter.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {enamel,sign} from './floor2.js'
import {navigation} from './escape-navigation.js'

const {abs,sin,cos,PI,hypot}=Math
const bounds=[-11.08,11.08,-27.98,3.98]
const rect=(x,z,w,d)=>[x-w/2,x+w/2,z-d/2,z+d/2]
const distance=(a,b)=>hypot(a.x-b.x,a.z-b.z)

// Match art/models.py's projected UVs, including Blender -> glTF axis change.
// A 22 m wall must carry several metres of plaster tiles, not a stretched stain.
function uv(g,scale){
 const {position:p,normal:n,uv:st}=g.attributes
 for(let i=0;i<p.count;i++){
  const u=abs(n.getX(i))>.7?-p.getZ(i):p.getX(i)
  const v=abs(n.getY(i))>.7?-p.getZ(i):p.getY(i)
  st.setXY(i,u/scale,1-v/scale)
 }
 return g
}
function block(x,y,z,w,h,d){return new T.BoxGeometry(w,h,d).translate(x,y,z)}
function extendShell(ward){
 const finish={}
 ward.traverse(o=>{
  if(!o.isMesh)return
  const key=o.material.name
  finish[key]=o.material
  if(key==='wall')o.visible=false
  if(key==='roof'||key==='floor'){
   o.geometry=uv(block(0,key==='roof'?3.46:-.06,-12,22.55,.12,32.36),4)
  }
  if(key==='steel'||key==='iron'){
   // Old window grilles are separate islands, all vertices beyond |X|=6.
   // Clone so nothing writes into shared model or spirit buffers.
   const g=o.geometry.clone(),p=g.attributes.position,idx=g.index.array,keep=[]
   for(let i=0;i<idx.length;i+=3){
    if(abs(p.getX(idx[i]))<6)keep.push(idx[i],idx[i+1],idx[i+2])
   }
   g.setIndex(keep);o.geometry=g
  }
 })
 return finish
}

// Bake fixed architectural details by finish. No mesh per privacy fold, hinge,
// curtain ring or bench rail; no additional realtime shadow-casting lamps.
function batch(group){
 const batches=new Map()
 function add(material,g){
  if(!batches.has(material))batches.set(material,[])
  batches.get(material).push(g)
 }
 function box(m,x,y,z,w,h,d){
  let g=block(x,y,z,w,h,d)
  if(m.map)g=uv(g,m.name==='wall'?3.4:1.6)
  add(m,g)
 }
 function pipe(m,x,y,z,r,l,axis='y'){
  const g=new T.CylinderGeometry(r,r,l,8)
  if(axis==='z')g.rotateX(PI/2)
  if(axis==='x')g.rotateZ(PI/2)
  add(m,g.translate(x,y,z))
 }
 function face(m,x,y,z,w,h,yaw=0,pitch=0){
  add(m,new T.PlaneGeometry(w,h).rotateX(pitch).rotateY(yaw).translate(x,y,z))
 }
 function finish(){
  for(const [m,parts] of batches){
   const mesh=new T.Mesh(mergeGeometries(parts),m)
   mesh.name='Khoa nối • '+(m.name||'Chi tiết')
   group.add(mesh)
  }
  batches.clear()
 }
 return {add,box,pipe,face,finish}
}

// Ribbed privacy cloth hung from a short trolley rail. Its lower hem and folds
// are real double-sided geometry. A continuous physical footprint covers both
// the hanging cloth and the feet of the frame.
function curtain(x,z){
 const g=new T.PlaneGeometry(1.62,2.18,96,6),p=g.attributes.position
 for(let i=0;i<p.count;i++){
  const u=p.getX(i),v=p.getY(i),fall=(1.09-v)/2.18
  const wave=sin(52*u+.6*sin(12*u)+fall*.55)
  p.setXYZ(i,x+u,1.325+v+fall*.027*sin(u*27),z+(.051+.017*fall)*wave+.017*sin(9*u))
 }
 g.computeVertexNormals()
 return g
}

// Water-stained panes around the new perimeter. These are the only emissive
// surfaces whose tint follows daylight via the original lightShift controls.
function rain(){
 return enamel(384,224,(c,w,h)=>{
  let seed=8173
  const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  const g=c.createLinearGradient(0,0,0,h)
  g.addColorStop(0,'#4d6267');g.addColorStop(.47,'#a8b5b4');g.addColorStop(1,'#293d40')
  c.fillStyle=g;c.fillRect(0,0,w,h)
  c.fillStyle='#102b36aa'
  for(let i=0;i<31;i++){
   const x=rnd()*w,y=h*(.43+rnd()*.48)
   c.fillRect(x,y,rnd()*42+6,h-y)
  }
  c.strokeStyle='#142125ba'; c.lineCap='round'
  function branch(x,y,angle,size){
   const endX=x+cos(angle)*size,endY=y+sin(angle)*size
   c.lineWidth=Math.max(.9,size*.057)
   c.beginPath();c.moveTo(x,y);c.lineTo(endX,endY);c.stroke()
   if(size<12)return
   branch(endX,endY,angle-.16-rnd()*.45,size*.65)
   branch(endX,endY,angle+.08+rnd()*.58,size*.72)
  }
  branch(323,252,-2.14,94);branch(-7,43,.3,84)
  for(let i=0;i<350;i++){
   c.fillStyle=i%3?'#d3fff429':'#19252736'
   c.fillRect(w*rnd(),h*rnd(),rnd()*1.8,rnd()**3*68)
  }
 })
}

function evacuation(){
 return enamel(624,400,(c,w,h)=>{
  c.fillStyle='#c7b891';c.fillRect(0,0,w,h)
  c.fillStyle='#403228';c.font='bold 35px sans-serif'
  c.fillText('SƠ ĐỒ CHUYỂN BỆNH',312,37,566)
  c.lineWidth=8;c.strokeStyle='#6d352d';c.strokeRect(154,73,316,252)
  for(const x of [205,334])for(const y of [98,170,242]){
   c.fillStyle='#5e6b60';c.fillRect(x,y,85,58)
  }
  c.strokeStyle='#553429';c.lineWidth=5
  c.beginPath();c.moveTo(312,76);c.lineTo(312,322);c.stroke()
  for(const y of [127,199,271]){
   c.strokeStyle='#cfaf76';c.lineWidth=15;c.beginPath();c.moveTo(201,y);c.lineTo(423,y);c.stroke()
   c.strokeStyle='#6d352d';c.lineWidth=4;c.beginPath();c.moveTo(154,y);c.lineTo(470,y);c.stroke()
  }
  c.fillStyle='#3c3329';c.font='bold 24px sans-serif'
  c.fillText('A',101,203); c.fillText('B',524,203); c.fillText('TRỰC ĐÊM',312,365)
 })
}

export function buildEscape({scene,models,ward,solids,upper,windowGlow}){
 const {wall,steel,iron}=extendShell(ward)
 const group=new T.Group();group.name='Lối thoát • Hai cánh nối';scene.add(group)
 const kit=batch(group),{box,pipe,face}=kit
 const common=[],opaque=[],fixtures=[]
 const fixed=(x,z,w,d,tall=true)=>{
  const r=rect(x,z,w,d);common.push(r);if(tall)opaque.push(r)
 }
 const paint=color=>new T.MeshStandardMaterial({color,roughness:.75})
 const mint=paint(0x406e68),ochre=paint(0x967143),wine=paint(0x742e24)
 const luminous=new T.MeshBasicMaterial({color:0x94c6c4})
 const amber=new T.MeshBasicMaterial({color:0xe4a45c})
 const glass=paint(0x849995)
 const cloth=models.getObjectByName('Screen').children.find(o=>o.material?.name==='gown')?.material.clone()||paint(0xd4caba)
 cloth.side=T.DoubleSide;cloth.color.set(0xa6b7a9);cloth.name='Rèm bệnh'
 const pane=new T.MeshBasicMaterial({map:rain(),transparent:true,opacity:.8})
 const enamelMat=map=>new T.MeshBasicMaterial({map})
 const wayA=enamelMat(sign('A   ·   HỘ LÝ','#163b39','#d0e5cd'))
 const wayB=enamelMat(sign('B   ·   HẬU CẦN','#5d3025','#eed4a5'))
 const wardWay=enamelMat(sign('KHU BỆNH','#293d3d','#e9dfbd'))
 const duty=enamelMat(sign('TRỰC ĐÊM','#4f2723','#ffdda3'))
 const lift=enamelMat(sign('THANG MÁY','#1c3a3c','#b6e2d6'))
 const plan=enamelMat(evacuation())
 const shade=enamelMat(enamel(128,128,c=>{
  const g=c.createRadialGradient(64,64,0,64,64,64)
  g.addColorStop(0,'#091010ed');g.addColorStop(1,'#04070800')
  c.fillStyle=g;c.fillRect(0,0,128,128)
 }))
 shade.transparent=true;shade.depthWrite=false
 const under=(x,z,w,d)=>face(shade,x,.011,z,w,d,0,-PI/2)
 function asset(name,x,z,yaw,w,d){
  const o=models.getObjectByName(name)
  o.traverse(node=>{
   if(!node.isMesh)return
   const g=node.geometry.clone().rotateY(yaw).translate(x,0,z)
   kit.add(node.material,g)
  })
  if(!w)return
  fixed(x,z,w,d,name!=='Bed')
  fixtures.push({name,x,z,yaw})
  under(x,z,w*1.58,d*1.58)
 }

 // Rebuild the six original rooms' enclosing walls. The opening on the
 // hall side is unchanged; the opposite wall gains a matching steel portal.
 for(const s of [-1,1]){
  const way=s<0?wayA:wayB, trim=s<0?mint:wine, light=s<0?luminous:amber
  for(const z of [0,-8,-16,-24]){
   box(wall,4.5*s,1.7,z,5,3.4,.18)
   if(z===0)fixed(s*4.5,z,5,.2)
   else opaque.push(rect(s*4.5,z,5,.2)) // already in each floor's solids
  }
  for(const z of [-4,-12,-20]){
   for(const x of [s*2,s*7]){
    for(const side of [-1,1]){
     box(wall,x,1.7,z+2.46*side,.18,3.4,3.08)
     if(abs(x)===7)fixed(x,z+side*2.48,.24,3.1)
     else opaque.push(rect(x,z+side*2.48,.22,3.1))
    }
    box(wall,x,2.94,z,.18,.92,2)
   }
   opaque.push(rect(2.52*s,z-.8,.97,.12))
   asset('Frame',s*7,z,-s*PI/2)
   face(way,s*6.892,2.785,z,1.7,.355,-s*PI/2)
   face(wardWay,s*7.103,2.785,z,1.78,.37,s*PI/2)
   for(const side of [-1,1]){
    box(trim,7.108*s,1.16,z+side*2.49,.044,.19,2.91)
    box(steel,7.125*s,.862,z+side*2.49,.09,.085,2.91)
    box(iron,7.107*s,.095,z+side*2.49,.045,.18,2.91)
    box(light,s*6.826,1.925,z+side*.95,.04,.48,.057)
   }
   box(steel,s*7,.018,z,.336,.036,1.72)
   // Braced exterior window, sill and water marks. Panes line up with the
   // existing shafts of window light in the interior.
   const wz=z===-12?-11.53:z, span=z===-12?.82:1
   box(iron,11.084*s,1.899,wz,.096,2.05,3.91*span)
   face(pane,s*11.027,1.902,wz,3.77*span,1.9,-s*PI/2)
   for(let j=-3;j<=3;j++)box(steel,s*10.989,1.902,wz+.626*j*span,.076,1.93,j===0?.075:.038)
   for(let j=-1;j<=1;j++)box(steel,s*10.97,1.902+.933*j,wz,.11,.061,3.82*span)
   box(steel,10.957*s,.946,wz,.288,.073,3.99*span)
   box(trim,10.995*s,.457,wz,.094,.864,3.98*span)
   fixed(10.986*s,wz,.294,4*span,false)
   // Running water lines trace the direction of travel overhead.
   for(const dx of [0,.2])pipe(steel,s*(7.52+dx),3.1,z,.053,8,'z')
   for(let j=-3;j<4;j+=2){
    pipe(iron,s*7.62,3.088,z+j,.05,.414,'x')
    pipe(iron,s*7.62,3.246,z+j,.019,.32)
   }
   box(iron,s*9.05,3.258,z,1.77,.156,.314)
   for(const delta of [-1,1])box(light,s*9.05,3.172,z+.076*delta,1.57,.036,.042)
   for(const x of [8.84,9.18])for(const side of [-1,1]){
    box(trim,s*x,.012,z+side*1.2,.065,.016,1.75)
   }
  }
  box(wall,11.2*s,1.7,-12,.2,3.4,32.3)
  for(const z of [-8,-16]){
   const x=s*9.1
   // Both sides are navigable; wall side is not an invisible shortcut.
   kit.add(cloth,curtain(x,z))
   fixed(x,z,1.66,.31)
   under(x,z,2.57,.71)
   for(const side of [-1,1]){
    pipe(iron,x+.74*side,2.976,z,.019,.85)
    pipe(steel,x+.74*side,2.626,z,.051,.12)
    box(trim,x+.818*side,1.373,z,.03,2.209,.048)
   }
   pipe(steel,x,2.531,z,.035,1.83,'x')
   for(let j=-6;j<=6;j++)pipe(iron,x+.128*j,2.463,z,.011,.145)
   box(trim,x,2.262,z,1.61,.084,.174)
   box(light,x+.637*s,2.262,z,.195,.029,.186)
   for(const side of [-1,1]){
    const y=side===1?0:PI
    face(side===1?lift:duty,x,2.927,z+.09*side,1.62,.323,y)
   }
   // Torn banding and water pipes bracketing the curtain.
   box(trim,11.05*s,1.46,z,.10,.226,3.85)
   for(let j=-1;j<=1;j++){
    pipe(j===0?ochre:steel,10.99*s,1.7,z+.146*j,.054,3.4)
    for(let y of [.46,1.31,2.98])pipe(iron,10.99*s,y,z+.146*j,.066,.093)
   }
   fixed(s*11.02,z,.18,.501)
  }
  for(const z of [-1,-13.79,-23])asset('Cabinet',10.747*s,z,-s*PI/2,.658,1)
  // Visibility through the original two doorways now reaches a back-lit sign.
  for(const z of [1.87,-25.87]){
   box(trim,11.06*s,1.168,z,.093,.181,3.743)
   box(iron,11.04*s,1.932,z,.126,1.325,2.042)
   face(plan,s*10.966,1.932,z,1.942,1.233,-s*PI/2)
   // Three linked waiting chairs, hinged foot brackets and backrests.
   for(let j=-1;j<=1;j++){
    box(trim,s*10.982,.804,z+j*.658,.083,.458,.612)
    box(ochre,s*10.777,.502,z+j*.658,.485,.091,.612)
    box(iron,s*10.782,.406,z+j*.658,.451,.107,.53)
   }
   for(const side of [-1,1]){
    pipe(steel,s*10.762,.224,z+side*.832,.04,.448)
    pipe(iron,s*10.767,.047,z+side*.832,.037,.491,'x')
   }
   fixed(s*10.78,z,.618,1.97,false); under(10.78*s,z,1.18,2.67)
  }
 }
 // Rear wall of the desk / lift becomes an island; keep both the near-side
 // and far-side passage open even when a spirit is directly down the hall.
 for(const n of [-1,1]){
  const front=n===1, end=front?0:-24, route=front?duty:lift
  const z=end+n*2.03,outer=end+n*4.1
  box(wall,0,1.7,outer,22.6,3.4,.2)
  const edge=front?1.04:1.55
  box(wall,0,1.7,end+n*1.511,edge*2,3.4,.926)
  fixed(0,end+n*1.38,edge*2,1.234)
  box(iron,0,1.765,end+n*1.992,1.864,1.231,.051)
  face(plan,0,1.765,end+n*2.023,1.786,1.146,front?0:PI)
  box(ochre,0,.233,end+n*1.991,edge*2,.079,.064)
  box(front?wine:mint,0,1.45,outer-n*.118,22.2,.106,.032)
  box(steel,0,.865,outer-n*.136,22.2,.082,.073)
  box(iron,0,.083,outer-n*.128,22.2,.16,.056)
  box(steel,0,3.255,outer-n*1.14,22.2,.128,.194)
  for(const s of [-1,1]){
   const x=s*4.639
   const trim=s<0?mint:wine
   // Double-sided glazed half-walls split the cross wards into two lanes.
   // A solid ribbed glass pane sits over a waist-high ceramic base.
   box(trim,x,.635,z,2.306,1.27,.196)
   box(glass,x,1.691,z,2.22,.936,.119)
   for(let j=-2;j<=2;j++)box(steel,x+.561*j,1.71,z,.052,1.107,.158)
   for(let j of [.094,1.22,2.25])box(iron,x,j,z,2.349,.073,.239)
   for(let j of [-1,1]){
    box(iron,x+1.15*j,1.14,z,.087,2.280,.243)
    box(steel,x+1.15*j,.059,z,.191,.118,.452)
   }
   for(const side of [-1,1]){
    face(s<0?wayA:wayB,x,.828,z+.106*side,1.52,.311,side===1?0:PI)
   }
   fixed(x,z,2.442,.416);under(x,z,3.405,1.01)
   face(route,x,2.789,end+.106*n,1.676,.353,front?0:PI)
   asset('Bed',s*8.131,end+n*3.297,-s*PI/2,2.073,.984)
   box(iron,x,3.291,z,1.594,.167,.365)
   for(let j of [-1,1])box(s<0?luminous:amber,x,3.185,z+j*.104,1.34,.06,.031)
   for(let j=0;j<5;j++){
    box(trim,s*(2.445+j*1.547),.01,end+n*2.876,1.31,.011,.067)
   }
  }
 }
 kit.finish()
 for(const mesh of group.children)if(mesh.material===pane)windowGlow.push(mesh)

 // Gather the actual Blender fixture placements, including the small random
 // bed rotations on floor one. Contacts, camera, and prompt cannot drift apart.
 function surface(layer,source){
  const all=source.concat(common),high=opaque.slice(),places=fixtures.slice()
  function record(o){
   const {x,z}=o.position,yaw=o.rotation.y
   // The two original central gurneys carry the bedside scare at night.
   if(o.name==='Cabinet'||(o.name==='Bed'&&abs(x)>2))places.push({name:o.name,x,z,yaw})
   if(['Cabinet','Screen','Shelves','Morgue'].includes(o.name)){
    const r=source.find(([l,r,a,b])=>abs((l+r)/2-x)<.03&&abs((a+b)/2-z)<.03)
    if(r)high.push(r)
   }
  }
  if(layer===1)scene.children.forEach(record)
  else{
   upper.group.traverse(record)
   // Procedural full-height file stacks aren't named Blender objects.
   for(const r of source)if(abs(r[1]-r[0]-1.86)<.001&&abs(r[3]-r[2]-.5)<.001)high.push(r)
  }
  const nav=navigation(bounds,all,high)
  const spots=[]
  for(const {name,x,z,yaw} of places){
   const bed=name==='Bed'
   const type=bed?'bed':'locker',id=layer+':'+type+':'+spots.length
   const point=(dx,dz)=>({x:x+dx*cos(yaw)+dz*sin(yaw),z:z-dx*sin(yaw)+dz*cos(yaw)})
   const eye=point(0,bed?-.555:.413)
   // Try both long edges and both ends of the gurney. Front exits only
   // for lockers: no teleporting through the cabinet, wall or adjacent bed.
   const exits=[]
   const add=(dx,dz)=>{
    const q=point(dx,dz)
    if(nav.walkable(q.x,q.z,.25)&&nav.clear(q,eye,0,true))exits.push(q)
   }
   if(bed){
    for(const dz of [0,-.51,.51])for(const side of [-1,1])add(side*.95,dz)
    add(0,1.436);add(0,-1.436)
   }else for(const dx of [0,-.25,.25])add(dx,.888)
   if(exits.length)spots.push({...eye,id,type,y:bed?1.112:1.604,yaw:yaw+PI,exit:exits[0],exits})
  }
  function findSpot(pos){
   let hit=null,best=Infinity
   for(const spot of spots){
    if(distance(pos,spot)>2.195)continue
    for(const exit of spot.exits){
     const d=distance(pos,exit)
     if(d>=best||d>(spot.type==='bed'?.98:.905))continue
     if(!nav.clear(pos,exit,.235,false)||!nav.clear(pos,spot,0,true))continue
     best=d
     hit=exit===spot.exit?spot:{...spot,exit}
    }
   }
   return hit
  }
  return {...nav,spots,findSpot}
 }
 const floors=[null,surface(1,solids),surface(2,upper.solids)]
 let current=floors[1]
 const patrol=[]
 for(const s of [-1,1]){
  for(const z of [1.55,-4,-12,-20,-25.55])patrol.push({x:s*9.1,z})
  for(const z of [.47,-24.47])patrol.push({x:s*2.48,z})
 }
 for(const z of [-4,-12,-20])patrol.push({x:0,z})
 return {
  setFloor(floor){current=floors[floor]},
  get spots(){return current.spots},
  patrol,
  walkable:(x,z,p,wallsOnly)=>current.walkable(x,z,p,wallsOnly),
  clear:(a,b,p,wallsOnly)=>current.clear(a,b,p,wallsOnly),
  next:(a,b,p)=>current.next(a,b,p),
  findSpot:pos=>current.findSpot(pos)
 }
}
