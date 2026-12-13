import * as T from 'three'
const {sin,cos}=Math

// Local shading keeps the nearest skin detail visible inside the cone of the torch.
// Both rendering modes use this shader and the same Blender geometry.
const pulse={value:0},tension={value:0},lightLevel={value:1},rage={value:0}
function surface(m,hand=false){
 const name=m.name
 const skin=name==='palm',face=name==='visage',hair=['locks','wisps'].includes(name)
 const mat=new T.MeshBasicMaterial({map:m.map,color:m.color,side:['shroud','locks','wisps'].includes(name)?T.DoubleSide:T.FrontSide})
 mat.name=name
 mat.customProgramCacheKey=()=>name
 mat.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{pulse,tension,lightLevel,rage})
  s.vertexShader='varying vec3 N,P;uniform float pulse;\n'+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    N=normalize(normalMatrix*normal);
    P=position;
    ${hair?`float weight=smoothstep(0.,.6,1.55-position.y);
      transformed.x+=weight*(.036*sin(pulse*3.+position.y*8.+position.z*3.)+.024*sin(pulse*1.6));
      transformed.z+=weight*.036*cos(pulse*2.1+position.y*7.);`:''}
    ${name==='shroud'?`transformed.x+=max(.0,.89-position.y)*.048*sin(pulse*3.+position.y*4.);
      transformed.z+=.019*sin(pulse*4.+position.x*10.)*max(0.,.87-position.y);`:''}
   `)
  s.fragmentShader='varying vec3 N,P; uniform float tension,lightLevel,rage;\n'+s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec3 n=normalize(N)*(gl_FrontFacing?1.:-1.);
    vec3 l=normalize(vec3(-.53,.68,.54));
    float k=dot(n,l);
    float edge=pow(1.-abs(n.z),2.);
    float spec=pow(max(0.,dot(n,normalize(l+vec3(0,0,1)))),32.);
    float front=max(.0,n.z);
    vec3 col=diffuseColor.rgb;
    ${hand?`
      col*=vec3(.14,.17,.21)+vec3(1.05,.87,.69)*max(0.,k+.12)+vec3(.26,.10,.035)*max(0.,-n.x);
      col+=vec3(.17,.29,.33)*edge*max(0.,n.x)*.38;
      col+=vec3(1.,.81,.58)*spec*${skin?'.034':name==='cuticle'?'.14':'.32'};
      col*=mix(.42,.91,smoothstep(-.056,.061,P.y));
      col*=.68+.32*smoothstep(-.017,.027,P.z);
      col*=1.-.28*exp(-pow(abs(P.y+.029)*98.,2.));
      ${skin?`
       float u=P.x*1000., v=P.y*1000.;
       float flex=(v-57.)*.61-(u-14.)*.79;
       float stain=sin(u*.86+sin(v*1.6))*sin(v*.8)*.025;
       float creases=exp(-abs(sin(flex*1.7))*5.)*exp(-abs(u-11.)*.19);
       col*=1.-.32*creases+stain;
       col*=mix(vec3(1.,.84,.81),vec3(1.),smoothstep(-.055,.015,P.x));
       col*=.8+.2*smoothstep(.006,.019,P.z);
      `:''}
      col+=tension*vec3(.28,.083,.019)*max(0.,k);
    `:face?`
      vec2 px=vMapUv*1254.;
      float eye=min(length((px-vec2(465.,401.))*vec2(.82,1.4)),length((px-vec2(794.,399.))*vec2(.82,1.4)));
      col*=vec3(.89,1.,1.07)*(.45+.38*front+.55*max(0.,k))*lightLevel;
      col*=1.-.52*smoothstep(.055,.091,abs(P.x));
      // Leave the scleral vessels visible under torchlight. A damp rim
      // catches the beam, instead of filling both sockets with flat white.
      float sclera=1.-smoothstep(37.,67.,eye);
      float lip=length((px-vec2(627.,912.))*vec2(1.,.52));
      float wetlip=1.-smoothstep(7.,22.,abs(lip-112.));
      float glint=pow(max(0.,dot(n,normalize(vec3(-.26,.21,1.)))),54.);
      col+=mix(vec3(.61,.79,.87),vec3(1.,.034,.012),rage)*exp(-eye*eye*.0026)*.57;
      col+=vec3(.65,.81,.92)*(.006+.139*sclera+.046*wetlip)*glint*lightLevel;
      col+=vec3(1.,.36,.16)*tension*front;
    `:name==='lacrima'?`
      col*=vec3(.21,.31,.37)*(.28+.72*front);
      col+=vec3(.4,.62,.69)*(.41*spec+.12*edge)*lightLevel;
    `:hair?`
      col*=.65+max(0.,k)*.64;
      col+=vec3(.12,.19,.25)*(.06*edge+.12*spec)*lightLevel;
    `:`
      float under=length((P.xy-vec2(-.01,1.54))*vec2(1.,.69));
      col*=vec3(.75,.78,.83)*(.14+.32*max(0.,k)+.61*front)*lightLevel;
      col*=.17+.83*smoothstep(.095,.30,under);
      float cuff=length((abs(P.xy)-vec2(.24,1.171))*vec2(1.2,1.));
      col*=.39+.61*smoothstep(.04,.145,cuff);
      col*=.49+.51*smoothstep(.05,.94,P.y);
      col+=vec3(.07,.17,.19)*edge*.18;
      col+=vec3(.64,.24,.034)*tension*front;
    `}
    diffuseColor.rgb=col;
  `)
 }
 return mat
}
export function apparition(model,put){
 const body=model('Spirit',0,0,0)
 function joint(name,x,y,z){
  const pivot=put(new T.Group(),x,y,z,0,body)
  model(name,-x,-y,-z,0,pivot)
  return pivot
 }
 const head=joint('SpecterHead',0,1.603,.185)
 const left=joint('LeftReach',-.195,1.39,.082)
 const right=joint('RightReach',.195,1.42,.082)
 body.traverse(o=>{if(o.isMesh)o.material=surface(o.material)})
 const jawMeshes=[]
 head.traverse(o=>{
  if(o.morphTargetInfluences&&o.morphTargetDictionary?.Clench!=null)
   jawMeshes.push(o)
 })
 function pose(t,d,red,hit){
  const approach=T.MathUtils.clamp((4-d)/3,0,1)
  const snap=Math.pow(Math.max(0,sin(t*2.56)),17)
  const reach=hit>4.38?sin((5-hit)*5.06):0
  if(jawMeshes.length){
   const clamp=T.MathUtils.smoothstep(d,1.25,3.6)
   const amount=clamp*(.83+.16*sin(t*3.6))*(1-snap)
   for(const jaw of jawMeshes)jaw.morphTargetInfluences[jaw.morphTargetDictionary.Clench]=amount
  }
  head.rotation.set(.1+.08*sin(t*2)-.13*approach-.17*reach,.065*sin(t*2.8), (red?1:-1)*(.22+.11*sin(t*1.8)-.43*snap-.18*reach))
  head.position.y=1.581+.018*sin(t*2.6)-.04*reach-.021*approach
  head.position.z=.185+.014*sin(t*3)+.07*reach
  if(d<.68)head.position.z-=Math.min(.19,.68-d)
  left.rotation.set(-.22-.27*sin(t*2.5)-.63*approach-.39*reach,.08,-.19-.13*cos(t*3))
  right.rotation.set(-.34+.19*sin(t*2.5)-.42*approach-.41*reach,-.11,.086+.16*sin(t*2))
 }
 return {body,pose}
}
export function dressHand(hand){
 hand.traverse(o=>{if(o.isMesh)o.material=surface(o.material,true)})
}
export function animateMaterials(time,flash,torch,kills){
 pulse.value=time;lightLevel.value=torch<4?.3:1
 tension.value=Math.min(1,flash);rage.value=kills?1:0
}

// Shade the paper beneath each finger pad in the hand's local coordinates.
export function grip(paper){
 paper.geometry=new T.PlaneGeometry(1,1,14,14)
 const transform=paper.matrix
 paper.material.onBeforeCompile=s=>{
  s.uniforms.gripTransform={value:transform}
  s.vertexShader='varying vec3 grip;uniform mat4 gripTransform;\n'+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    transformed.z+=.004*sin(position.x*4.)*smoothstep(-.2,.5,position.y);
    grip=(gripTransform*vec4(transformed,1.)).xyz;
  `)
  s.fragmentShader=`
    varying vec3 grip;
    float shade(vec2 a,vec2 b,float r){
      vec2 v=grip.xy-a,dir=b-a;
      float d=length(v-dir*clamp(dot(v,dir)/dot(dir,dir),0.,1.));
      return 1.-smoothstep(0.,r,d);
    }
  `+s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    float contact=shade(vec2(-.006,.069),vec2(.038,.026),.023)
        +shade(vec2(-.073,.086),vec2(-.051,.092),.017)
        +shade(vec2(-.074,.064),vec2(-.054,.068),.017)
        +shade(vec2(-.069,.041),vec2(-.05,.041),.016)
        +shade(vec2(-.059,.017),vec2(-.042,.015),.015);
    diffuseColor.rgb*=max(.17,1.-.83*contact)*(.87+.13*sin(grip.x*116.));
  `)
 }
}
