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

// Exercise actual Three objects, floor masks and controls without requiring a GPU.
// SSR transform injects only a renderer stub and a scoped driver in this test.
// Production modules never expose game state to the browser global.
test('two floors in Three.js, HUD, touch, pursuit, captures, reset',async()=>{
 const {createServer}=await import('vite')
 const {hospital}=await import('./art/hospital.mjs')
 const glb=hospital(),nativeFetch=fetch
 const source=String.raw`
  class NullRenderer {
   domElement=document.getElementById('scene')
   shadowMap={}
   getContext(){return {getExtension:()=>null}}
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
