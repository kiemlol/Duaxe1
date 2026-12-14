import * as T from 'three'
// Reduced lighting for software WebGL. The nearest pair of ceiling lights
// and the flashlight are evaluated directly in world and camera space.
export function lite(scene,torch,burst){
 const uniforms={daylight:{value:0},beam:{value:1},flash:{value:0}}
 const cache=new Map()
 scene.traverse(o=>{
  const m=o.material
  if(!m||(!m.isMeshStandardMaterial&&!m.isMeshLambertMaterial)||m.name==='eye')return
  if(!cache.has(m)){
   const mat=new T.ShaderMaterial({
    uniforms:{...uniforms,tint:{value:m.color},surface:{value:m.map}},
    defines:{TEXTURED:m.map?1:0},
    side:m.name==='gown'||m.name==='hair'||m.name==='Rèm bệnh'?T.DoubleSide:T.FrontSide,
    vertexShader:`
    varying vec3 world,eye,n;
    varying vec2 st;
    void main(){
     world=(modelMatrix*vec4(position,1.)).xyz;
     eye=(modelViewMatrix*vec4(position,1.)).xyz;
     n=normalize(mat3(modelMatrix)*normal);st=uv;
     gl_Position=projectionMatrix*vec4(eye,1.);
    }`,
    fragmentShader:`
    varying vec3 world,eye,n;
    varying vec2 st;
    uniform vec3 tint;
    uniform float beam,flash,daylight;
    uniform sampler2D surface;
    void main(){
     vec3 base=tint;
     #if TEXTURED
       base*=texture2D(surface,st).rgb;
     #endif
     float d=length(eye);
     vec3 nn=normalize(n);
     float a=mod(world.z+6.,8.)-4.;
     float b=mod(world.z+2.,8.)-4.;
     vec3 cold=vec3(-world.x,2.95-world.y,-a);
     vec3 hot=vec3(1.62-world.x,2.3-world.y,-b);
     vec3 light=vec3(.023,.039,.046);
     light+=vec3(.18,1.87,2.65)*max(.0,dot(nn,normalize(cold)))/(.3+dot(cold,cold));
     light+=vec3(1.48,.03,.008)*max(.0,dot(nn,normalize(hot)))/(.18+dot(hot,hot));
     light=mix(light,vec3(.52,.51,.45)+vec3(.34,.3,.26)*max(.0,nn.y)+.13*abs(nn.x),daylight);
     vec3 t=eye+vec3(.07,.11,.48);
     float cone=smoothstep(.812,.981,-normalize(t).z);
     light+=vec3(1.,.87,.65)*beam*cone*max(.05,dot(nn,normalize(cameraPosition-world)))*12./(.43+dot(t,t));
     if(d<.77)light+=vec3(.38,.23,.15)*(.65+.35*nn.y);
     light+=vec3(1.,.22,.02)*flash/(1.+d*d);
     vec3 fog=mix(vec3(.006,.029,.034),vec3(.3,.43,.41),daylight);
     gl_FragColor=vec4(mix(fog,base*light,exp(-mix(.007,.0023,daylight)*d*d)),1.);
     #include <colorspace_fragment>
    }`
   })
   mat.name=m.name;mat.color=m.color
   cache.set(m,mat)
  }
  o.material=cache.get(m)
 })
 return day=>{uniforms.daylight.value=day?1:0;uniforms.beam.value=torch.intensity/28;uniforms.flash.value=burst.intensity*.56}
}
