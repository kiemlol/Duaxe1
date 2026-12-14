// Âm Viện • Tầng 02. Independent furniture layer in the shared ward envelope.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

export const upperNames = ['TIẾP NHẬN','LƯU TRỮ','X-QUANG','HỒ SƠ','CÁCH LY','PHÒNG 06']

const { PI, sin, cos } = Math

// The same faded finish is used for all of the enamel signs. Local random
// sequence: decoration cannot influence the game RNG or the apparition timing.
export function enamel(w,h,paint) {
 const sheet=document.createElement('canvas')
 sheet.width=w; sheet.height=h
 const c=sheet.getContext('2d')
 c.textAlign='center'; c.textBaseline='middle'
 c.save()
 paint(c,w,h)
 c.restore()
 let seed=31706
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 c.globalCompositeOperation='source-atop'
 for(let i=0;i<w*h/98;i++){
  c.fillStyle=rand()<.45?'#17191745':'#ebdaa11e'
  c.fillRect(rand()*w,rand()*h,rand()*5+1,rand()*3+1)
 }
 const map=new T.CanvasTexture(sheet)
 map.colorSpace=T.SRGBColorSpace
 return map
}

function label(c,str,x,y,size,color,maxWidth) {
 c.font='bold '+size+'px "Be Vietnam Pro","DejaVu Sans",Arial,sans-serif'
 c.fillStyle=color
 c.fillText(str,x,y,maxWidth)
}

export function sign(str,tint='#223e40',ink='#e1d8b2') {
 return enamel(512,112,c=>{
  c.fillStyle=tint; c.fillRect(0,0,512,112)
  c.strokeStyle=ink; c.lineWidth=3; c.strokeRect(6,6,500,100)
  label(c,str,256,59,48,ink,458)
  for(const x of [17,495])for(const y of [16,96]){
   c.fillStyle='#0d181a';c.fillRect(x-4,y-4,8,8)
   c.fillStyle='#86735b';c.fillRect(x-3,y-2,6,3)
  }
 })
}

function clockFace(c) {
 c.translate(256,256)
 for(const [radius,color] of [[256,'#221e18'],[247,'#7d6d4d'],[239,'#403729'],[227,'#d9cca8']]){
  c.fillStyle=color
  c.beginPath(); c.arc(0,0,radius,0,2*PI); c.fill()
 }
 for(let i=0;i<60;i++){
  const angle=i*PI/30
  c.save(); c.rotate(angle); c.fillStyle='#3b3025'
  if(i%5) c.fillRect(-1.5,-217,3,10)
  else c.fillRect(-4,-217,8,20)
  c.restore()
  if(!(i%5)) label(c,String(i/5||12),sin(angle)*166,-cos(angle)*166,44,'#2e2922',70)
 }
 label(c,'03:17',0,93,34,'#7c1e16',150)
 for(const [value,length,width] of [[3+17/60,118,16],[17/5,192,9]]){
  c.save(); c.rotate(value*PI/6)
  c.fillStyle='#24221e'
  c.fillRect(-width/2,-length,width,length+25); c.restore()
 }
 c.fillStyle='#8a3422'; c.beginPath();c.arc(0,0,12,0,2*PI);c.fill()
 c.strokeStyle='#4b241776';c.lineWidth=3
 c.stroke(new Path2D('M-148 -185 L-73 -116 -71 -79 -14 -34 M-73 -116 L-96 -73 -153 -63'))
}

// Aged films with a double exposure. This panel is the light source itself;
// as with the original exit signs no additional dynamic lights are required.
function xray(c) {
 c.fillStyle='#111c23';c.fillRect(0,0,512,416)
 for(const x of [10,261]){
  c.save(); c.translate(x,12)
  const g=c.createRadialGradient(120,191,40,120,191,230)
  g.addColorStop(0,'#546d72');g.addColorStop(1,'#0a1b25')
  c.fillStyle=g;c.fillRect(0,0,241,392)
  c.translate(120,0)
  c.strokeStyle='#b5e8e885'
  c.lineWidth=4
  c.strokeRect(-116,4,232,384)
  label(c,x===10?'06 / AP':'06 / PA',0,359,23,'#b4dae0',192)
  if(x===261){c.translate(-12,17); c.rotate(-.08)}
  c.fillStyle='#12273496'
  for(let side of [-1,1]) {
   c.save(); c.scale(side,1)
   c.beginPath(); c.ellipse(51,180,47,113,-.08,0,2*PI); c.fill()
   for(let i=0;i<11;i++){
    let w=61+30*sin(i*.29),y=65+i*18
    c.beginPath(); c.moveTo(8,y)
    c.bezierCurveTo(w*.88,y-14,w*1.22,y+6,w,y+22)
    c.quadraticCurveTo(w*.92,y+33,29,y+50)
    c.lineWidth=7; c.strokeStyle='#c3e3d747'; c.stroke()
    c.lineWidth=2; c.strokeStyle='#e3f7e669'; c.stroke()
   }
   c.beginPath();c.moveTo(9,77);c.quadraticCurveTo(44,65,86,51)
   c.strokeStyle='#e6f4d584'; c.lineWidth=10;c.stroke()
   c.restore()
  }
  for(let j=0;j<21;j++){
   c.fillStyle='#b4cfd073'; c.fillRect(-10,26+j*14,20,11)
  }
  c.restore()
 }
}

function roster(c) {
 c.fillStyle='#cfbf93'; c.fillRect(0,0,448,336)
 label(c,'KÊ SƠ TÁN',224,47,36,'#342d24',390)
 for(let i=0;i<6;i++){
  c.fillStyle='#555448'; c.fillRect(24,86+i*43,400,2)
  if(i===5)break
  label(c,['04','05','06','06','07'][i],60,108+i*43,29,'#332f27',68)
  c.fillStyle='#312f2ac9'
  for(let j=0;j<2;j++)c.fillRect(126,101+j*11+i*43,84+55*sin(i*23+j),3)
 }
 c.fillStyle='#555448';for(const x of [101,277])c.fillRect(x,86,2,216)
 c.save();c.translate(350,193);c.rotate(-.11);c.strokeStyle='#883729';c.lineWidth=4
 c.strokeRect(-76,-19,152,38);label(c,'ĐÃ CHUYỂN',0,2,22,'#883729',142);c.restore()
 c.strokeStyle='#892414';c.lineWidth=5
 c.stroke(new Path2D('M25 244 L419 230 M32 229 L405 240'))
}

// One draw per finish in each cullable zone, not one per binder, fan or bolt.
// The local coordinates are world units; the zone itself is never translated.
function fittings(parent) {
 const batches=new Map()
 function part(m,g){
  if(!batches.has(m))batches.set(m,[])
  batches.get(m).push(g)
 }
 return {
  box(m,x,y,z,w,h,d,yaw=0,roll=0){
   part(m,new T.BoxGeometry(w,h,d).rotateZ(roll).rotateY(yaw).translate(x,y,z))
  },
  pipe(m,x,y,z,r,h,xRot=0,zRot=0){
   part(m,new T.CylinderGeometry(r,r,h,12).rotateX(xRot).rotateZ(zRot).translate(x,y,z))
  },
  finish(){
   for(const [m,pieces] of batches){
    const mesh=new T.Mesh(mergeGeometries(pieces),m)
    parent.add(mesh)
   }
  }
 }
}

export function buildUpper({scene,models}) {
 const group=new T.Group(), landings=new T.Group()
 group.name='Tầng 2 • Khu lưu trữ'
 landings.name='Thang máy và trạm trực'
 scene.add(group,landings)
 const rooms=[],solids=[],lift={x:0,z:-24.5},station={x:0,z:.71}
 function obstacle(x,z,w,d){solids.push([x-w/2,x+w/2,z-d/2,z+d/2])}
 function asset(parent,name,x,z,w,d,yaw=0){
  const obj=models.getObjectByName(name).clone()
  obj.position.set(x,0,z);obj.rotation.y=yaw
  parent.add(obj)
  if(w)obstacle(x,z,w,d)
  return obj
 }
 const iron=new T.MeshStandardMaterial({color:0x373836,roughness:.61,metalness:.4})
 const ochre=new T.MeshStandardMaterial({color:0x956039,roughness:.83})
 const chalk=new T.MeshStandardMaterial({color:0xc0af84})
 const maroon=new T.MeshStandardMaterial({color:0x6c2b21})
 const slate=new T.MeshStandardMaterial({color:0x42706c,roughness:.68})
 let steel=iron
 models.getObjectByName('Ward').traverse(o=>{if(o.material?.name==='steel')steel=o.material})
 const plane=new T.PlaneGeometry(), panelMats=new Map()
 function panel(parent,map,x,y,z,w,h,yaw=0,roll=0,cut=false){
  if(!panelMats.has(map))panelMats.set(map,new T.MeshBasicMaterial({map,alphaTest:cut ? .15 : 0}))
  const face=new T.Mesh(plane,panelMats.get(map))
  face.position.set(x,y,z);face.scale.set(w,h,1);face.rotation.set(0,yaw,roll,'YXZ')
  parent.add(face)
  return face
 }
 const shade=enamel(96,96,c=>{
  const g=c.createRadialGradient(48,48,2,48,48,48)
  g.addColorStop(0,'#030b0cf3');g.addColorStop(1,'#030b0c00')
  c.fillStyle=g;c.fillRect(0,0,96,96)
 })
 const shadowMat=new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false})
 function shadow(parent,x,z,w,d){
  const o=new T.Mesh(plane,shadowMat)
  o.position.set(x,.008,z);o.rotation.x=-PI/2;o.scale.set(w,d,1)
  parent.add(o)
 }

 // Standalone lift and night desk. Leave a clear crossway in front of each.
 // Front panels are groups so the wall signs above the old portals stay put.
 const liftCab=new T.Group(),desk=new T.Group()
 landings.add(liftCab,desk);liftCab.position.z=-1.1;desk.position.z=1.1
 const liftParts=fittings(liftCab)
 liftParts.box(iron,0,1.33,-23.883,2.37,2.66,.067)
 for(const side of [-1,1]){
  liftParts.box(steel,side*1.126,1.32,-23.804,.11,2.64,.13)
  liftParts.box(steel,side*.53,1.25,-23.816,1.046,2.5,.05)
  liftParts.box(iron,side*.99,1.28,-23.781,.024,2.42,.024)
  liftParts.box(slate,side*.523,1.82,-23.779,.62,.325,.036)
  liftParts.box(iron,side*.523,1.82,-23.757,.555,.273,.02)
  for(let i=-2;i<=2;i++){
   liftParts.box(steel,side*.523+i*.081,1.82,-23.743,.018,.278,.012)
  }
  for(let i=0;i<4;i++)liftParts.box(iron,side*.525,.16+i*.047,-23.779,.56,.018,.011)
 }
 liftParts.box(steel,0,2.58,-23.805,2.36,.155,.125)
 liftParts.box(iron,0,2.82,-23.82,1.08,.38,.13)
 liftParts.box(iron,1.386,1.28,-23.823,.236,.47,.086)
 liftParts.box(steel,1.386,1.28,-23.77,.18,.4,.035)
 liftParts.pipe(maroon,1.386,1.28,-23.74,.06,.042,PI/2)
 liftParts.box(iron,0,.028,-23.8,2.36,.055,.137)
 panel(liftCab,sign('THANG MÁY','#4c2e26'),0,2.58,-23.734,.83,.139)
 const digits=[1,2].map(n=>{
  const face=enamel(384,128,c=>{
   c.fillStyle='#0b1619';c.fillRect(0,0,384,128)
   label(c,'TẦNG 0'+n,157,69,68,'#ffd47a',270)
   c.save();c.translate(330,63);if(n===2)c.rotate(PI)
   c.fillStyle='#ffc36a'; c.fill(new Path2D('M0 -35 L31 8 11 8 11 32 -11 32 -11 8 -31 8 Z'));c.restore()
  })
  return panel(liftCab,face,0,2.82,-23.748,.99,.316)
 })
 liftParts.finish()
 const deskParts=fittings(desk)
 deskParts.box(iron,0,1.52,-.204,1.03,1.66,.064)
 deskParts.box(slate,0,1.53,-.246,.98,1.61,.031)
 panel(desk,enamel(512,512,clockFace),0,1.853,-.266,.87,.87,PI,0,true)
 panel(desk,sign('TRỰC ĐÊM','#4d261e'),0,1.247,-.267,.89,.208,PI)
 deskParts.box(iron,0,.963,-.261,.77,.198,.043)
 for(let i=0;i<5;i++){
  deskParts.box(chalk,(i-2)*.14,1.008,-.288,.112,.166,.009)
  deskParts.box(maroon,(i-2)*.14,1.059,-.295,.097,.018,.005)
 }
 deskParts.box(steel,0,.938,-.3,.77,.102,.02)
 deskParts.finish()
 const landing=fittings(landings)
 // Both sides are legible: on arrival the player sees how to return for night.
 const callUp=sign('↑   THANG MÁY','#143938'),callBack=sign('↑   TRỰC ĐÊM','#4d261e')
 for(const z of [-7.1,-16.95]){
  landing.box(iron,0,2.762,z,1.98,.456,.064)
  for(const side of [-1,1]) landing.pipe(iron,.822*side,3.19,z,.016,.41)
  panel(landings,callUp,0,2.762,z+.034,1.935,.416)
  panel(landings,callBack,0,2.762,z-.034,1.935,.416,PI)
 }
 landing.finish()

 // Distinct upper silhouette: a rusted water riser leads from the abandoned
 // admissions office across the hall into 205. No collider in the central lane.
 const hall=fittings(group)
 panel(group,sign('KHU LƯU TRỮ  /  02','#50251e'),0,2.695,1.034,1.986,.44,PI)
 const wing=enamel(192,320,c=>{
  c.fillStyle='#532c23';c.fillRect(0,0,192,320)
  c.strokeStyle='#cba677';c.lineWidth=6;c.strokeRect(8,8,176,304)
  label(c,'TẦNG',96,64,47,'#ebd59c',140)
  label(c,'2',96,201,204,'#f2d599',138)
 })
 for(const s of [-1,1]){
  for(const z of [-7.83,-15.83]){
   const r=-s*PI/2
   panel(group,wing,s*1.897,1.99,z,.637,1.065,r)
  }
  for(let j=0;j<3;j++){
   const z=-4-j*8
   for(const side of [-1,1]){
    hall.box(maroon,s*1.897,1.29,z+2.47*side,.015,.104,2.90)
    hall.box(ochre,s*1.895,1.373,z+2.47*side,.014,.014,2.90)
   }
  }
 }
 for(const x of [-1.29,-1.12]){
  hall.pipe(ochre,x,2.994,-11.045,.048,19.79,PI/2)
  for(let i=0;i<8;i++)hall.pipe(iron,x,2.994,-2.08-i*2.63,.061,.096,PI/2)
  for(const z of [-1.215,-20.887]) hall.pipe(ochre,(x-1.96)/2,2.994,z,.048,x+1.96,0,PI/2)
 }
 // A low waiting bench at the registry, a wheeled filing cart further along.
 for(const side of [-1,1]){
  hall.box(steel,1.588,.224,-8+side*.976,.476,.438,.05)
  hall.box(iron,1.814,.675,-8+side*.976,.052,.551,.042)
 }
 for(let i=-1;i<=1;i++){
  hall.box(ochre,1.583,.471,-8+i*.669,.545,.086,.647)
  hall.box(slate,1.803,.811,-8+i*.669,.075,.324,.647)
 }
 obstacle(1.58,-8,.57,2.08)
 shadow(group,1.58,-8,1.19,3.15)
 asset(group,'Cart',-1.49,-15.94,.63,.92,PI/2-.067)
 shadow(group,-1.49,-15.94,1.21,1.56)
 for(let i=0;i<5;i++) hall.box(i===2?maroon:chalk,-1.47,1.11+i*.032,-15.89,.341,.032,.282,i*.11)
 hall.finish()

 // Archival furniture. Boxes and files share hardware/paint batches with
 // neighboring props. Shelves stop short of windows and main escape paths.
 function archive(batch,x,z,side,layout){
  const d=-side
  batch.box(slate,x,1.1,z-d*.19,1.84,2.12,.07)
  for(let j of [-1,1])batch.box(steel,x+j*.898,1.078,z,.048,2.156,.48)
  for(let i=0;i<6;i++){
   const y=.135+i*.403
   batch.box(steel,x,y,z,1.81,.043,.48)
   if(i===5)break
   for(let j=0;j<10;j++){
    if((layout+j*3+i)%11===0)continue
    const h=.278+.058*sin(j*2+i+layout)
    const xx=x+(j-4.5)*.169,zz=z+d*(.013+.027*cos(i+j*9))
    const paint=[ochre,slate,maroon,iron][(i*5+j*7+layout)%4]
    batch.box(paint,xx,y+.021+h/2,zz,.157,h,.325)
    batch.box(chalk,xx,y+.07+h*.37,zz+d*.165,.104,.083,.008)
   }
  }
  obstacle(x,z,1.86,.5)
 }

 const caution=sign('NIÊM PHONG','#92482c','#fff2b8')
 const ventScratches=enamel(320,272,c=>{
  c.lineWidth=4;c.strokeStyle='#41251cc0'
  for(let i=0;i<4;i++){
   c.save();c.translate(27+i*23,i%2?4:0);c.rotate(-i*.028)
   c.stroke(new Path2D('M164 14 Q145 80 104 107 L99 119 Q86 151 43 '+(204+i*14)))
   c.strokeStyle='#b59d77aa';c.lineWidth=2
   c.stroke(new Path2D('M161 14 Q142 80 101 107 L95 119 Q84 151 41 '+(204+i*14)))
   c.restore()
  }
 })
 const number06=sign('GIƯỜNG  06','#45241f','#e9ce93')
 for(let k=0;k<6;k++){
  const s=k%2?1:-1,z=-4-8*Math.floor(k/2),r=-s*PI/2
  const room=new T.Group()
  room.name=(201+k)+' • '+upperNames[k]
  group.add(room)
  rooms.push({s,z,objects:[room]})
  // The floor shell, frames and partially open doors belong to the common
  // ward. Match their collision extents before adding this room's obstacles.
  for(const n of [-1,1])obstacle(2*s,z+n*2.48,.22,3.1)
  obstacle(2.52*s,z-.8,.97,.12)
  obstacle(4.5*s,z-4,5,.2)
  panel(group,sign((201+k)+'   '+upperNames[k],k>=4?'#5b2a22':'#303732'),1.89*s,2.79,z,1.81,.396,r)
  const b=fittings(room)
  asset(room,'Cart',s*5.53,z+.92,.56,.87,r)
  shadow(room,5.53*s,z+.92,1.07,1.58)
  if(k===0){
   // Admissions. The carbon copy is still pinned above the wooden service desk.
   b.box(ochre,-4.52,.898,z-2.13,2.49,.092,.838)
   b.box(slate,-4.52,.47,z-1.788,2.35,.8,.074)
   for(const i of [-1,1])b.box(slate,-4.52+i*1.12,.45,z-2.13,.093,.86,.777)
   obstacle(-4.52,z-2.13,2.49,.84)
   shadow(room,-4.52,z-2.13,3.84,1.88)
   for(let j=0;j<9;j++)b.box(j%3?chalk:maroon,-5.216,.952+.018*j,z-2.11,.355,.018,.261,j*.083)
   for(let i=0;i<2;i++)b.box(chalk,-4.267+i*.233,.952,z-2.075,.218,.018,.288,.09)
   b.box(ochre,-4.53,1.77,z-3.849,1.81,1.346,.084)
   panel(room,enamel(448,336,roster),-4.53,1.77,z-3.797,1.67,1.218,0,.025)
   asset(room,'Cabinet',-6.25,z-3.45,1,.58)
   asset(room,'Cabinet',-3.28,z+3.43,1,.58,PI)
   archive(b,-5.423,z+3.58,1,0)
  }
  if(k===1||k===3){
   // File deposit and patient records. One side has been ransacked.
   for(const side of [-1,1]){
    archive(b,3.488,z+side*3.554,side,k+side)
    if(side===1&&k===3)asset(room,'Cabinet',5.573,z+3.519,1,.58,PI)
    else archive(b,5.495,z+side*3.554,side,k+side+3)
   }
   panel(room,sign(k===1?'HỒ SƠ LƯU':'BỆNH ÁN   /   06'),4.53,2.45,z-3.873,1.96,.424)
   if(k===1)asset(room,'Shelves',4.937,z+1.675,1.81,.46,PI)
   else{
    // Pulled drawers, labels and a toppled banker's box.
    b.box(slate,4.12,.625,z-1.958,1.936,1.25,.673)
    obstacle(4.12,z-1.839,1.96,.91)
    for(let j=0;j<4;j++)for(let i=-1;i<=1;i++){
     const x=4.12+i*.62, y=.18+j*.297, dz=i===0&&j===2?.245:.019
     b.box(iron,x,y,z-1.612+dz/2,.591,.262,dz)
     b.box(chalk,x,y+.058,z-1.601+dz,.23,.072,.01)
     b.box(steel,x,y-.037,z-1.585+dz,.202,.033,.068)
    }
    shadow(room,4.12,z-1.958,3.3,1.61)
    for(let i=0;i<5;i++) b.box(i%2?ochre:chalk,3.8+.19*i,.014+i*.004,z-1.166,.36,.008,.24,i*.41)
    b.box(ochre,5.86,.209,z-1.923,.56,.41,.435,.31)
    obstacle(5.86,z-1.923,.675,.584)
   }
  }
  if(k===2){
   // Film viewer: silver lip, fluorescent frame, two views of patient 06.
   b.box(steel,-4.525,1.861,z-3.807,1.827,1.508,.139)
   panel(room,enamel(512,416,xray),-4.525,1.861,z-3.731,1.752,1.415)
   b.box(iron,-4.525,1.132,z-3.696,1.863,.073,.184)
   asset(room,'Bed',-4.481,z-2.266,2.091,1.02,PI/2)
   shadow(room,-4.481,z-2.266,3.3,1.787)
   asset(room,'Lamp',-4.658,z-2.286)
   asset(room,'Stand',-5.893,z-2.565,.46,.46)
   asset(room,'Screen',-4.334,z+1.83,2.11,.71,-.063)
   asset(room,'Cabinet',-5.845,z+3.292,1,.58,PI)
  }
  if(k===4){
   // The pipe ends at a damaged service grille. Four raked lines point
   // upwards through the chipped paint; no creature is present by day.
   asset(room,'Screen',-4.418,z+1.937,2.05,.66,.056)
   asset(room,'Bed',-4.408,z-2.308,2.089,1,PI/2)
   shadow(room,-4.408,z-2.308,3.295,1.79)
   asset(room,'Stand',-3.117,z-2.38,.46,.46)
   b.box(steel,-4.547,2.768,z-3.832,1.495,.862,.117)
   b.box(iron,-4.547,2.768,z-3.762,1.381,.738,.06)
   for(let i=0;i<8;i++){
    const broken=i>1&&i<5
    b.box(steel,-4.547+(broken?.39:0),2.46+.091*i,z-3.702,broken?.608:1.334,.031,.047,broken?-.19:0)
   }
   panel(room,ventScratches,-4.876,1.892,z-3.838,1.31,1.17,0,0,true)
   for(const x of [-5.478,-5.63]){
    b.pipe(ochre,x,1.515,z-3.76,.054,3.03)
    b.pipe(ochre,x,2.994,z-2.312,.054,2.86,PI/2)
    b.pipe(ochre,(x-2.056)/2,2.994,z-.887,.054,-2.056-x,0,PI/2)
    for(let i=0;i<3;i++)b.pipe(iron,x,.32+i*1.17,z-3.76,.073,.081)
   }
   for(const n of [-1,1])panel(room,caution,-4.416,1.247+n*.17,z+1.78+n*.003,1.872,.181,PI,n*.24)
  }
  if(k===5){
   asset(room,'Stand',3.38,z-2.13,.46,.46)
   asset(room,'Cabinet',5.967,z+3.493,1,.58,PI)
   asset(room,'Lamp',4.184,z-2.487)
   for(const n of [-1,1]){
    asset(room,'Bed',4.818,z+n*2.391,2.095,1.03,PI/2)
    shadow(room,4.818,z+n*2.391,3.376,1.881)
    panel(room,number06,4.818,1.822,z+n*3.865,1.51,.328,n<0?0:PI,n*.031)
    // Duplicate number tags affixed to the footboards, readable on approach.
    panel(room,number06,3.837,.824,z+n*2.391,.586,.134,-PI/2,n*.04)
   }
  }
  b.finish()
 }

 function setFloor(n){
  group.visible=n===2
  digits[0].visible=!group.visible
  digits[1].visible=group.visible
 }
 setFloor(1)
 return {group,solids,rooms,lift,station,names:upperNames,setFloor}
}
