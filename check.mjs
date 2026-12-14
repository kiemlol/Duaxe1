import {pursuit,concealment} from './stealth.mjs'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {openCase,gather,switchFloor,craft,beginNight,sunrise,strike} from './case06.mjs'

function gatherKit(s){
 for(const k of [0,2,4])assert.equal(gather(s,k),true)
 assert.ok(craft(s,'seal'))
}

test('no early night, no duplicate loot, no daylight damage',()=>{
 const s=openCase()
 assert.equal(beginNight(s,true),false)
 assert.equal(switchFloor(s),false)
 for(const k of [1,3,5]){
  assert.equal(gather(s,k),true)
  assert.equal(gather(s,k),false)
 }
 assert.deepEqual(s.bag,[1,1,1])
 assert.equal(craft(s,'ward'),false)
 assert.equal(craft(s,'seal'),true)
 assert.equal(beginNight(s,true),false)
 assert.equal(sunrise(s,true),false)
 strike(s)
 assert.equal(s.health,3)
})

test('two dawns, correct floors, no repeat capture or missing supplies',()=>{
 const s=openCase()
 for(let floor=1;floor<=2;floor++){
  gatherKit(s)
  assert.equal(s.clues.size,3*floor)
  assert.equal(s.floor,floor)
  assert.equal(craft(s,'seal'),false)
  assert.equal(beginNight(s,false),false)
  assert.equal(beginNight(s,true),true)
  assert.equal(s.day,false)
  assert.equal(beginNight(s,true),false)
  assert.equal(gather(s,1),false)
  assert.equal(switchFloor(s),false)
  assert.equal(sunrise(s,true),true)
  assert.equal(s.kills,floor)
  assert.equal(s.day,true)
  assert.equal(s.crafted,false)
  assert.equal(beginNight(s,true),false)
  if(floor===1){
   assert.equal(switchFloor(s),true)
   assert.equal(switchFloor(s),true)
   assert.equal(gather(s,0),false)
   assert.equal(switchFloor(s),true)
  }
 }
 assert.deepEqual([...s.clues],[1,2,3,4,5,6])
 assert.equal(switchFloor(s),false)
 assert.equal(gather(s,1),false)
})

test('one-hit ward, retreat, death and retry restore the encounter checkpoint',()=>{
 const s=openCase()
 gatherKit(s)
 assert.equal(craft(s,'ward'),false)
 gather(s,1);gather(s,5)
 assert.ok(craft(s,'ward'))
 assert.deepEqual(s.bag,[0,0,0])
 assert.ok(beginNight(s,true))
 strike(s)
 assert.equal(s.health,3)
 assert.equal(s.ward,false)
 assert.ok(sunrise(s))
 assert.ok(s.crafted&&s.ward)
 assert.ok(beginNight(s,true))
 for(let i=0;i<5;i++)strike(s)
 assert.equal(s.health,0)
 assert.equal(sunrise(s,true),false)
 assert.ok(sunrise(s))
 assert.ok(s.day&&s.crafted&&s.ward&&s.health===3&&s.kills===0)
 assert.equal(s.taken.size,5)
 assert.ok(beginNight(s,true))
 assert.ok(sunrise(s,true))
 assert.ok(switchFloor(s))
 gatherKit(s)
 assert.ok(beginNight(s,true))
 for(let i=0;i<4;i++)strike(s)
 assert.ok(sunrise(s))
 assert.equal(s.kills,1)
 assert.equal(s.floor,2)
 assert.equal(s.clues.size,6)
})

test('all 720 pickup permutations allow both rituals even with eager crafting',()=>{
 let routes=0
 function simulate(order){
  if(order.length<6){
   for(let i=0;i<6;i++)if(!order.includes(i))simulate([...order,i])
   return
  }
  const s=openCase()
  for(let floor=1;floor<=2;floor++){
   for(const room of order){
    assert.ok(gather(s,room))
    craft(s,'ward');craft(s,'seal');craft(s,'ward')
    assert.ok(s.bag.every(n=>n>=0))
   }
   assert.ok(s.ward&&s.crafted)
   assert.ok(beginNight(s,true))
   strike(s)
   assert.equal(s.health,3)
   assert.ok(sunrise(s,true))
   if(floor===1)assert.ok(switchFloor(s))
  }
  assert.equal(s.kills,2)
  routes++
 }
 simulate([])
 assert.equal(routes,720)
})

test('only sight and sound can refresh the trail, then the spirit moves on',()=>{
 let visible=true
 const map={clear:()=>visible,patrol:[{x:-9,z:0},{x:9,z:0}]}
 const ai=pursuit(map),from={x:0,z:0},player={x:0,z:3}
 ai.update(.1,from,player,0,null,true,false)
 assert.equal(ai.mode,'hunt')
 visible=false;player.x=12;player.z=0
 for(let i=0;i<10;i++)ai.update(.1,from,player,0,null,true,false)
 assert.equal(ai.mode,'search')
 assert.deepEqual(ai.goal,{x:0,z:3})
 player.x=4
 ai.update(.1,from,player,0,null,true,true)
 assert.deepEqual(ai.goal,{x:4,z:0})
 player.x=7
 for(let i=0;i<75;i++)ai.update(.1,from,player,0,null,true,false)
 assert.equal(ai.mode,'patrol')
 assert.equal(ai.goal.x,-9)
 ai.reset(true)
 ai.update(.1,from,{x:4,z:0},0,null,true,true)
 assert.equal(ai.mode,'patrol','crawler hears sprint from closer range')
})

test('bed ignores quick touch slips and only rustles after sustained input',()=>{
 const bed=concealment()
 bed.enter({type:'bed'})
 for(let i=0;i<8;i++)assert.equal(bed.tick(.09,true),undefined)
 for(let i=0;i<20;i++)assert.equal(bed.tick(.09,false),undefined)
 assert.equal(bed.uneasy,false)
 const noise=Array.from({length:10},()=>bed.tick(.09,true)).filter(Boolean)
 assert.deepEqual(noise,['rustle'])
 bed.enter({type:'locker'})
 for(let i=0;i<40;i++)assert.equal(bed.tick(.09,true),undefined)
})

// Exercise actual Three objects, floor masks and controls without requiring a GPU.
// SSR transform injects only a renderer stub and a scoped driver in this test.
// Production modules never expose game state to the browser global.
for(const lite of [false,true])test('Three.js '+(lite?'lite':'standard')+': two floors, chases, furniture, hiding, touch and captures',async()=>{
 const {createServer}=await import('vite')
 const {hospital}=await import('./art/hospital.mjs')
 const glb=hospital(),nativeFetch=fetch
 const source=String.raw`
  class NullRenderer {
   domElement=document.getElementById('scene')
   shadowMap={}
   getContext(){return {getExtension:()=>${lite?'true':'null'},getParameter:()=>'swiftshader'}}
   setPixelRatio(){} setSize(){} setAnimationLoop(){}
  }
 `
 const server=await createServer({
  configFile:false,optimizeDeps:{noDiscovery:true,include:[]},server:{middlewareMode:true,hmr:false,watch:null},appType:'custom',
  plugins:[{name:'test-view',transform(code,id){
   if(!id.endsWith('/game.js'))return
   return source+code.replace('new T.WebGLRenderer','new NullRenderer').replace('/hospital.glb','http://test.local/hospital.glb')
    .replace('return {reset,lock,','return {drive:()=>('+journey.toString()+')(),reset,lock,')
  }}]
 })
 const saved=new Map()
 try{
  const blank=()=>{}
  const gradient={addColorStop:blank}
  const canvas=new Proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient},{get:(obj,k)=>obj[k]??blank})
  const elements=new Map()
  function element(id){
   if(!elements.has(id))elements.set(id,{
    style:{setProperty:blank},dataset:{},classList:{toggle:blank},prepend:blank,setPointerCapture:blank,
    getBoundingClientRect:()=>({x:0,y:0,width:98,height:98}),getContext:()=>canvas
   })
   return elements.get(id)
  }
  const events={}
  const environment={
   window:globalThis,self:globalThis,location:{href:"http://test.local/"},innerWidth:844,innerHeight:390,devicePixelRatio:1,
   document:{createElement:()=>element(Symbol()),getElementById:element,addEventListener:blank},
   addEventListener:(type,fn)=>{events[type]=fn},matchMedia:()=>({matches:true}),
   Path2D:class{},ProgressEvent:class{},fetch:async url=>url.url?.endsWith('/hospital.glb')?new Response(glb):nativeFetch(url),
   createImageBitmap:async()=>({width:8,height:8})
  }
  for(const key of Object.keys(environment))saved.set(key,Object.getOwnPropertyDescriptor(globalThis,key))
  Object.assign(globalThis,environment)
  const {init}=await server.ssrLoadModule('/game.js')
  const {journal}=await server.ssrLoadModule('/journal.js')
  const {spirits}=await server.ssrLoadModule('/case06-story.js')
  let book=0,dawn=0,finished=[]
  const game=await init({active:true,sens:1,flashes:false,hush:blank,sound:blank,book(){book++},finish(w){finished.push(w)},dawn(){dawn++}})
  game.reset()
  assert.ok(!journal(game.state,true,2).includes(spirits[0].trueName))
  assert.ok(journal(game.state,true,0).includes('Thiếu vật tư'))
  events.keydown({code:'KeyC',preventDefault:blank})
  assert.equal(book,1)
  game.drive()
  assert.equal(dawn,1)
  assert.deepEqual(finished,[false,true])
  for(const spirit of spirits)assert.ok(journal(game.state,true,2).includes(spirit.trueName))
  game.reset()
  assert.equal(game.state.floor,1)
  assert.equal(game.state.kills,0)
  assert.ok(game.state.day&&!game.state.taken.size)
 }finally{
  for(const [key,descriptor] of saved){
   if(descriptor)Object.defineProperty(globalThis,key,descriptor)
   else delete globalThis[key]
  }
  await server.close()
 }
})

function journey(){
 const ok=(condition,label)=>{if(!condition)throw Error(label)}
 const frames=n=>{for(let i=0;i<n;i++)tick(.025)}
 const walk=(axis,to)=>{
  yaw=0
  let n=0
  while(Math.abs(pos[axis]-to)>.09&&n++<500){
   keys={[axis==='x'?(pos.x<to?'KeyD':'KeyA'):(pos.z<to?'KeyS':'KeyW')]:true}
   frames(1)
  }
  keys={}
  ok(n<500,'blocked: '+axis+' '+to+' at '+pos.toArray())
 }
 const escapeDrill=f=>{
  const place=p=>pos.set(p.x,1.59,p.z)
  const stage=()=>{
   pos.set(0,1.59,-1.42)
   ok(act('night'),'night rehearsal')
   spawn();appear=0;stalk=99
   ok(ghost.visible&&walkable(sp.x,sp.z,.21),'valid spawn')
  }
  // Walk both ways using real keyboard movement, no position shortcuts.
  for(const side of [-1,1]){
   walk('z',-4);walk('x',side*7.72);walk('z',-12);walk('x',0)
   walk('x',side*10.45);walk('z',-4);walk('x',0)
  }
  for(const spot of escape.spots){
   ok(walkable(spot.exit.x,spot.exit.z),'solid hide exit '+spot.id)
   ok(escape.findSpot(spot.exit)?.type===spot.type,'no interaction '+spot.id)
  }
  for(const type of ['bed','locker']){
   const target=escape.spots.find(s=>s.type===type)
   ok(target,'missing '+type)
   place(target.exit);frames(20)
   $('pick').onclick()
   ok(hide.spot?.type===type&&!hand.visible,'practice '+type)
   frames(12);$('pick').onclick()
   ok(!hide.spot&&hand.visible&&walkable(pos.x,pos.z),'exit '+type)
   stage()
   place(target.exit)
   sp.set(0,0,pos.z< -12?-1.4:-21)
   frames(1)
   ok(!observed(),'entry should be concealed')
   $('pick').onclick()
   ok(hide.spot?.type===type,'night '+type)
   const spot=hide.spot
   turn(1800,500);fire()
   ok(state.crafted&&Math.abs(yaw-spot.yaw)<1.4,'limited peek, no cast')
   sp.set(spot.exit.x,0,spot.exit.z)
   frames(70)
   ok(hide.spot&&state.ward&&state.health===3&&!$('pick').hidden&&$('fire').hidden,'unseen shelter')
   if(type==='bed'){
    sp.set(spot.exit.x,0,spot.exit.z)
    $('stick').onpointerdown({pointerId:8,clientX:49,clientY:10})
    frames(34)
    ok(trail.mode==='expose','sheet noise')
    $('stick').onpointerup()
   }else{
    $('pick').onclick();ok(!hide.spot,'exit locker')
    sp.set(pos.x,0,pos.z)
    frames(16)
    ok(observed(),'witness in front of cabinet')
    $('pick').onclick()
    ok(hide.spot&&trail.mode==='expose','witnessed entry')
   }
   sp.set(spot.exit.x,0,spot.exit.z)
   frames(42)
   ok(!hide.spot&&attack>0&&hand.visible&&walkable(pos.x,pos.z),'uncovered with time to flee')
   ok(act('dawn')&&state.ward&&state.health===3,'rehearsal reset')
  }
  stage()
  // A curtain between two valid points closer than melee range must
  // block attack and casting. Check the whole segment, not just its centre.
  pos.set(-9.1,1.59,-8.45);sp.set(-9.1,0,-7.57);yaw=0
  yaw=Math.atan2(pos.x-sp.x,pos.z-sp.z)
  camera.rotation.set(0,yaw,0,'YXZ')
  ok(walkable(pos.x,pos.z)&&walkable(sp.x,sp.z,.21),'fixture clearance')
  ok(distance()<1.05&&!escape.clear(sp,pos,0,true)&&!aimed(),'screen occludes sight')
  frames(2);ok(state.ward&&attack<=0,'screen blocks melee')
  sp.set(-9.1,0,-6.65);pos.set(-9.1,1.59,-9.35)
  trail.update(.025,sp,pos,0,null,true,true)
  ok(trail.mode==='search','heard across partition')
  if(f===2){windup=.76;dashGoal={x:pos.x,z:pos.z}}
  let crossed=false
  for(let i=0;i<340&&attack<=0;i++){
   const before={x:sp.x,z:sp.z}
   tick(i%3===0?.095:.025)
   ok(walkable(sp.x,sp.z,.21)&&escape.clear(before,sp,.21,false),'enemy crossed a solid')
   if(before.z>-8&&sp.z<=-8){
    ok(Math.abs(sp.x+9.1)>1,'routed around the curtain')
    crossed=true
   }
   if(!crossed)ok(state.ward,'attacked through curtain')
  }
  ok(crossed&&attack>0&&!state.ward,'pursuit recovered after detour')
  ok(act('dawn')&&state.ward,'retry after chase')
 }
 const safe=()=>{
  frames(900)
  ok(state.day&&!ghost.visible&&!hunter.body.visible&&!spirit.body.visible&&!scares.active&&sun.visible,'daylight safety')
 }
 $('stick').onpointerdown({pointerId:1,clientX:49,clientY:10})
 frames(24);$('stick').onlostpointercapture()
 const stop=pos.z
 frames(24);ok(stop< -2.5&&pos.z===stop,'touch walk and release')
 el.onpointerdown({pointerId:2,pointerType:'touch',preventDefault(){},clientX:500,clientY:200})
 el.onpointermove({pointerId:2,clientX:585,clientY:210})
 el.onpointercancel({pointerId:2})
 ok(Math.abs(yaw)>.2&&look===null,'touch look and cancel')
 reset()
 for(let f=1;f<=2;f++){
  safe()
  ok(upper.group.visible===(f===2)&&state.floor===f,'floor mask')
  for(let i=0;i<6;i++){
   walk('z',-4-8*Math.floor(i/2))
   walk('x',i%2?4.5:-4.5)
   ok(nearest()?.room===i,'cart '+i)
   $('pick').onclick()
   ok(!nearest(),'consumed item')
   walk('x',0)
  }
  safe()
  ok(act('seal')&&(state.ward||act('ward')),'both recipes')
  ok(!act('night'),'must visit clock')
  walk('z',-1.4)
  escapeDrill(f)
  if(f===1){
   ok(act('night'),'night one')
   frames(1750)
   ok(state.health===0,'death before retry')
   ok(act('dawn')&&state.health===3&&state.crafted&&state.ward,'retry supplies')
   safe()
  }
  ok(act('night')&&!state.day,'clock trigger')
  fire();ok(state.crafted,'early cast')
  let vanishes=false,rush=false
  for(let i=0;i<850&&!aligned();i++){
   if(ghost.visible){
    yaw=Math.atan2(pos.x-sp.x,pos.z-sp.z)
    pitch=Math.atan2(sp.y+1.24-pos.y,distance())
   }
   frames(1)
   if(phase>0)vanishes=true
   if(windup>0)rush=true
  }
  ok(f===1?vanishes:rush,'spirit-specific behavior')
  ok(aligned(),'lock-on')
  $('fire').onclick()
  ok(banishing>0&&!state.crafted,'cast')
  frames(70);safe()
  ok(state.kills===f,'record')
  if(f===1){
   walk('z',-22.1)
   pick()
  }
 }
}

if(process.argv.includes('--browser'))test('browser: panel, journal and controls',async()=>{
 const {chromium}=await import('playwright')
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--enable-unsafe-swiftshader']})
 try{
  for(const touch of [false,true]){
   const page=await browser.newPage({viewport:{width:844,height:390},hasTouch:touch})
   const errors=[]
   page.on('pageerror',error=>errors.push(error))
   await page.goto(process.env.GAME_URL||'http://localhost:5173')
   await page.click('#start')
   await page.click('.chapter #content button')
   if(touch)await page.tap('#make')
   else await page.keyboard.press('c')
   await page.waitForSelector('aside.ledger')
   assert.ok(await page.isDisabled('[data-action=night]'))
   for(let tab of [1,2,0]){
    await page.click('[data-tab="'+tab+'"]')
    assert.equal(await page.getAttribute('[data-tab="'+tab+'"]','aria-pressed'),'true')
   }
   await page.click('#close')
   if(touch)await page.tap('#pause')
   else await page.keyboard.press('p')
   await page.waitForSelector('aside:visible')
   assert.deepEqual(errors,[])
   await page.close()
  }
 }finally{await browser.close()}
})
