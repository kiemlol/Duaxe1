// Pursuer perception is independent of the canvas. Coordinates are copied:
// a last sighting is a point in the corridor, never a live player reference.
const dist=(a,b)=>Math.hypot(b.x-a.x,b.z-a.z)
const point=({x,z})=>({x,z})
const radius=.21

export function pursuit(map){
 let mode,goal,remaining,scan,index,inspection,waypoint,replan,crawler
 function reset(isCrawler=false){
  crawler=isCrawler
  goal={x:0,z:-1.42}
  mode='patrol';index=-1
  remaining=scan=inspection=replan=0
  waypoint=null
 }
 reset()
 function sees(from,player,heading){
  const d=dist(from,player)
  if(d>14||!map.clear(from,player,0,true))return false
  // Peripheral vision during a chase, narrower cone when looking for a trail.
  const projection=(player.x-from.x)*Math.sin(heading)+(player.z-from.z)*Math.cos(heading)
  return d<2.1||projection>d*(mode==='hunt'?-.28:.16)
 }
 function witness(spot){
  goal=point(spot.exit);mode='expose'
  remaining=12;inspection=0;replan=0
 }
 function leave(){
  if(mode==='expose')lose()
 }
 function lose(){
  mode='search';remaining=crawler?5.8:7;scan=crawler?1.65:2.18;replan=0
 }
 function patrol(from){
  mode='patrol';replan=0
  const route=map.patrol
  // Never choose the next waypoint from the concealed player's coordinates.
  for(let i=0;i<route.length;i++){
   index=(index+1)%route.length
   goal=route[index]
   if(dist(from,goal)>1)break
  }
 }
 // Only visual contact or a fresh footfall can update the trail. A door,
 // a curtain, or a corner breaks sight. A sprint can still be heard nearby.
 function update(dt,from,player,heading,hidden,canSee,footstep){
  if(hidden&&mode==='expose'){
   remaining-=dt
   if(dist(from,goal)<1.13&&map.clear(from,goal,0,false)){
    inspection+=dt
    if(inspection>.95){lose();return 'uncover'}
   }
   if(remaining<=0)lose()
   return
  }
  if(!hidden&&canSee&&sees(from,player,heading)){
   if(mode!=='hunt')replan=0
   goal=point(player);mode='hunt'
   return
  }
  if(mode==='hunt')lose()
  if(!hidden&&footstep){
   const hearing=crawler?5:8
   if(dist(from,player)<hearing*(map.clear(from,player,0,true)?1:.62)){
    goal=point(player);lose()
   }
  }
  if(mode==='search'){
   remaining-=dt
   if(dist(from,goal)<.44)scan-=dt
   if(remaining<=0||scan<=0)patrol(from)
  }else if(dist(from,goal)<.5)patrol(from)
 }
 // A charge commits to a point. Even a long frame cannot hop over a screen.
 // Normal turns follow the same navigation data as the player.
 function steer(dt,from,charge=null){
  if(charge)return charge
  replan-=dt
  if(map.clear(from,goal,radius,false))return goal
  if(!waypoint||replan<=0||dist(from,waypoint)<.09||!map.clear(from,waypoint,radius,false)){
   waypoint=map.next(from,goal,radius);replan=.22
  }
  return waypoint||from
 }
 function advance(from,to,amount){
  const d=dist(from,to)
  if(d<.001||amount<=0)return false
  const k=Math.min(1,amount/d)
  const step={x:from.x+(to.x-from.x)*k,z:from.z+(to.z-from.z)*k}
  if(!map.walkable(step.x,step.z,radius)||!map.clear(from,step,radius,false)){
   replan=0
   return false
  }
  from.x=step.x;from.z=step.z
  return true
 }
 return {reset,sees,witness,leave,update,steer,advance,
  get goal(){return goal},get mode(){return mode},get inspecting(){return inspection>0}}
}

// The movement held on entry is discarded by the input layer; on a bed a
// fresh, sustained attempt to move rustles the sheet. Peeking is always safe.
export function concealment(){
 let spot,age,restless,wait
 function reset(){spot=null;age=restless=wait=0}
 reset()
 function enter(s){spot=s;age=restless=0;wait=.24}
 function exit(forced=false){spot=null;restless=0;wait=forced?1.45:.35}
 function tick(dt,motion){
  wait=Math.max(0,wait-dt)
  if(!spot)return
  age+=dt
  if(spot.type!=='bed'||age<.5)return
  restless=Math.max(0,restless+dt*(motion?1:-1.7))
  if(restless>.82){restless=0;return 'rustle'}
 }
 return {enter,exit,tick,reset,get spot(){return spot},get ready(){return !wait},
  get uneasy(){return restless>.16},get age(){return age}}
}
