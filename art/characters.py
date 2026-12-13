# Blender axes X, -Y, Z. Measurements below are in mm, with depth toward viewer.
import os, math, random
from math import exp, sqrt, atan2, tau
random.seed(286)
def material(name,col='ffffff',rough=.64,metal=0,tex=None):
 m=M[name]=b.data.materials.new(name);m.use_nodes=True
 p=m.node_tree.nodes.get('Principled BSDF')
 p.inputs['Base Color'].default_value=tuple((i/255)**2.2 for i in bytes.fromhex(col))+(1,)
 p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal
 if tex:
  t=m.node_tree.nodes.new('ShaderNodeTexImage')
  t.image=b.data.images.load(os.path.abspath('public/'+tex),check_existing=True)
  m.node_tree.links.new(t.outputs[0],p.inputs[0])
 return m
material('visage',tex='visage.png')
material('shroud',tex='shroud.jpg')
material('palm',tex='palm.jpg')
material('lacquer',rough=.28,tex='lacquer.jpg')
material('brass','be8e49',.39,.65)
material('silk','261923',.77)
material('cord','8a190d',.76)
material('claws','392629',.46)
material('locks','100e10',.49)
material('wisps','211b1c',.56)
material('lining','887558',.8)
material('cuticle','bb8677',.4)
material('tip','cbb598',.43)
material('crease','753c32',.79)
def pt(x,h,z):return (x*.001,-z*.001,h*.001)
def oval(m,x,h,z,w,H,d,a=0):
 o=ball(m,*pt(x,h,z),w*.001,d*.001,H*.001)
 o.rotation_euler.y=a
 return o
def smoothpath(path,n):
 for j in range(len(path)-1):
  a,b1,c,d=[path[min(len(path)-1,max(0,k))] for k in (j-1,j,j+1,j+2)]
  for i in range(n):
   t=i/n
   yield tuple(v+.5*t*(w-u+t*(2*u-5*v+4*w-p+t*(3*(v-w)+p-u))) for u,v,w,p in zip(a,b1,c,d))
 yield path[-1]
def tube(m,path,k=10,n=3,buf=None):
 vs,fs=buf if buf is not None else ([],[])
 p=list(smoothpath(path,n))
 cs=[Vector(pt(*r[:3])) for r in p]
 v=Vector((1,0,0))
 for j,(row,c) in enumerate(zip(p,cs)):
  a=(cs[min(len(cs)-1,j+1)]-cs[max(j-1,0)]).normalized()
  if abs(a.dot(v))>.98:v=Vector((0,1,0)) if abs(a.y)<.9 else Vector((0,0,1))
  v=(v-v.dot(a)*a).normalized();w=a.cross(v)
  off=len(vs)
  for i in range(k):
   t=i*tau/k
   vs.append(tuple(c+(v*cos(t)+w*sin(t))*.001*max(.08,row[3])))
   if j:
    l=off+i;q=off+(i+1)%k;fs.append((l-k,q-k,q,l))
  if j==0:fs.append(tuple(reversed(range(off,off+k))))
 fs.append(tuple(range(off,off+k)))
 if buf is None:return mesh(m,vs,fs)
def elliptical(m,rs,k=40,w=0,n=3):
 vs=[];fs=[]
 for j,(x,h,z,a,d) in enumerate(smoothpath(rs,n)):
  for i in range(k):
   t=tau*i/k;f=1+w*(sin(13*t+.008*h)+.7*sin(8*t-.02*h)+.55*cos(21*t))
   vs.append(pt(x+a*cos(t)*f,h,z-d*sin(t)*f))
   if j:
    l=k*j+i;q=k*j+(i+1)%k;fs.append((l-k,q-k,q,l))
 fs.extend([list(reversed(range(k))),list(range(len(vs)-k,len(vs)))])
 return mesh(m,vs,fs)
def finish(name):
 end(name)
 o=b.context.object;d=o.data;uv=d.uv_layers.active
 for p in d.polygons:
  mat=d.materials[p.material_index].name
  if mat not in ('shroud','palm','lacquer','visage'):continue
  for l in p.loop_indices:
   x,y,z=d.vertices[d.loops[l].vertex_index].co
   if mat=='visage':u,v=(627+x/.000273)/1254,1-(405+(1.636-z)/.000277)/1254
   elif mat=='shroud':
    u=.5+atan2(x,-y-.045)/tau;v=(z-.153)/1.36
   else:u,v=(x+y*.29)/.115,(z+y*.17)/.115
   uv.data[l].uv=(u,v)
 return o

exec(open('art/specter.py',encoding='utf8').read())

# Talisman grip. Thumb rests over the paper. Other digits wrap around its left edge.
elliptical('palm',[(58,-135,37,37,31),(29,-50,15,30,24),(19,-19,3,31,22),(15,1,-5,36,22),(6,18,-11,43,20),(0,40,-9,49,18),(-1,60,-11,45,17),(-5,72,-12,35,13),(-4,80,-16,21,6)],40)
oval('palm',30,18,8,20,33,15,.28)
oval('palm',-13,13,-5,20,27,14,-.56)
tube('palm',[(32,4,7,14),(39,24,12,14),(35,44,21,12.4),(25,53,24,11.8),(11,62,24,9.6),(6,65,24,10.1),(-5,75,24,9.8),(-11,78,24,6.4),(-14,79,24,1)],20,4)
digits=[]
for i,(h,left,r,tilt) in enumerate([(78,-65,7.3,13),(60,-68,8.5,7),(43,-64,7.5,2),(23,-56,6.3,-2)]):
 path=[(15,h-16,-9,r*1.48),(-16,h-5,-14,r*1.21),(left+19,h+tilt,-10,r),(left+1,h+tilt,-1,r*1.05),(left-4,h+tilt-1,11,r*.86),(left-1,h+tilt,15,r*1.02),(left+5,h+tilt+1,19,r*.83),(left+11,h+tilt+4-i*1.7,19,r*.87),(left+16,h+tilt+5-i*2.4,19,r*.66),(left+19,h+tilt+6-i*2.6,19,1)]
 tube('palm',path,16,4)
 digits.append((left,h+tilt,r,i))
# Fuse pads, webbing, joints and forearm as a closed skin; preserve webbing during reduction.
b.ops.object.select_all(action='DESELECT')
for o in objs:o.select_set(True)
b.context.view_layer.objects.active=objs[0]
b.ops.object.join();hand=b.context.object
b.ops.object.transform_apply(location=True,scale=True,rotation=True)
hand.data.remesh_voxel_size=.00112
b.ops.object.voxel_remesh()
def applymod(kind,**kw):
 mod=hand.modifiers.new(kind,kind)
 for key,val in kw.items():setattr(mod,key,val)
 b.ops.object.modifier_apply(modifier=mod.name)
applymod('SMOOTH',iterations=5,factor=.62)
applymod('DECIMATE',ratio=.23)
for p in hand.data.polygons:p.use_smooth=True
objs[:]=[hand]
# Curved nail plates with ivory free edges.
def nail(x,h,z,length,w,a):
 def point(d,t,depth):
  return pt(x+cos(a)*d-sin(a)*t,h+sin(a)*d+cos(a)*t,z+depth)
 for zone,start,stop in [('cuticle',-.5,.399),('tip',.399,.5)]:
  vs=[];fs=[]
  for j in range(7):
   q=start+(stop-start)*j/6
   for i in range(13):
    t=i/6-1
    d=length*q*(1-.24*t*t)
    v=w*t*(1-.43*(q-.13)**2)
    vs.append(point(d,v,1.72-2.94*t*t-5.1*q*q))
    if j and i:
     l=len(vs)-1;fs.append((l-14,l-1,l,l-13))
  mesh(zone,vs,fs)
nail(-2,72.2,32.85,14.2,6.7,2.50)
for x,h,r,i in digits:nail(x+11,h+4-i*1.7,19+.72*r,11.7-i*.57,r*.7,.31-i*.131)
# Flexion creases
for k in range(3):
 tube('crease',[(5+k,60+k,32,.1),(8+k,62+k,33.96,.21),(10+k,65+k,33.54,.2),(14+k,67+k,31,.08)],6)
for x,h,r,i in digits:
 for j in range(2):
  tube('crease',[(x+4-j,h-3,18+r*.71,.1),(x+3-j,h,18+r*.95,.18),(x+2-j,h+4,18+r*.71,.08)],6)
# Crimson braided cord and two rows of polished prayer beads with brass spacers.
def band(m,h,w,d,r,wave=0):
 pts=[]
 for i in range(65):
  t=i*tau/64;x=16-h*.27;y=1-h*.272
  pts.append((x+w*cos(t),h+3*cos(t)+wave*sin(22*t),y+d*sin(t)+wave*cos(22*t),r))
 tube(m,pts,8,1)
for j in [-1,1]:band('cord',-19,33,24,1.15,1.1*j)
for row,num in [(-31,19),(-48,17)]:
 band('cord',row,35,27,1.3)
 for i in range(num):
  t=tau*i/num+.3
  r=5.45 if num==19 else 6.24
  oval('brass' if i%7==2 else 'lacquer',16-row*.27+35*cos(t),row+3*cos(t),1-row*.272+27*sin(t),r,r,r)
elliptical('silk',[(134,-295,168,89,66),(83,-167,82,69,53),(44,-88,28,58,48),(36,-66,21,51,42),(34,-60,16,48,40)],80,.05)
for h,w in [(-62,51),(-68,54),(-79,56)]:band('brass',h,w,w-10,1.4)
finish('Hand')
