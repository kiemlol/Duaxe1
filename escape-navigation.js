// World-space X/Z, metres. Movement, sight, pursuit and the route arrow all
// consult the same rectangles. Extending a rectangle by the actor radius is
// deliberately conservative at a corner of a wheeled screen.
const {abs, hypot, max, min} = Math
const span = (a,b)=>hypot(b.x-a.x,b.z-a.z)
const off = .027

export function navigation(bounds,obstacles,opaque) {
 const [left,right,far,near]=bounds
 const inside=(x,z,p)=>x>=left+p&&x<=right-p&&z>=far+p&&z<=near-p
 function walkable(x,z,p=.235,wallsOnly=false){
  if(!inside(x,z,p))return false
  const list=wallsOnly?opaque:obstacles
  for(let i=0;i<list.length;i++){
   const r=list[i]
   if(x>r[0]-p&&x<r[1]+p&&z>r[2]-p&&z<r[3]+p)return false
  }
  return true
 }
 // Slab intersection, not sampled rays: a fast dash cannot jump a thin divider.
 function clear(a,b,p=0,wallsOnly=true){
  const x=a.x,z=a.z,X=b.x,Z=b.z
  if(!inside(x,z,p)||!inside(X,Z,p))return false
  const dx=X-x,dz=Z-z,ix=1/dx,iz=1/dz
  const x0=min(x,X)-p,x1=max(x,X)+p,z0=min(z,Z)-p,z1=max(z,Z)+p
  const list=wallsOnly?opaque:obstacles
  for(let i=0;i<list.length;i++){
   const r=list[i]
   if(x0>=r[1]||x1<=r[0]||z0>=r[3]||z1<=r[2])continue
   if(!dx||!dz)return false
   const tx0=(r[0]-p-x)*ix,tx1=(r[1]+p-x)*ix
   const tz0=(r[2]-p-z)*iz,tz1=(r[3]+p-z)*iz
   if(max(min(tx0,tx1),min(tz0,tz1))<=min(max(tx0,tx1),max(tz0,tz1)))return false
  }
  return true
 }
 // A small, static visibility graph per actor size. A line-of-sight chase
 // doesn't need a search. On a detour we cache the chain and discard a corner
 // only when the *next* one can be reached with full body clearance.
 function graph(p){
  const nodes=[],links=[]
  for(const r of obstacles){
   for(const x of [r[0]-p-off,r[1]+p+off]){
    for(const z of [r[2]-p-off,r[3]+p+off]){
     if(!walkable(x,z,p)||nodes.some(q=>abs(q.x-x)+abs(q.z-z)<.025))continue
     nodes.push({x,z})
     links.push([])
    }
   }
  }
  const n=nodes.length
  for(let i=0;i<n;i++)for(let j=0;j<i;j++){
   if(!clear(nodes[i],nodes[j],p,false))continue
   const d=span(nodes[i],nodes[j])
   links[i].push({j,d});links[j].push({j:i,d})
  }
  const seen=new Uint8Array(n),g=new Float64Array(n),h=new Float64Array(n),parent=new Int32Array(n)
  let route=[],goal=null
  function search(a,b){
   seen.fill(0);parent.fill(-1)
   for(let i=0;i<n;i++){
    const q=nodes[i]
    g[i]=clear(a,q,p,false)?span(a,q):Infinity
    h[i]=span(b,q)
   }
   while(true){
    let best=-1,cost=Infinity
    for(let i=0;i<n;i++)if(!seen[i]&&g[i]+h[i]<cost){best=i;cost=g[i]+h[i]}
    if(best<0)return []
    if(clear(nodes[best],b,p,false)){
     const out=[]
     for(let i=best;i!==-1;i=parent[i])out.push(nodes[i])
     return out.reverse()
    }
    seen[best]=1
    for(const {j,d} of links[best]){
     const distance=g[best]+d
     if(!seen[j]&&distance<g[j]){parent[j]=best;g[j]=distance}
    }
   }
  }
  return (a,b)=>{
   if(!goal||span(goal,b)>.45||!route.length||!clear(a,route[0],p,false)||!clear(route.at(-1),b,p,false)){
    route=search(a,b)
    goal={x:b.x,z:b.z}
   }
   while(route.length>1&&clear(a,route[1],p,false))route.shift()
   return route[0]||a
  }
 }
 const graphs=new Map()
 function next(a,b,p=.21){
  let target=b
  // A compass target can be at the centre of a supply cart or a desk.
  // Approach from the player's side; no path endpoint is inside furniture.
  if(!walkable(b.x,b.z,p)){
   let best=Infinity
   for(const r of [.46,.72,1.02,1.38,1.8]) {
    for(let i=0;i<16;i++){
     const q={x:b.x+r*Math.cos(i*Math.PI/8),z:b.z+r*Math.sin(i*Math.PI/8)}
     if(!walkable(q.x,q.z,p))continue
     const cost=span(a,q)+r*1.1
     if(cost<best){target=q;best=cost}
    }
    if(best<Infinity)break
   }
   if(best===Infinity)return a
  }
  if(clear(a,target,p,false))return target
  if(!graphs.has(p))graphs.set(p,graph(p))
  return graphs.get(p)(a,target)
 }
 return {walkable,clear,next}
}
