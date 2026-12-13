import {chromium} from 'playwright'
let b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
try{
let p=await b.newPage({viewport:{width:960,height:540}})
p.on('pageerror',console.log);p.on('console',m=>console.log(m.text().slice(0,300)))
await p.route('**/game.js*',async route=>{
 const r=await route.fetch()
 await route.fulfill({response:r,body:(await r.text()).replace('return {reset,lock}',`
 window.test=fn=>eval(fn)
 return {reset,lock}`)})
})
await p.goto('http://localhost:5173')
await p.click('#start')
await p.waitForFunction(()=>window.test)
async function run(cmd,screen){
 console.log(cmd,await p.evaluate(cmd=>window.test(cmd),cmd))
 if(screen){await p.waitForTimeout(1000);await p.screenshot({path:'/tmp/'+screen+'.png'})}
}
await run(`(()=>{
 const assert=(value,label)=>{if(!value)throw Error(label)}
 const frames=n=>{for(let j=0;j<n;j++)tick(.025)}
 reset()
 frames(103);assert(scares.active==='cross','hall apparition missing')
 frames(65);assert(!scares.active&&!ghost.visible,'cross must end')
 pos.set(-4.64,1.59,-4);yaw=-Math.PI/2;pick();frames(40)
 assert(scares.active==='threshold','door apparition missing')
 frames(55);assert(!scares.active&&health===3,'door failed')
 pos.set(0,1.59,-5.2);yaw=0;frames(120)
 assert(scares.bedStage===3,'sheet failed')
 reset();pos.set(-4.64,1.59,-4);yaw=Math.PI/2;pick();pos.x=-3.24;frames(5)
 assert(scares.active==='blind','backward escape missed')
 frames(40);assert(!scares.active&&health===3,'blind did damage')
 reset();spawn();appear=0;stalk=0;sp.set(0,0,-5);frames(4)
 assert(!spirit.body.visible&&!aligned(),'invisible target')
 frames(40);assert(spirit.body.visible,'did not come back')
 reset();kills=1;scares.afterSeal();requestSpawn();frames(50)
 assert(!ghost.visible&&scares.active==='ceiling','unsafe overlap')
 frames(98);assert(ghost.visible&&hunter.body.visible&&!spirit.body.visible,'wrong ghost')
 appear=0;stalk=0;sp.set(0,0,-6);frames(5);assert(windup>0&&sp.z===-6,'no crouch')
 frames(54);assert(sp.z>-5,'charge failed')
 reset()
 return 'Hall, threshold, bed, blind spot, phase, ceiling and charge passed'
})()`)
await run(`(()=>{
 reset()
 const walk=(key,n)=>{
  yaw=0;keys={[key]:true,ShiftLeft:true}
  for(let i=0;i<n;i++)tick(.025)
  keys={}
 }
 const go=(axis,to)=>{
  let attempts=0
  while(Math.abs(pos[axis]-to)>.07&&attempts++<200){
   walk(axis==='x'?(pos.x<to?'KeyD':'KeyA'):(pos.z<to?'KeyS':'KeyW'),1)
  }
  if(attempts>200)throw Error('Blocked '+pos.toArray())
 }
 for(let i=0;i<6;i++){
  console.log("visit",i,health,kills,time,sp.toArray().join())
  go('z',-4-8*Math.floor(i/2))
  go('x',i%2?4.5:-4.5)
  if(!nearest())throw Error('Item '+i)
  pick()
  if(i===2||i===5)make()
  go('x',0)
  if(crafted){
   for(let j=0;j<400&&!aligned();j++){
    yaw=Math.atan2(pos.x-sp.x,pos.z-sp.z)
    tick(.025)
   }
   console.log("fire",health,crafted,aligned(),pos.toArray().join(),sp.toArray().join())
   fire()
   for(let j=0;j<65;j++)tick(.025)
   yaw=pitch=0
  }
 }
 if(kills!==2||health<=0)throw Error('Failed '+kills+' '+health)
 return {kills,health}
})()`)
console.log(await p.locator('aside').innerText())
await p.click('#content button:first-child')
await run('sp.set(0,0,-1.6);ghost.visible=true;for(let i=0;i<3;i++){attack=0;tick(.05)};if(health!==0)throw Error("Death"); health')
console.log(await p.locator('aside').innerText())
}finally{await b.close()}
