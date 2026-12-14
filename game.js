import {buildUpper} from './floor2'
import {clues} from './case06-story'
import {openCase, labels, pickupId, clueId, gather, switchFloor, craft, beginNight, strike, sunrise} from './case06.mjs'
import {crawler} from './crawler'
import {haunt} from './scares'
import {grip,apparition, dressHand, animateMaterials} from './characters'
import {lite} from './lite'
import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const $=id=>document.getElementById(id),rand=Math.random,clamp=T.MathUtils.clamp,{sin,cos,PI,abs,hypot}=Math
export async function init(api){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(72,innerWidth/innerHeight,.025,42)
 const renderer=new T.WebGLRenderer({antialias:false,powerPreference:'high-performance'})
 const gl=renderer.getContext(),info=gl.getExtension('WEBGL_debug_renderer_info')
 const software=info&&/swiftshader|llvmpipe/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL))
 const el=renderer.domElement;el.id='scene';$('game').prepend(el)
 function resize(){renderer.setPixelRatio(Math.min(devicePixelRatio,1.35,(software?760:1640)/innerWidth));renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()}
 resize();addEventListener('resize',resize)
 scene.background=new T.Color(0x071619);scene.fog=new T.FogExp2(0x123034,.084)
 scene.add(camera);camera.rotation.order='YXZ'
 const {scene:models}=await new GLTFLoader().loadAsync('/hospital.glb')
 models.traverse(o=>{
  if(!o.material)return
  const m=o.material
  if(m.name==="gown")m.side=T.DoubleSide
  if(m.map){m.map.anisotropy=software?1:4;m.bumpMap=m.map;m.bumpScale=m.name==='floor'?.018:.036}
  if(m.name==='floor'){m.roughness=.44;m.roughnessMap=m.map;m.metalness=.16}
  if(software&&m.name!=='floor'&&m.name!=='eye')o.material=new T.MeshLambertMaterial({color:m.color,map:m.map,side:T.DoubleSide,name:m.name})
  if(m.name==='hair')m.roughness=.42
  if(m.name==='eye')m.emissive.set(0xff4b18)
 })
 function put(o,x,y,z,r=0,par=scene){o.position.set(x,y,z);o.rotation.y=r;par.add(o);return o}
 function model(name,...args){return put(models.getObjectByName(name).clone(),...args)}
 function basic(c){return new T.MeshBasicMaterial({color:c})}
 const cube=new T.BoxGeometry(),plane=new T.PlaneGeometry(),black=new T.MeshStandardMaterial({color:0x161716}),cyan=basic(0xbaffff),red=basic(0xff2c14)
 function box(m,x,y,z,w,h,d,r=0,par){let o=put(new T.Mesh(cube,m),x,y,z,r,par);o.scale.set(w,h,d);return o}
 function tex(w,h,paint){
  let can=document.createElement('canvas');can.width=w;can.height=h;paint(can.getContext('2d'),w,h)
  let t=new T.CanvasTexture(can);t.colorSpace=T.SRGBColorSpace;return t
 }
 function panel(map,x,y,z,w,h,r=0,par=scene,lit=false){
  let m=lit?new T.MeshStandardMaterial({map,side:T.DoubleSide}):new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,side:T.DoubleSide})
  let o=put(new T.Mesh(plane,m),x,y,z,r,par);o.scale.set(w,h,1);return o
 }
 const halo=tex(128,128,c=>{let g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'white');g.addColorStop(.24,'#ffffff70');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,128,128)})
 function glow(x,y,z,col,size,par=scene){
  let m=new T.SpriteMaterial({map:halo,color:col,blending:T.AdditiveBlending,transparent:true,opacity:.63,depthWrite:false})
  let o=put(new T.Sprite(m),x,y,z,0,par);o.scale.setScalar(size);return o
 }
 function shadow(x,z,w,d,par=scene){
  let o=panel(halo,x,.009,z,w,d,0,par);o.rotation.x=-PI/2;o.material.color.set(0);o.material.opacity=.95;return o
 }
 function sign(str,x,y,z,r,w=1.52,h=.32){
  let map=tex(512,112,c=>{
   c.fillStyle='#113537';c.fillRect(0,0,512,112);c.strokeStyle=c.fillStyle='#cadac9';c.lineWidth=4;c.strokeRect(6,6,500,100)
   c.font='bold 48px sans-serif';c.textAlign='center';c.fillText(str,256,74,476)
   for(let i=0;i<1300;i++){c.fillStyle='#2819107a';c.fillRect(rand()*512,rand()*112,rand()*7,rand()*6)}
  })
  panel(map,x,y,z,w,h,r)
 }
 function light(col,x,y,z,power,d){return put(new T.PointLight(col,power,d),x,y,z)}
 const sky=new T.HemisphereLight(0x89bcc7,0x605154,.26)
 scene.add(sky)
 const torch=put(new T.SpotLight(0xfff2d7,38,15,.59,.83,1.7),-.07,-.11,-.48,0,camera)
 torch.target=put(new T.Object3D(),0,-.13,-4,0,camera)
 const burst=light(0xff661f,0,0,0,0,7)
 model('Ward',0,0,0)
 const rooms=[],solids=[],items=[],lamps=[],groundOnly=[],windowGlow=[],names=['CẤP CỨU','DƯỢC','PHẪU THUẬT','HỒI SỨC','CÁCH LY','NHÀ XÁC']
 function obstacle(x,z,w,d){solids.push([x-w/2,x+w/2,z-d/2,z+d/2])}
 function bed(x,z,r){model('Bed',x,0,z,r);shadow(x,z,1.95,3.4).rotation.order='YXZ';scene.children.at(-1).rotation.y=r;obstacle(x,z,abs(cos(r))>.7?1:2,abs(cos(r))>.7?2:1)}
 const talisman=tex(256,640,(c,w,h)=>{
  c.fillStyle='#eeb341';c.fillRect(0,0,w,h)
  c.strokeStyle=c.fillStyle='#99150c';c.lineWidth=6;c.strokeRect(12,12,232,616)
  c.lineWidth=10;c.lineJoin='round'
  let path=new Path2D('M40 95L78 46 120 82 169 42 212 83 M44 134L127 101 206 119 182 153 M128 63L128 377 93 341 M45 178L201 162 76 255 184 234 146 198 57 305 196 275 M52 208L203 323 M48 363L205 346 49 492 189 445 140 532 111 488 M44 397L208 468 M61 442L174 379 110 553')
  c.stroke(path);c.strokeRect(100,555,55,50);c.fillRect(117,568,20,25)
  for(let i=0;i<18000;i++){c.fillStyle=rand()<.5?'#3a160728':'#ffefae36';c.fillRect(rand()*w,rand()*h,rand()*4,rand()*3)}
 })
 function ingredient(room,x,z){
  const i=room%3
  let group=put(new T.Group(),x,1.25,z)
  const gold=new T.MeshStandardMaterial({color:0xffcc72,metalness:.5,roughness:.32,emissive:0x553006}),cord=new T.MeshStandardMaterial({color:0xb80d0a,emissive:0x480202})
  if(!i)panel(talisman,0,0,0,.17,.39,0,group)
  if(i===1){
   put(new T.Mesh(new T.LatheGeometry([[0,-.12],[.085,-.12],[.105,-.08],[.108,.032],[.053,.073],[.054,.12],[0,.12]].map(p=>new T.Vector2(...p)),24),cord),0,0,0,0,group)
   put(new T.Mesh(new T.CylinderGeometry(.065,.065,.045),gold),0,.12,0,0,group)
   panel(talisman,0,0,.109,.08,.123,0,group)
  }
  if(i===2){
   for(let j=0;j<16;j++)put(new T.Mesh(new T.TorusGeometry(.097,.009,6,28),cord),0,j*.011-.08,0,0,group).rotation.x=1.57+sin(j)*.04
   for(let j of [-1,1])put(new T.Mesh(new T.CylinderGeometry(.117,.117,.023,24),gold),0,j*.1,0,0,group)
  }
  glow(0,.01,0,0xffb12c,1.45,group)
  items.push({x,z,i,room,group})
 }
 for(let s of [-1,1]){
  for(let j=0;j<3;j++){
   let z=-4-j*8,k=j*2+(s+1)/2
   let r=-s*PI/2
   model('Frame',2*s,0,z,r)
   model('Door',s*2.53,0,z-.8,.088*s)
   sign('0'+(k+1)+'   '+names[k],1.89*s,2.79,z,r)
   groundOnly.push(scene.children.at(-1))
   for(let n of [-1,1])obstacle(2*s,z+n*2.48,.22,3.1)
   obstacle(2.52*s,z-.8,.97,.12)
   obstacle(4.5*s,z-4,5,.2)
   const from=scene.children.length
   if(k===2||k===0){
    model('Lamp',4.33*s,0,z-2.48)
    glow(4.33*s+.55,2.2,z-2.48,0xfff5be,1.4)
   }
   if(k===1||k===3){
    for(let a of [3.46,5.4]){
     model('Shelves',a*s,0,z-3.64)
     obstacle(a*s,z-3.64,1.81,.45)
    }
   }
   if(k===5){
    model('Morgue',s*4.65,0,z-3.58)
    obstacle(s*4.65,z-3.58,3.38,.55)
   }
   if(k===4||k===0||k===3){
    model('Screen',4.56*s,0,z+1.46,.13)
    obstacle(4.56*s,z+1.46,1.96,.25)
   }
   bed(4.67*s,z-2.52,PI/2+rand()*.25)
   if(k%2)bed(5.2*s,z+2.43,1.48)
   else{model('Cabinet',3.98*s,0,z+3.5,PI);obstacle(4*s,z+3.5,1,.55)}
   model('Stand',s*3.3,0,z-1.88)
   model('Cart',s*5.53,0,z+.15,r);shadow(5.53*s,z,.95,1.56);obstacle(5.53*s,z+.15,.56,.87)
   rooms.push({s,z,objects:scene.children.slice(from)})
   ingredient(k,5.53*s,z+.15)
   for(let n of [-1,0,1]){
    for(let q of [-1,1])panel(halo,s*6.876,1.915+q*.45,z+n,1.58,1.63,r).material.color.set(0x71abbe)
   }
   windowGlow.push(glow(s*6.55,2,z,0x487d8e,5))
   box(red,s*1.87,2.3,z+1.38,.08,.41,.135)
   box(red,s*1.87,2.3,z+1.38,.08,.135,.41)
   glow(s*1.67,2.3,z+1.46,0xff1905,1.98)
  }
 }
 for(let j=0;j<6;j++){
  let z=-2-4*j
  if(j%2===0){
   for(let n of [-1,1])box(cyan,0,3.19,z+n*.105,1.31,.066,.055)
   glow(0,3.11,z,0x67ccda,2.7).scale.y=1.24
   lamps.push(light(0x5cecff,0,2.93,z,7,8))
  }else light(0xff1808,1.64,2.3,z,5,5.1)
 }
 const hallStart=scene.children.length
 for(let z of [-8,-16]){
  bed(-1.16,z,.15);model('Stand',-1.1,0,z+1.28)
  model('Cabinet',1.61,0,z,-PI/2);obstacle(1.62,z,.5,1)
 }
 model('Cart',1.33,0,-1.12,-.51);obstacle(1.33,-1.12,.87,.74)
 groundOnly.push(...scene.children.slice(hallStart))
 for(let n of [-1,1])model('Door',n*.43,0,-.11)
 const upper=buildUpper({scene,models})
 // Soft, broken window light over the tiles. Daylight has no random flicker.
 const sun=put(new T.Group(),0,0,0)
 const panes=tex(512,256,c=>{
  const beam=c.createLinearGradient(0,0,512,0)
  beam.addColorStop(0,'#ffe9bd00');beam.addColorStop(.56,'#ffefc644');beam.addColorStop(1,'#fff9cf99')
  c.fillStyle=beam
  c.transform(1,.13,-.19,1,25,-46)
  for(let y of [0,93,186])for(let x of [0,249])c.fillRect(x,y,234,84)
 })
 for(let z of [-4,-12,-20])for(let s of [-1,1]){
  const pane=panel(panes,s*4.34,.016,z,5.05,3.61,0,sun)
  pane.rotation.set(-PI/2,0,s===1?0:PI)
  pane.material.blending=T.AdditiveBlending
 }
 // hanging wires, broken plaster and abandoned records
 let parts=[]
 for(let i=0;i<28;i++){
  let x=rand()*3-1.5,z=-rand()*22-1
  let curve=new T.CatmullRomCurve3([new T.Vector3(x,3.4,z),new T.Vector3(x+.25,2.47+rand()*.68,z-.4),new T.Vector3(x+.37,3.4,z-1.7)])
  parts.push(new T.TubeGeometry(curve,15,.012,5))
 }
 scene.add(new T.Mesh(mergeGeometries(parts),black))
 for(let k=0;k<3;k++){
  parts=[]
  for(let i=0;i<190;i++){
   let w=k===0?.18:rand()*.085+.02
   parts.push(new T.BoxGeometry(w,k===0?.002:rand()*.04,w*(k===0?1.43:.72)).rotateY(rand()*7).translate((rand()-.5)*13.6,.005+rand()*.009,-24*rand()))
  }
  scene.add(new T.Mesh(mergeGeometries(parts),new T.MeshStandardMaterial({color:[0x948978,0x4d4d43,0x22201d][k]})))
 }
 const stains=tex(512,512,c=>{
  c.fillStyle='#3b0706'
  for(let i=0;i<800;i++){
   let r=rand(),a=rand()*6.28;c.beginPath();c.arc(256+222*r*sin(a),256+221*r*cos(a),rand()*(1-r)**4*42+1,0,7);c.fill()
  }
 })
 for(let i=0;i<17;i++){let o=panel(stains,rand()*3-1.5,.012,-rand()*24,1.52,2.63);o.rotation.x=-PI/2;o.material.opacity=.67}
 let motes=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(Array.from({length:1600},()=>[rand()*14-7,rand()*3.4,-rand()*24]).flat(),3))
 let dust=new T.Points(motes,new T.PointsMaterial({size:.019,map:halo,transparent:true,opacity:.56,depthWrite:false}));scene.add(dust)
 const scares=haunt({api,camera,phantom:apparition(model,put),overhead:crawler(model,put),walkable,model,put})
 const fragments=[]
 for(let i=0;i<34;i++){
  const o=panel(talisman,0,0,0,.058,.148)
  o.visible=false;fragments.push(o)
 }
 const spirit=apparition(model,put),hunter=crawler(model,put)
 const ghost=put(new T.Group(),0,0,0)
 ghost.add(spirit.body,hunter.body)
 spirit.body.traverse(o=>{if(o.material?.name==='shroud')o.material.color.set(0xeeeae3)})
 shadow(0,0,1.3,1.3,ghost)
 let aura=glow(0,1,-.45,0x95e3ff,3,ghost)
 let hand=model('Hand',.22,-.245,-.44,0,camera)
 dressHand(hand)
 const slips=[]
 for(let i=0;i<3;i++){
  let slip=panel(talisman,-.028+i*.014,.116-i*.004,.009+i*.001,.077,.191,.015*i,hand)
  slip.rotation.z=.158-.155*i
  grip(slip);slips.push(slip)
 }
 let seal=panel(talisman,-.016,.121,.011,.084,.202,0,hand);seal.rotation.z=.052;grip(seal)
 const handLight=put(new T.PointLight(0xffc17b,.082,.78),.13,-.045,-.21,0,camera)
 if(!software){
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFSoftShadowMap
  torch.castShadow=true
  torch.shadow.mapSize.set(1024,1024)
  torch.shadow.normalBias=.016
  torch.shadow.bias=-.00035
  scene.traverse(o=>{
   if(o.isMesh&&o.material.isMeshStandardMaterial&&!hand.getObjectById(o.id)){
    o.receiveShadow=true
    o.castShadow=true
   }
  })
 }
 const sync=software?lite(scene,torch,burst):()=>{}
 let state,keys,time,yaw,pitch,bob,step,beat,attack,msgTime,flash,hit,appear,banishing,cast,stamina
 let blackout=0,phase=0,stalk=0,pace=0,scrape=0,windup=0,spawnDelay=0,shock=0,focus=0
 let moveX=0,moveZ=0,look,joystick,drag=false,guide
 const pos=camera.position,sp=ghost.position
 const coarse=matchMedia('(pointer:coarse)').matches
 const clock={x:0,z:-.39}
 const nearby=({x,z},radius)=>Math.abs(pos.x)<1.94&&hypot(pos.x-x,pos.z-z)<radius
 const atClock=()=>nearby(clock,2.55)
 const atLift=()=>nearby(upper.lift,2.32)
 const roomLabel=k=>(state.floor===2?'20':'0')+(k+1)
 function message(s,seconds=2.5){$('notice').textContent=s;msgTime=seconds}
 function release(){
  keys={};drag=false;look=joystick=null;moveX=moveZ=0
 }
 function lightShift(){
  const day=state.day
  sun.visible=day
  sky.intensity=day?1.95:.26
  sky.color.set(day?0xfff4da:0x89bcc7);sky.groundColor.set(day?0x9caead:0x605154)
  scene.background.set(day?0xbdd3d0:0x071619)
  scene.fog.color.set(day?0x94afad:0x123034);scene.fog.density=day?.048:.084
  for(const w of windowGlow){w.material.color.set(day?0xffefd4:0x487d8e);w.material.opacity=day?.83:.63}
  for(const l of lamps){l.color.set(day?0xc3e1e5:0x5cecff);l.intensity=day?3.7:7}
  torch.intensity=day?6:28;burst.intensity=0
  $('hud').dataset.phase=day?'day':'night'
  $('hurt').style.backgroundColor='transparent';$('hurt').style.setProperty('--pain','transparent')
 }
 function showFloor(){
  const first=state.floor===1
  groundOnly.forEach(o=>o.visible=first)
  upper.setFloor(state.floor)
  for(const room of rooms)room.objects.forEach(o=>o.visible=first)
  for(const item of items)item.group.visible=state.day&&!state.taken.has(pickupId(state,item.room))
 }
 function clearEncounter(){
  release()
  scares.reset();hunter.reset()
  blackout=phase=stalk=pace=scrape=windup=spawnDelay=shock=focus=0
  beat=attack=msgTime=flash=hit=appear=banishing=cast=0
  ghost.visible=spirit.body.visible=hunter.body.visible=aura.visible=false
  ghost.rotation.set(0,0,0);ghost.scale.setScalar(1)
  camera.fov=72;camera.updateProjectionMatrix()
  fragments.forEach(o=>o.visible=false)
  $('notice').textContent=$('prompt').textContent=''
  $('aim').dataset.focus='';$('aim').style.setProperty('--lock','0deg')
  lightShift();showFloor()
 }
 function reset(){
  state=openCase()
  time=yaw=bob=step=0;pitch=-.06;stamina=4
  pos.set(0,1.59,-1.28)
  clearEncounter()
  message('Khoa Nội  ·  Ban ngày',2.6)
  update()
 }
 function nextStop(){
  guide=null
  if(state.kills===2)return 'Hai tên đã trở về đúng trang sổ.'
  if(!state.day)return banishing>0?'Đang ghi danh…':'Giữ vong trong tầm ngắm · Tung bùa khi tâm đỏ'
  if(state.kills===state.floor){
   guide=upper.lift
   return 'Đến thang máy cuối hành lang để lên tầng 2'
  }
  const id=[0,2,4].find(k=>!state.clues.has(clueId(state,k)))
  if(id!==undefined){
   guide=items.find(i=>i.room===id)
   return 'Tìm xe thuốc · '+roomLabel(id)+' '+(state.floor===1?names:upper.names)[id]
  }
  if(!state.crafted)return (coarse?'Chạm Sổ':'Nhấn C')+' · Chế Bùa trấn linh'
  guide=clock
  return 'Về đồng hồ đầu hành lang · '+(coarse?'Chạm E':'Nhấn E')
 }
 function update(){
  const {floor,day,kills,bag,health,crafted,ward}=state
  const count=[0,2,4].filter(k=>state.clues.has(clueId(state,k))).length
  $('objective').innerHTML='<b>TẦNG '+floor+'　·　'+(day?'BAN NGÀY':'ĐÊM 03:17')+'</b>　Manh mối '+count+'/3　·　Vong '+kills+'/2<br>'+nextStop()
  $('items').innerHTML=(crafted?'<b>Bùa trấn linh</b>':labels.map((v,i)=>v+' ×'+bag[i]).join(' · '))+(ward?'　<b>◆ Hộ mệnh</b>':'')
  $('life').textContent='◆'.repeat(health)+'◇'.repeat(3-health)
  $('fire').hidden=day;$('pick').hidden=!day
  seal.visible=crafted
  slips.forEach((o,i)=>{o.visible=!crafted;o.material.color.set(bag[i]?0xffdb8f:0x837568)})
 }
 // Guide the player through doorways, not straight through the walls.
 function compass(){
  const arrow=$('bearing')
  if(!guide){arrow.hidden=true;return}
  let {x,z}=guide
  const here=-4+Math.round((pos.z+4)/8)*8
  if(abs(pos.x)>1.72&&(x*pos.x<=0||abs(z-here)>3.99)){
   x=0;z=here
  }else if(abs(pos.x)<1.9&&abs(x)>2&&abs(pos.z-z)>.72){
   x=0
  }
  const d=hypot(x-pos.x,z-pos.z)
  arrow.hidden=d<1.24
  arrow.style.transform='rotate('+(Math.atan2(x-pos.x,pos.z-z)+yaw)+'rad)'
 }
 function nearest(){return items.find(it=>it.group.visible&&hypot(it.x-pos.x,it.z-pos.z)<1.66)}
 function spawn(){
  if(state.day||ghost.visible||state.kills>=2||!state.health)return
  ghost.visible=true
  spirit.body.position.set(0,0,0);hunter.body.position.set(0,0,0);aura.visible=true
  spirit.body.visible=!state.kills;hunter.body.visible=!!state.kills
  phase=windup=pace=scrape=spawnDelay=0;stalk=state.kills?.64:1.27
  scares.stop()
  aura.material.color.set(state.kills?0xff2514:0x95e3ff)
  blackout=.86;sp.set(0,0,clamp(pos.z+(pos.z< -12?10.8:-10.8),-22.4,-1.3));appear=1.18
  if(state.kills){
   scares.scratch(-.82);api.sound(63,37,.28,2.3);message('Tiếng cào trên trần…')
  }else{
   api.sound(440,42,.16,2,'sawtooth');api.sound(1,1,.32,2,'noise',730);hit=.38
   message('Tiếng chân ngoài hành lang…')
  }
 }
 function make(){
  if(!api.active||banishing>0)return
  release();api.book()
 }
 function pick(){
  if(!api.active||!state.day)return
  if(atClock()){make();return}
  if(atLift()){
   if(!switchFloor(state)){message('Thang máy bị niêm · Hãy thu vong tầng 1');return}
   release();pos.set(0,1.59,-21.55);yaw=PI;pitch=-.06
   api.sound(685,560,.1,.84);showFloor();update()
   message(state.floor===2?'Tầng 2  ·  Khu lưu trữ':'Tầng 1  ·  Khoa Nội')
   return
  }
  const item=nearest()
  if(!item){message('Đến gần xe thuốc sáng vàng',1.3);return}
  if(!gather(state,item.room))return
  item.group.visible=false
  const id=clueId(state,item.room)
  api.sound(580,1030,.16,.56)
  message('+1 '+labels[item.i]+(id?'  ·  '+clues[id-1].title+'  ·  '+(coarse?'Sổ':'[C]'):''))
  update()
 }
 function act(action){
  if(action==='night'){
   if(!beginNight(state,atClock()))return false
   clearEncounter()
   pos.set(0,1.59,-1.42);yaw=0;pitch=-.06
   spawnDelay=3.6
   scares.prepare(state.floor)
   if(state.kills)scares.afterSeal()
   api.knock?.()
   message('03:17  ·  '+(state.kills?'Một tiếng gõ đáp':'Hai tiếng gõ'),2.4)
  }else if(action==='dawn'){
   if(banishing>0||!sunrise(state))return false
   clearEncounter()
   pos.set(0,1.59,-1.42);yaw=0;pitch=-.06
   message('Trời sáng  ·  Bùa và vật tư còn nguyên')
  }else{
   if(!craft(state,action))return false
   api.sound(226,904,.19,.92);api.sound(904,880,.12,1.46)
   message(action==='seal'?'Bùa đã kết  ·  Về bên đồng hồ':'Đã thắt Nút hộ mệnh')
  }
  update()
  return true
 }
 const distance=()=>hypot(sp.x-pos.x,sp.z-pos.z)
 const aligned=()=>aimed()&&focus>=1
 function aimed(){
  if(state.day||appear>0||!ghost.visible||phase>0||banishing>0||distance()>8)return false
  let v=new T.Vector3(sp.x,sp.y+1.24,sp.z).sub(pos)
  if(v.normalize().dot(camera.getWorldDirection(new T.Vector3()))<.925&&distance()>1.13)return false
  for(let i=0;i<=30;i++)if(!walkable(pos.x+(sp.x-pos.x)*i/30,pos.z+(sp.z-pos.z)*i/30,0,true))return false
  return true
 }
 function fire(){
  if(!api.active||state.day||banishing>0||!state.crafted)return
  if(!aligned()){message(aimed()?'Đợi tâm ngắm đỏ':'Ngắm vong trong phạm vi 8 m',1.2);return}
  state.crafted=false;banishing=1.5;cast=.58;flash=api.flashes?1.1:0;api.sound(1670,110,.32,2,'triangle');api.sound(0,0,.94,1.7,'noise',1200);api.sound(88,26,.63,2)
  message('Trấn linh  ·  Thu vong!');update()
 }
 function walkable(x,z,p=.235,wallsOnly=false){
  if(abs(x)>6.88-p||z>-.1-p||z< -23.9+p)return false
  if(wallsOnly)return !(abs(abs(x)-2)<.12&&abs(z+4+8*Math.round((-z-4)/8))>.89||abs(x)>2&&abs(z-8*Math.round(z/8))<.1)
  return !(state.floor===1?solids:upper.solids).some(([l,r,a,b])=>x>l-p&&x<r+p&&z>a-p&&z<b+p)
 }
 function lock(){
  if(!matchMedia('(pointer:coarse)').matches&&document.pointerLockElement!==el)try{el.requestPointerLock()?.catch(()=>{})}catch{}
 }
 addEventListener('keydown',e=>{
  if(!api.active||e.repeat||e.defaultPrevented)return
  keys[e.code]=true
  if(e.code==='KeyE')pick()
  if(e.code==='KeyC'){e.preventDefault();make()}
  if(e.code==='Space'){e.preventDefault();fire()}
 })
 addEventListener('keyup',e=>keys[e.code]=false)
 addEventListener('blur',()=>{if(api.active)api.pause()})
 document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement&&api.active)api.pause()})
 function turn(dx,dy){yaw-=dx*.0026*api.sens;pitch=clamp(pitch-dy*.0026*api.sens,-1.39,1.39)}
 document.addEventListener('mousemove',e=>{if(api.active&&(document.pointerLockElement===el||drag))turn(e.movementX,e.movementY)})
 el.onmousedown=e=>{
  if(!api.active||e.button!==0)return
  if(document.pointerLockElement===el)fire()
  else{drag=true;lock();if(state.crafted&&aligned())fire()}
 }
 window.addEventListener('mouseup',()=>drag=false)
 const stick=$('stick')
 stick.onpointerdown=e=>{if(!api.active)return;joystick=e.pointerId;stick.setPointerCapture(joystick);stick.onpointermove(e)}
 stick.onpointermove=e=>{if(e.pointerId===joystick){let r=stick.getBoundingClientRect();moveX=clamp((e.clientX-r.x-r.width/2)/38,-1,1);moveZ=clamp((e.clientY-r.y-r.height/2)/38,-1,1)}}
 stick.onlostpointercapture=()=>{moveX=moveZ=0;joystick=null}
 el.onpointerdown=e=>{if(api.active&&e.pointerType==='touch'){e.preventDefault();look=e}}
 el.onpointermove=e=>{if(look?.pointerId===e.pointerId){turn((e.clientX-look.clientX)*2,(e.clientY-look.clientY)*2);look=e}}
 el.onpointercancel=el.onpointerup=e=>{if(e.pointerId===look?.pointerId)look=null}
 $('pick').onclick=pick;$('make').onclick=make;$('fire').onclick=fire
 const roomZ=z=>-4+Math.round((z+4)/8)*8
 function chase(dt){
  let dist=distance(),dx=pos.x,dz=pos.z
  // The first spirit slips out of sight. The crawler plants its feet, then sprints.
  const bearing=Math.atan2(pos.x-sp.x,pos.z-sp.z)-yaw
  const pan=-sin(bearing)
  if(appear<=0&&attack<=0)stalk-=dt
  if(!state.kills&&stalk<=0&&dist>2.4&&dist<7.4&&cos(bearing)>.54){
   phase=.84;spirit.body.visible=aura.visible=false;stalk=5+rand()*4
   scares.hush(.84);scares.breath(-.82);blackout=.16
  }
  if(phase>0){
   phase-=dt
   if(phase>0)return
   spirit.body.visible=aura.visible=true;blackout=.13;scares.scratch(pan);appear=.32
  }
  if(state.kills&&stalk<=0&&dist>2.1&&dist<8.8&&attack<=0&&!banishing){
   stalk=4.3+rand()*2;windup=1.84
   scares.hush(.95);scares.scratch(pan);api.sound(63,156,.19,1.2,'triangle',600,pan)
  }
  const winding=windup>.76,dashing=windup>0&&!winding
  if(windup>0){
   windup-=dt
   if(winding&&windup<=.76){scares.scratch(pan);blackout=.22;api.sound(119,33,.34,1.38)}
  }
  let inRoom=abs(sp.x)>1.5,targetRoom=abs(pos.x)>1.7
  if(inRoom&&!(targetRoom&&pos.x*sp.x>0&&roomZ(sp.z)===roomZ(pos.z))){
   dz=roomZ(sp.z);dx=abs(sp.z-dz)>.26?Math.sign(sp.x)*2.6:0
  }else if(!inRoom&&targetRoom){
   dz=roomZ(pos.z);dx=abs(sp.z-dz)>.34?0:pos.x
  }else if(inRoom&&abs(sp.x)<2.38) {dx=Math.sign(sp.x)*2.7;dz=roomZ(sp.z)}
  let d=hypot(dx-sp.x,dz-sp.z),speed=(state.kills?1.58:1.06)*(sin(time*3)>.85?1.9:1)
  if(winding)speed=0
  if(dashing)speed=4.14
  if(state.kills&&dist<10&&scrape<=0&&appear<=0&&attack<=1.6&&!winding){
   scrape=dashing?.172:.42+rand()*.25;scares.scratch(pan,.4+.56*clamp(1-dist/9,0,1))
  }
  const moving=appear<=0&&attack<2.5&&d>.035&&dist>.65
  pace=T.MathUtils.damp(pace,moving?speed:0,10,dt)
  if(moving){sp.x+=(dx-sp.x)/d*speed*dt;sp.z+=(dz-sp.z)/d*speed*dt}
  ghost.rotation.y=Math.atan2(pos.x-sp.x,pos.z-sp.z)
  ghost.rotation.z=state.kills?0:.018*sin(time*4)
  const lunge=attack>4.38?sin((5-attack)*5.06):0
  if(state.kills)hunter.pose(time,dt,pace,winding?sin((1.84-windup)*2.9):0,lunge)
  else spirit.pose(time,dist,false,attack)
  sp.y=state.kills?0:.013+.021*sin(time*3.5)
  // During a hit, bring the attacker into the light without crossing the near plane.
  const gap=Math.max(0,Math.min(dist-(state.kills?.86:.68),.23))*lunge
  const active=state.kills?hunter.body:spirit.body
  active.position.z=gap-Math.max(0,(state.kills?.85:.59)-dist)
  active.position.y=state.kills?.07*lunge:0
  if(state.kills&&lunge>0)active.rotation.z=.09*lunge
  else active.rotation.z=0
  if(dist<9&&beat<=0&&!winding){
   beat=.35+.095*dist;api.sound(103,32,.52,.32);api.sound(0,0,.08,.62,'noise',1500)
   if(dist<4.8){
    api.sound(state.kills?125:243,state.kills?56:212,.057,.91,'triangle',680,pan)
    if(rand()<.35)scares.breath(pan)
   }
  }
  if(dist<1.05&&attack<=0&&appear<=0&&walkable((pos.x+sp.x)/2,(pos.z+sp.z)/2,0,true)){
   const protectedHit=state.ward
   strike(state);hit=protectedHit?.3:1;attack=5;shock=.52;windup=0;scares.impact();api.sound(state.kills?522:1240,72,.15,1,'sawtooth',550,pan);api.sound(0,0,.41,1.2,'noise',state.kills?980:2240,pan);update()
   yaw=Math.atan2(pos.x-sp.x,pos.z-sp.z);pitch=state.kills?-.15:0
   if(!state.health){api.finish(false);return}
   message(protectedHit?'Nút hộ mệnh đã đỡ một đòn':coarse?'Lùi lại!':'Lùi lại!  ·  Chạy bằng Shift',1.4)
  }
 }
 function tick(dt){
  if(state.health<=0||state.kills>=2)return
  time+=dt;beat-=dt;scrape-=dt;shock=Math.max(0,shock-dt);attack-=dt;appear-=dt;flash=Math.max(0,flash-dt);hit=Math.max(0,hit-dt);cast=Math.max(0,cast-dt)
  if((msgTime-=dt)<=0)$('notice').textContent=''
  let x=(keys.KeyD?1:0)-(keys.KeyA?1:0)+moveX,z=(keys.KeyS?1:0)-(keys.KeyW?1:0)+moveZ
  let run=(keys.ShiftLeft||keys.ShiftRight)&&stamina>0&&!!(x||z)
  stamina=clamp(stamina+dt*(run?-1:.55),0,4)
  let speed=dt*(run?4.45:2.65)/Math.max(1,hypot(x,z))
  let nx=pos.x+speed*(cos(yaw)*x+sin(yaw)*z),nz=pos.z+speed*(-sin(yaw)*x+cos(yaw)*z)
  if(walkable(nx,pos.z))pos.x=nx
  if(walkable(pos.x,nz))pos.z=nz
  if(x||z){
   bob+=speed*4.65
   if((step-=dt)<=0){step=run?.3:.48;api.sound(109,42,.14,.23);api.sound(0,0,.17,.28,'noise',350)}
  }
  pos.y=1.59+.023*sin(bob)+.006*sin(time*2)
  const recoil=api.flashes?Math.max(hit,scares.shake):0
  camera.rotation.set(pitch+recoil*.027*sin(time*56),yaw,recoil*.04*cos(time*35),'YXZ')
  const fov=72-(api.flashes?12*sin(shock*6.04)+scares.shake*5:0)
  if(camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix()}
  hand.position.set(Math.min(.208,.18*camera.aspect)+.007*sin(bob*.5)-cast*.18,-.214+.006*cos(bob)+.004*sin(time*2)+cast*.19,-.424-cast*.23)
  hand.position.y-=shock*.25+.022*scares.tension
  hand.rotation.set(-.08,.19,.067+.031*sin(time*1.7)-cast*.46)
  for(let room of (state.floor===1?rooms:upper.rooms)){
   let visible=abs(pos.z-room.z)<(abs(pos.x)<2?6:4.2)&&pos.x*room.s>-2.25
   room.objects.forEach(o=>o.visible=visible)
  }
  if(!state.day){
   scares.tick(dt,time,ghost.visible,state.kills,ghost.visible?distance():Infinity)
   if(spawnDelay>0)spawnDelay=Math.max(0,spawnDelay-dt)
   if(!ghost.visible&&!spawnDelay&&!scares.active)spawn()
  }
  blackout=Math.max(0,blackout-dt)
  if(!state.day&&ghost.visible){
   if(banishing>0){
    banishing-=dt;ghost.scale.set(1+sin(time*92)*.13,Math.max(.01,banishing/1.5),1);ghost.rotation.y+=dt*8
    fragments.forEach((o,i)=>{
     let q=1-banishing/1.5,r=.24+q*1.24,t=i*2.4+q*7
     o.visible=banishing>0
     o.position.set(sp.x+sin(t)*r,sp.y+.39+i*.039+q*1.76,sp.z+cos(t)*r)
     o.rotation.set(i+q*5,t,q*4);o.material.opacity=1-q*q
    })
    if(banishing<=0){
     sunrise(state,true)
     clearEncounter();update()
     api.knock?.()
     if(state.kills===2)api.finish(true)
     else api.dawn()
     return
    }
   }else chase(dt)
  }
  if(!state.health)return
  for(let it of items){it.group.position.y=1.29+.054*sin(time*2.4);it.group.rotation.y=it.i===0?PI/2+sin(time)*.64:time}
  let flick=!state.day&&api.flashes&&(blackout>0||scares.dark||sin(time*2.57)>.8&&rand()<.28)
  lamps[1].intensity=state.day?3.7:flick?.2:7;torch.intensity=state.day?6:flick?2:28
  hunter.light(time,torch.intensity,flash);animateMaterials(time,flash,torch.intensity,0);burst.intensity=flash*26;burst.position.set(pos.x-sin(yaw)*1.3,1.7,pos.z-cos(yaw)*1.3)
  dust.position.y=.21*sin(time*.45)
  compass()
  const tracking=aimed()
  focus=tracking?Math.min(1,focus+dt/(state.kills?.82:.68)):0
  const target=tracking&&focus>=1,near=nearest()
  $('aim').dataset.focus=target?'ready':tracking?'locking':''
  $('aim').style.setProperty('--lock',Math.round(focus*360)+'deg')
  $('fire').classList.toggle('ready',target)
  let prompt=''
  if(state.day){
   if(near)prompt='[E]  Nhặt '+labels[near.i]+(clueId(state,near.room)?' + manh mối':'')
   else if(atLift())prompt=state.kills===0?'Thang máy · Đang niêm phong':'[E]  '+(state.floor===1?'Lên tầng 2':'Xuống tầng 1')
   else if(atClock()&&state.kills!==state.floor)prompt='[E]  Đồng hồ 03:17  ·  Mở sổ'
   else if(time<6)prompt=coarse?'Kéo trái để đi · Vuốt phải để nhìn':'W A S D  ·  Di chuyển　　　 E  ·  Nhặt đồ　　　 C  ·  Mở sổ'
  }else if(target)prompt=coarse?'Tung bùa!':'[Space]  Tung bùa!'
  else if(tracking)prompt='Giữ tâm ngắm…'
  else if(windup>.76)prompt='Né sang bên!'
  else if(scares.active)prompt='Ảo ảnh  ·  Chưa thể trấn'
  $('prompt').textContent=prompt
  const pressure=api.flashes?Math.max(scares.tension,windup>0?.78:0,shock):0
  $('hurt').style.backgroundColor='rgba(0,5,10,'+(scares.dark&&api.flashes?.59:.13*pressure)+')'
  $('hurt').style.setProperty('--pain','rgba(183,0,0,'+Math.min(1,hit+(ghost.visible?Math.max(0,.45-distance()*.069):0))+')')
 }
 let last=performance.now()
 renderer.setAnimationLoop(now=>{
  let dt=Math.min(.095,(now-last)/1000);last=now
  if(!api.active){release();return}
  tick(dt);sync(state.day);renderer.render(scene,camera)
 })
 return {reset,lock,act,atClock,get state(){return state}}
}
