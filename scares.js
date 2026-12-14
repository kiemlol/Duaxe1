import * as T from 'three'
const {sin,cos,PI,abs,random}=Math
const {smoothstep,clamp}=T.MathUtils

// Apparitions run on the game clock, so pausing also freezes delayed cues.
export function haunt({api,camera,phantom,overhead,walkable,clear,model,put}){
 const pos=camera.position,A=phantom.body,B=overhead.body
 const dir=new T.Vector3(),from=new T.Vector3(),toward=new T.Vector3()
 const tone=api.sound
 let moment,age,delay,side,stage,silence,once,knock,bedTimer,awoken,bedStage
 let shake=0,dim=0,next,whisper
 const beds=[-8,-16].map(z=>{
  const bed=put(new T.Group(),-1.16,.854,z,.15)
  const torso=model('WindingSheet',0,0,0,0,bed)
  const legs=model('SheetLegs',0,0,0,0,bed)
  legs.rotation.x=-PI/2
  return {bed,torso}
 })
 function reset(){
  A.visible=B.visible=false;moment='';age=0;next=1.6+random()*.7
  stage=0;once=new Set();silence=shake=dim=0;bedTimer=bedStage=0;awoken=null
  for(const {bed,torso} of beds){bed.visible=false;torso.rotation.set(-PI/2,0,0)};whisper=7+random()*4
  overhead.reset();api.hush()
 }
 function prepare(floor){
  for(const {bed} of beds)bed.visible=floor===1
 }
 function hush(span){
  silence=span;api.hush(.045)
 }
 function impact(pan=0){
  tone(113,26,.48,1.7);tone(0,0,.52,.7,'noise',410,pan)
  tone(0,0,.29,.29,'noise',2430,pan);tone(1704,223,.073,.73,'triangle',500,pan)
  shake=.5;dim=.17
 }
 function scratch(pan,amp=1){
  tone(0,0,.26*amp,.24,'noise',1600,pan)
  tone(312,67,.081*amp,.22,'triangle',600,pan)
  tone(85,39,.18*amp,.38,'sine',600,pan)
 }
 function breath(pan){
  tone(0,0,.135,1.55,'noise',1190,pan)
  tone(0,0,.22,1.68,'noise',365,pan)
  tone(184,120,.044,1.33,'triangle',400,pan)
 }
 function begin(name){
  moment=name;age=0;stage=0;A.visible=B.visible=false
  once.add(name);knock=0
 }
 function stop(){
  A.visible=B.visible=false;moment='';next=3.2+random()*2
 }
 function firstPickup(item){
  begin('threshold')
  delay=.4+random()*.5;side=Math.sign(item.x)
  from.set(side*2.08,0,item.z-.15)
  hush(2.5);breath(-side*.81)
 }
 function afterSeal(){
  begin('ceiling');delay=.78+random()*.54;hush(2.6)
 }
 function forward(){
  camera.getWorldDirection(dir);dir.y=0;dir.normalize()
 }
 function space(max){
  let d=.2
  for(;d<max;d+=.1)if(!walkable(pos.x+dir.x*d,pos.z+dir.z*d,.17,false))break
  return d-.15
 }
 // Only one of the two gurneys moves per run. A sightline and distance check
 // prevent the set piece being spent behind the player or through a wall.
 function gurney(dt,t,danger){
  if(bedStage===3)return
  if(!awoken&&danger>2.45&&!moment&&next<3.1&&abs(pos.x)<1.78){
   for(const obj of beds){
    toward.subVectors(obj.bed.position,pos);toward.y=0
    const d=toward.length()
    if(d<3.7&&d>1.15&&toward.normalize().dot(dir)>.64){
     awoken=obj;bedStage=1;bedTimer=0
     obj.bed.rotation.y=.15+(pos.z<obj.bed.position.z?PI:0)
     hush(.91);tone(680,290,.075,.73,'triangle',480,-.6)
     break
    }
   }
  }
  if(!awoken)return
  bedTimer+=dt
  const {torso,bed}=awoken
  if(bedStage===1&&bedTimer>.36){
   bedStage=2;shake=.2
   tone(179,45,.23,.97,'sawtooth',580,-.65)
   tone(0,0,.45,.5,'noise',610,-.42)
  }
  const up=smoothstep(bedTimer,.36,.59)
  torso.rotation.set(-PI/2+up*1.68+.017*sin(t*27),up*.38*sin(t*3),.029*up*sin(28*t))
  if(bedTimer>1.33){dim=.21;bed.visible=false;bedStage=3;breath(.83)}
 }
 // Cinematic doubles cannot hurt anyone, but should obey the same physical
 // barriers. Stop the apparition if a sprint around a corner cuts its path.
 function sightline(origin){
  return clear(origin,pos,.14,false)
 }
 function tick(dt,t,alive,kills,danger){
  shake=Math.max(0,shake-dt);dim=Math.max(0,dim-dt)
  if(silence>0&&(silence-=dt)<=0)api.hush()
  age+=dt;next-=dt;whisper-=dt
  forward();if(!kills)gurney(dt,t,danger)
  if(whisper<0&&!moment){
   whisper=9+random()*11
   if(!alive){breath(random()<.5?-.86:.86);hush(.75)}
  }
  if(bedStage!==1&&bedStage!==2&&!moment&&!alive&&!kills&&!once.has('threshold')&&!once.has('cross')&&next<=0&&abs(pos.x)<1.5&&abs(dir.z)>.81&&space(10)>6){
   begin('cross')
   let z=pos.z+dir.z*6.5
   from.z=clamp(-4+8*Math.round((z+4)/8),-20,-4)
   side=random()>.5?1:-1;hush(1.1)
   tone(0,0,.21,1.2,'noise',1920,side)
  }
  if(!moment)return
  if(moment==='blind'){
   // Walking out backwards: a knock behind you, then a face on the other side.
   if(age<.24)return
   if(stage===0){
    stage=1;from.set(pos.x,0,pos.z).addScaledVector(dir,Math.min(1.91,Math.max(0,space(2))))
    tone(890,65,.145,.61,'triangle');tone(0,0,.46,.58,'noise',1710)
   }
   if(!sightline(from)){stop();return}
   toward.subVectors(pos,from);toward.y=0
   let d=toward.length();toward.normalize()
   A.visible=true
   A.position.copy(from).addScaledVector(toward,Math.max(0,d-.68)*smoothstep(age,.28,.64))
   A.rotation.set(0,Math.atan2(toward.x,toward.z),-.063)
   phantom.pose(t,1.6,false,0)
   if(age>.81||d<.58){impact();stop()}
  }else if(moment==='cross'){
   if(alive||!clear({x:-2.6,z:from.z},{x:2.6,z:from.z},.14,false)){stop();return}
   const q=clamp((age-.23)/.88,0,1)
   A.visible=q>0&&q<1
   A.position.set(side*(2.6-5.2*q),.014,from.z)
   A.rotation.set(0,Math.atan2(pos.x-A.position.x,pos.z-from.z),-.145*side)
   phantom.pose(t,7,false,0)
   if(age>1.11){scratch(-side,.74);stop()}
  }else if(moment==='threshold'){
   // It waits just outside the room. Looking back starts the rush.
   if(!sightline(from)){stop();return}
   const dist=pos.distanceTo(new T.Vector3(from.x,pos.y,from.z))
   toward.subVectors(pos,from);toward.y=0;toward.normalize()
   if(!stage&&!alive&&(dist<1.45||age>3.5)&&space(1.6)>.86){
    begin('blind');scratch(-.8);hush(.84);return
   }
   if(alive||age>8||dist<.63){if(stage||dist<.63)impact(side*.57);stop();return}
   if(age<delay)return
   if(!stage){
    if(knock<=0){scratch(side*.55,.57);knock=1.75}
    knock-=dt
    if(dir.dot(toward)>-.62||dist<1.05)return
    stage=1;age=0;hush(.96);tone(154,78,.17,1.21)
   }
   let q=smoothstep(age,.53,.96)
   A.visible=true
   A.position.copy(from).addScaledVector(toward,Math.max(0,dist-.68)*q)
   A.position.y=-.085*(1-q)
   A.rotation.set(0,Math.atan2(toward.x,toward.z),.095*(1-q))
   phantom.pose(t,3.3-q*2.52,false,0)
   if(age>.61&&stage===1){stage=2;tone(309,1280,.114,.55,'triangle');tone(0,0,.35,.72,'noise',2200)}
   if(age>1.09){impact();stop()}
  }else if(moment==='ceiling'){
   if(stage===0){
    if(knock<=0){scratch(age<.5?-.73:.65,.68);knock=.32+random()*.17}
    knock-=dt
    if(age<delay)return
    // Wait for a sightline. A short room gives just enough space for a hanging head.
    let room=space(5.2)
    if(room<1.55&&age<delay+2)return
    if(room<1.55){scratch(side||0);stop();return}
    from.set(pos.x,0,pos.z).addScaledVector(dir,room-.25)
    stage=1;age=0;hush(1.45)
   }
   if(!sightline(from)){stop();return}
   toward.subVectors(pos,from);toward.y=0
   let dist=toward.length();toward.normalize()
   B.visible=true
   const p=smoothstep(age,.31,1.44),drop=smoothstep(age,1.11,1.61)
   B.position.copy(from).addScaledVector(toward,p*Math.max(0,dist-.91))
   B.position.y=3.36-.47*drop+.66*(1-smoothstep(age,0,.37))
   B.rotation.set(0,Math.atan2(toward.x,toward.z),PI,'YXZ')
   overhead.pose(t,dt,1.96,0,drop*.76)
   if(stage===1&&age>.54){stage=2;scratch(-.43);tone(42,152,.29,1.2)}
   if(stage===2&&age>1.17){stage=3;tone(0,0,.44,.8,'noise',890);tone(718,102,.13,.65,'sawtooth');shake=.31}
   if(age>1.72||dist<.64){impact();stop()}
  }
 }
 return {tick,reset,prepare,firstPickup,afterSeal,impact,scratch,breath,hush,stop,
  get active(){return moment},get bedStage(){return bedStage},get tension(){return Math.max(0,Math.min(1,silence*1.35))},get shake(){return shake},get dark(){return dim>0}}
}
