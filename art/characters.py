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

# Continuous cranial surface. Match the brow, orbital rim, cheek, nostrils,
# philtrum, lips and the recessed oral cavity in reference pixel space.
def curve(keys,y):
 for (a,x),(b1,z) in zip(keys,keys[1:]):
  if y<=b1:return x+(z-x)*(y-a)/(b1-a)
 return keys[-1][1]
def sculpt(x,y):
 X=abs(x)
 def g(u,v,a,d):return exp(-((X-u)/a)**2-((y-v)/d)**2)
 z=12*g(175,318,112,55)-25*g(169,401,108,68)+18*g(169,405,62,38)
 z+=13*g(224,520,88,76)-10*g(210,675,60,103)
 z+=23*g(0,469,45,124)+28*g(0,559,56,56)+15*g(59,586,26,26)-9*g(43,604,17,12)
 z-=5*g(0,650,15,36)
 r=((X/103)**3.2+(abs(y-911)/195)**3.2)**(1/3.2)
 z+=11*exp(-((r-1.03)/.16)**2)-54/(1+exp(min(36,24*(r-.86))))
 return z+8*g(0,1184,91,55)
widths=[(-32,40),(0,202),(80,288),(157,329),(310,349),(465,352),(542,344),(632,317),(757,282),(900,226),(1080,177),(1160,151),(1216,105),(1240,65),(1248,9)]
depths=[(-32,8),(0,63),(135,97),(305,107),(420,100),(562,105),(720,111),(935,113),(1115,115),(1200,107),(1248,87)]
vs=[];fs=[];k=128
for j in range(129):
 y=-32+j*10;w=curve(widths,y)
 for i in range(k):
  t=(i/k-.5)*tau;u=cos(t);x=sin(t)*w
  z=curve(depths,y)*(1-(1-u)**1.52*.74) if u>0 else -88*abs(u)+15
  z+=sculpt(x,y)*max(u,0)**.65
  vs.append(pt(.273*x,1636+(405-y)*.277,190+z))
  if j:
   l=j*k+i;q=j*k+(i+1)%k;fs.append((l-k,l,q,q-k))
mesh('visage',vs,fs)
# crown and tangled wet hair. Large locks underneath a fine, broken silhouette.
oval('locks',0,1650,158,109,125,95)
for s in (-1,1):
 oval('locks',s*90,1598,182,34,126,83,-s*.11)
for m,count,radius in [('locks',64,13),('locks',84,4.6),('wisps',90,1.75)]:
 buf=([],[])
 for j in range(count):
  s=1 if j%2 else -1;f=R(0,1);r=R(.52,1.13)*radius
  front=f<.56
  p=R(-6,6);a=R(.74,1.18)
  z=R(225,303) if front else R(36,165)
  x=R(74,115) if front else R(18,108)
  h=R(879,1440)
  path=[(s*R(0,20),1760+p,212+.2*(z-160),r*.56),(s*64,1736+p,220+.48*(z-190),r),(s*x,1653+p,z,r*.95)]
  for l in range(1,10):
   q=l/9
   path.append((s*(x+sin(7*q+p)*q*22+sin(17*q+p)*7+q*64*a),1653+(h-1653)*q,z+(26 if front else -98)*q+14*sin(p+q*11),r*(1-q**1.44)+.12))
  tube(m,path,5,2,buf)
 mesh(m,*buf)
# damp strands falling diagonally across just one side of the face
buf=([],[])
for i in range(25):
 s=-1 if i<18 else 1
 a=R(22,51);r=R(.3,1.38)
 tube('locks',[(s*7,1755,256,r),(s*(15+a*.82),1713,291,r),(s*(30+a),1640,304,r*.8),(s*(50+a),1553,320,r*.8),(s*(64+a),1455,311,r*.36),(s*(44+a),R(1230,1390),306,.11)],5,5,buf)
mesh('locks',*buf)
head=finish('SpecterHead')
# A jaw pose exported as a real Blender shape key, driven by distance in Three.
head.shape_key_add(name='Basis')
jaw=head.shape_key_add(name='Clench')
ids=set()
for p in head.data.polygons:
 if head.data.materials[p.material_index].name=='visage':ids.update(p.vertices)
for i in ids:
 v=jaw.data[i].co
 depth=-v.y
 a=max(0,min(1,(1.538-v.z)/.106))
 side=max(0,min(1,(depth-.147)/.088))
 v.z+=.075*a*side
 v.y-=.009*a*side
 v.x*=1+.08*a*side
jaw.value=0
# Asymmetric shoulders, collapsed rib cage, stained linen with twisting folds.
elliptical('skin',[(0,1340,58,85,78),(-14,1452,107,58,64),(0,1555,168,61,68),(0,1620,191,70,58)])
profiles=[(0,218,5,290,194),(-22,413,2,283,178),(-14,722,-27,252,154),(0,898,-14,218,144),(14,1064,9,184,119),(0,1201,29,169,110),(-9,1324,59,198,133),(0,1411,84,222,112),(-8,1460,97,160,87),(-7,1476,110,84,66)]
vs=[];fs=[];k=192
hems=[R(-38,38)+24*sin(i*.32) for i in range(k)]
for j,(x,h,z,w,d) in enumerate(smoothpath(profiles,6)):
 for i in range(k):
  t=i*tau/k;v=(h-218)/1258
  fold=sin(12*t+v*4)+.59*sin(24*t-5*v)+.48*cos(37*t+6*v)+.25*cos(60*t+v*4)
  ripple=1+fold*(.053-.031*v)+.014*sin(39*v+3*t)
  H=h+hems[i]*exp(-max(0,v)*19)+16*cos(3*t+v*4)+28*cos(t)*v**4
  H-=max(0,-sin(t))**7*54*v**9
  vs.append(pt(x+w*cos(t)*ripple,H,z-d*sin(t)*ripple))
  if j:
   l=j*k+i;q=j*k+(i+1)%k
   if j>1 or i%19!=2:fs.append((l-k,q-k,q,l))
mesh('shroud',vs,fs)
def seam(row,r):
 path=[]
 for i in range(0,k+1,3):
  x,y,z=vs[k*row+i%k];path.append((x*1000,z*1000,-y*1000,r))
 tube('lining',path,6,1)
seam(54,4);seam(53,1.7)
for j in range(8):
 x,y,z=vs[(52-j*2)*k+144]
 oval('lining',x*1000,z*1000,-1000*y+2,6,6,3)
for s in (-1,1):
 x=84*s;z=s*58
 elliptical('skin',[(x,43,z,27,26),(x,128,z,24,29),(x,293,z,45,57),(x,584,z,55,48)])
 oval('skin',x,50,z+46,42,39,112)
 for i in range(5):
  a=x+s*(i-2)*15;oval('skin',a,32,z+146-5*i,9,15,34-3*i)
  oval('claws',a,42,z+168-7*i,6,4,8)
finish('Spirit')

for s,part in [(-1,'LeftReach'),(1,'RightReach')]:
 # Arms bent at different angles. Each gaunt hand has articulated, hooked digits.
 dx=18*s
 sleeve=elliptical('shroud',[(238*s,1170+dx,105,73,85),(237*s,1230+dx,93,78,82),(226*s,1350+dx,83,68,84),(204*s,1428+dx,84,66,78),(159*s,1458+dx,81,40,51)],64,.067)
 for vtx in sleeve.data.vertices:
  co=vtx.co;t=atan2(co.x-s*.238,co.y+.105)
  co.z+=max(0,1.275-co.z)*(.18*sin(t*4)+.09*cos(12*t)+.065*sin(t*23))
 # A recessed shadow under the ragged sleeve hem.
 oval('locks',238*s,1208+dx,102,65,16,69)
 forward=118 if s<0 else 248
 wrist=812 if s<0 else 968
 x=303*s
 tube('skin',[(202*s,1360,68,45),(244*s,1227,79,44),(266*s,1120,42,33),(283*s,1063,82,42),(293*s,wrist+68,forward-34,29),(x,wrist,forward,22)],20,5)
 elliptical('skin',[(x,wrist-99,forward+42,29,14),(x,wrist-78,forward+29,41,23),(x,wrist-35,forward+11,34,26),(x,wrist+17,forward-5,23,21)],24)
 for i in range(4):
  xx=x+(i-1.5)*s*18;dx=(i-1.3)*s*15;h=wrist-82;z=forward+28;length=[119,145,130,99][i]
  tube('skin',[(x+(i-1.5)*s*11,wrist-20,forward+26,4),(xx,h,z+12,10),(xx+dx,h-39,z+31,7),(xx+dx*1.6,h-length*.67,z+62,8),(xx+dx*1.35,h-length,z+79,5.5)],10,4)
  tube('claws',[(xx+dx*1.48,h-length+13,z+75,6),(xx+dx*1.35,h-length-6,z+81,4.8),(xx+dx*.76,h-length-30,z+76,.1)],9)
 tube('skin',[(x-17*s,wrist-34,forward+3,18),(x-54*s,wrist-65,forward+19,12),(x-75*s,wrist-94,forward+46,8),(x-76*s,wrist-125,forward+79,6)],12)
 tube('claws',[(x-76*s,wrist-119,forward+75,6),(x-72*s,wrist-141,forward+91,4),(x-56*s,wrist-164,forward+93,.1)])
 limb=finish(part)
 # Blend shadow into the sleeve opening using the darker fabric near the cuff.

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
