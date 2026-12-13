import * as T from 'three'

const {sin,cos,PI}=Math
const V=(...a)=>new T.Vector3(...a)
const materialClock={value:0},illumination={value:1},burn={value:0}
// The gauze, bony limbs and facial wounds keep their detail when the torch is very close.
function skin(source){
 const name=source.name
 const m=new T.MeshBasicMaterial({color:source.color,map:source.map,side:name==='gauze'?T.DoubleSide:T.FrontSide})
 m.name=name
 m.customProgramCacheKey=()=>'patient06-'+name
 m.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{light06:illumination,clock06:materialClock,fire06:burn})
  shader.vertexShader='varying vec3 norm06,p06; uniform float clock06;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    norm06=normalize(normalMatrix*normal);
    p06=position;
    ${name==='gauze'?`if(position.y<.53&&abs(position.x)<.21)transformed.x+=(.53-position.y)*.09*sin(clock06*4.+position.z*17.);`:''}
  `)
  shader.fragmentShader='varying vec3 norm06,p06;uniform float light06,fire06;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec3 n=normalize(norm06)*(gl_FrontFacing?1.:-1.);
    float k=max(0.,dot(n,normalize(vec3(-.53,.53,.78))));
    float rim=pow(max(0.,1.-abs(n.z)),3.);
    float gloss=pow(max(0.,dot(n,normalize(vec3(-.32,.22,.92)))),24.);
    vec3 col=diffuseColor.rgb;
    ${name==='grin'?`
      col*=vec3(.95,1.,1.09)*(.32+.66*k+.5*max(0.,n.z));
      col*=1.-.52*smoothstep(.095,.159,abs(p06.x));
      col+=vec3(.1,.061,.034)*gloss*step(.6,vMapUv.y);
    `:`
      col*=vec3(.82,.75,.72)*(.135+.68*k+.32*max(0.,n.z));
      #ifdef USE_MAP
       vec2 texel=vMapUv*vec2(1.36,.57)+.43;
       float worn=texture2D(map,texel).g;
       col*=mix(vec3(.54,.25,.20),vec3(1.),smoothstep(.06,.38,worn));
      #endif
      col*=.35+.65*smoothstep(-.6,.1,p06.z);
      col*=.44+.56*smoothstep(.08,.35,length(vec2(p06.x,p06.y-1.13)));
      col*=.48+.52*smoothstep(.025,.58,p06.y);
      col+=vec3(.06,.11,.135)*rim*.4+vec3(.05,.06,.056)*gloss;
    `}
    diffuseColor.rgb=col*light06+fire06*vec3(.69,.125,.025)*max(0.,n.z);
  `)
 }
 return m
}
export function crawler(model,put){
 const body=put(new T.Group(),0,0,0)
 const thorax=model('Husk',0,0,0,0,body)
 function joint(name,origin){
  const pivot=put(new T.Group(),...origin.toArray(),0,body)
  model(name,-origin.x,-origin.y,-origin.z,0,pivot)
  return pivot
 }
 const neck=joint('Blindfold',V(0,1.24,.288))
 const limbs=[]
 const bind=[
  [[214,978,101],[640,1504,33],[723,118,470]],
  [[172,764,-74],[850,1040,-317],[910,112,-43]],
  [[126,508,-327],[483,902,-718],[555,103,-827]]
 ]
 for(const s of [-1,1])bind.forEach((row,i)=>{
  const [a,b,c]=row.map(([x,h,z])=>V(s*x,h,z).multiplyScalar(.001))
  const key=(s===1?'R':'L')+i
  const upper=joint('Upper'+key,a),lower=joint('Lower'+key,b),hand=joint('Digits'+key,c)
  const ab=b.clone().sub(a),bc=c.clone().sub(b),u=ab.length(),l=bc.length()
  const ac=c.clone().sub(a).normalize()
  const pole=ab.clone().addScaledVector(ac,-ab.dot(ac)).normalize()
  limbs.push({a,c,s,i,upper,lower,hand,ab:ab.normalize(),bc:bc.normalize(),pole,u,l})
 })
 const cache=new Map()
 body.traverse(o=>{
  if(!o.isMesh)return
  if(!cache.has(o.material))cache.set(o.material,skin(o.material))
  o.material=cache.get(o.material)
 })
 // Two-bone inverse kinematics. A fixed elbow pole keeps the limbs bending outwards.
 const dir=V(),axis=V(),elbow=V()
 function solve(link,stride,lift){
  const {upper,lower,hand,a,c,u,l,pole,ab,bc}=link
  const root=upper.position.copy(a).add(thorax.position)
  const foot=hand.position.copy(c)
  foot.z+=stride
  foot.y+=lift
  dir.subVectors(foot,root)
  const d=T.MathUtils.clamp(dir.length(),Math.abs(l-u)+.001,u+l-.001)
  dir.normalize()
  foot.copy(root).addScaledVector(dir,d)
  const along=(u*u+d*d-l*l)/(2*d)
  axis.copy(pole).addScaledVector(dir,-dir.dot(pole)).normalize()
  elbow.copy(root).addScaledVector(dir,along).addScaledVector(axis,Math.sqrt(Math.max(0,u*u-along*along)))
  lower.position.copy(elbow)
  upper.quaternion.setFromUnitVectors(ab,axis.subVectors(elbow,root).normalize())
  lower.quaternion.setFromUnitVectors(bc,axis.subVectors(foot,elbow).normalize())
  hand.rotation.x=-lift*1.9
 }
 let phase=0
 function pose(t,dt,pace=0,crouch=0,lunging=0,angle=0){
  phase+=dt*(1+pace*5.7)
  const breathe=.016*sin(4*t)
  thorax.position.set(.039*sin(phase)*Math.min(pace,1),breathe+.033*sin(2*phase)-.15*crouch+.105*lunging,.062*lunging)
  neck.position.copy(thorax.position).add(V(.032*sin(phase*.72),1.24+.025*sin(t*2.3)-.18*crouch+.12*lunging,.288+.037*sin(t*3)+.058*lunging))
  const jerk=Math.pow(Math.max(0,cos(3.63*t)),18)
  neck.rotation.set(-.18-.15*lunging+.23*crouch+.074*sin(t*2.3),.09*sin(phase*.86)+jerk*.12,angle+.25*sin(t*1.7)-jerk*.51)
  for(const leg of limbs){
   const q=phase+(leg.s===1?0:PI)+leg.i*PI
   const step=Math.min(1,pace)*(.98-.55*crouch)
   const lift=Math.max(0,sin(q))*step*.156
   solve(leg,-cos(q)*step*.174+lunging*.09, lift+(leg.i===0?lunging*.6:0))
  }
 }
 function light(time,torch,flash){
  materialClock.value=time;illumination.value=torch<4?.3:1;burn.value=Math.min(flash,1)
 }
 return {body,pose,light,reset(){phase=0}}
}
