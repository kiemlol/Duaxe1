# Patient 06. Author each limb in bind pose so its hand can be planted with IK in Three.
random.seed(318)
material('marrow','958375',tex='skin.jpg')
material('tendon','6c4b40',tex='skin.jpg')
material('charcoal','292126')
material('gauze','d7ccab',tex='shroud.jpg')
material('bone','bea88d',tex='gown.jpg')
material('enamel','271717',rough=.23)
material('grin',tex='grin.png')
material('vein','4d2626')
material('vial','72665a',.4,.54)
def build(name):
 o=finish(name)
 uv=o.data.uv_layers.active
 for p in o.data.polygons:
  m=o.data.materials[p.material_index].name
  if m not in ('marrow','tendon','gauze','bone','ligament06','thorax06'):continue
  for l in p.loop_indices:
   x,y,z=o.data.vertices[o.data.loops[l].vertex_index].co
   uv.data[l].uv=((x+y*.61)*2.36,(z+y*.38)*2.48)
 o.location=(10,44 if name in ('SheetLegs','WindingSheet') else 41,0)
 return o
def mix(a,b,q):return a*(1-q)+b*q
def sinew(m,locs,radii,w=12,n=3):
 tube(m,[(*v,r) for v,r in zip(locs,radii)],w,n)
def wraps(a,d,f,r,width,num,mat='gauze'):
 axis=(d-a).normalized()
 x=axis.cross(Vector((0,0,1)))
 if x.length<.001:x=axis.cross(Vector((0,1,0)))
 x.normalize();y=axis.cross(x)
 for j in range(num):
  vs=[];fs=[]
  for i in range(25):
   t=i*tau/24
   radial=x*cos(t)+y*sin(t)
   ctr=mix(a,d,f)+axis*((j-num*.5)*width*.63+width*.31*sin(t+j))
   for q in (0,.25,.75,1):
    vs.append(pt(*(ctr+radial*(r+sin(q*pi)*1.6+R(-.6,.6))+axis*width*q)))
    k=len(vs)-1
    if i and q:fs.append((k-5,k-1,k,k-4))
  mesh(mat,vs,fs)
material('palate','110a0d',.55)
material('ivory','c0af8c',.29)

material('mucosa','44232a',.39)
material('ciliary','889994',.26)
material('glint06','fff8ea',.12)
material('filament','8d8376',.23)
material('linen06','bfaa89',.9)
# Patient 06: hunched spine, intercostal hollows and remnants of a medical brace.
# The long bones, hand contacts and moving cords stay inside their original bind space.
material('scar06','651817',.72)
material('attic06','394347',.36,.76)
material('plaque06','b49a66',.57,.51)
def flesh06(name,tint):
 m=material(name,tex='skin.jpg');p=m.node_tree.nodes.get('Principled BSDF')
 link=p.inputs['Base Color'].links[0].from_socket
 ink=m.node_tree.nodes.new('ShaderNodeMix');ink.data_type='RGBA';ink.blend_type='MULTIPLY'
 ink.inputs[0].default_value=1;ink.inputs[7].default_value=tint+(1,)
 m.node_tree.links.new(link,ink.inputs[6]);m.node_tree.links.new(ink.outputs[2],p.inputs['Base Color'])
flesh06('ligament06',(.48,.28,.24))
flesh06('thorax06',(.46,.33,.32))
def collar(m,a,d,f,r,span,slant=0,flat=1):
 axis=(d-a).normalized()
 u=axis.cross(Vector((0,0,1))).normalized();v=axis.cross(u)
 ctr=a.lerp(d,f)
 vs=[];fs=[];n=18
 for j,(height,width) in enumerate([(-.53,.88),(-.48,1),(-.28,1.04),(.27,1.04),(.48,1),(.53,.89)]):
  for k in range(n):
   t=k*tau/n;radial=u*cos(t)+v*sin(t)*flat
   p=ctr+axis*(height*span+slant*sin(t)) + radial*width*r
   vs.append(pt(*p))
   if j:
    l=j*n+k;q=j*n+(k+1)%n;fs.append((l-n,q-n,q,l))
 mesh(m,vs,fs)
def organ(m,rs,depth=.8,mass=.12,k=16,n=3):
 vs=[];fs=[];ps=list(smoothpath(rs,n));axis=Vector((1,0,0))
 for j,(*p,r) in enumerate(ps):
  c=Vector(p);u=(Vector(ps[min(j+1,len(ps)-1)][:3])-Vector(ps[max(j-1,0)][:3])).normalized()
  if abs(u.dot(axis))>.99:axis=Vector((0,0,1)) if abs(u.z)<.88 else Vector((0,1,0))
  axis=(axis-u*axis.dot(u)).normalized();v=u.cross(axis)
  for i in range(k):
   t=tau*i/k
   bulge=1+mass*(cos(3*t+.162*j)*.54+sin(5*t+.43*j)*.36+sin(9*t-.1*j)*.3)
   ring=axis*cos(t)+v*sin(t)*depth
   vs.append(pt(*(c+ring*r*bulge)))
   if j:
    l=j*k+i;q=j*k+(i+1)%k;fs.append((l-k,q-k,q,l))
 fs.extend([list(reversed(range(k))),list(range(len(vs)-k,len(vs)))])
 mesh(m,vs,fs)
def wink(m,p,sc):
 # small irregular prominence; joined to neighboring shafts on export
 x,h,z=p;w,H,d=sc
 elliptical(m,[(x,h+H*a,z,w*r,d*r) for a,r in [(-1,.06),(-.68,.69),(0,1),(.73,.72),(1,.06)]],9,.06,1)
elliptical('thorax06',[(0,323,-381,63,76),(0,403,-351,137,176),(-6,510,-239,149,176),(-4,639,-161,97,108),(2,722,-89,123,123),(0,805,-14,155,131),(0,929,9,208,144),(0,1014,40,203,124),(0,1063,81,98,69)],42,.029)
organ('marrow',[(0,401,-513,94),(0,576,-364,88),(-9,723,-234,72),(0,964,-96,107),(0,1087,34,89),(0,1126,155,77),(0,1203,282,84)],.94,.14,21)
for i in range(14):
 q=i/13
 x=sin(q*8)*8;h=465+622*q;z=-523+563*q
 wink('bone',(x,h,z),(36,20,54))
 organ('tendon',[(x-6,h-10,z-24,27),(x,h+4,z-66,16),(x+5,h+10,z-95,1)],.62,.16,7,2)
for s in [-1,1]:
 # Curved descending ribs, varying thickness and a partially collapsed gap on one side.
 for j in range(8):
  q=j/7
  ds=8*sin(j*.95)*s+4*j/7
  fl=R(.93,1.08);dr=8 if j==4 and s<0 else 1
  arr=[(s*11,968-j*37+ds,185-j*22,13),
       (s*(63-21*q),957-j*39+ds,198-j*22,19*fl),
       (s*(117-25*q),937-j*43+ds,196-j*21-dr,15*fl),
       (s*(215-64*q),960-j*40+ds-dr,114-j*20,16*fl),
       (s*(235-89*q),994-j*39+ds,26-j*22,11.3),
       (s*(147-40*q),1000-j*42+ds,-91-j*19,10),
       (s*28,980-j*40,-145-j*20,8)]
  if s>0 and j in (4,5):
   arr=arr[1:]
   arr[0]=(s*54,arr[0][1]+12,arr[0][2]+13,4)
  organ('bone',arr,.67,.16,9,3)
  sinew('ligament06',[(x,h-10,z-6) for x,h,z,w in arr],[w*.63 for x,h,z,w in arr],6,2)
 # Scapula and sternocleidomastoid planes converge at the base of the skull.
 organ('marrow',[(s*30,987,172,13),(s*67,978,208,23),(s*112,1008,204,32),(s*182,1041,166,46),(s*239,1019,103,52)],.66,.09,13,3)
 for i in range(5):
  sinew('ligament06' if i%2 else 'marrow',[(s*(205-i*15),940+i*4,28+i*22),(s*(119-i*7),1054,132+i*17),(s*(74-i*8),1142,232+i*10)],[19,12,6],9)
 # An asymmetrical tangle of IV lines: dark rubbers, worn red drains,
 # injection ports and stepped collars at the clavicles.
 for i in range(3):
  l=R(337,698)+s*32
  root=Vector((s*(72+i*12),1111+i*11,256+i*13));top=Vector((s*(145+i*28),958+i*18,256+i*17))
  path=[root,top,(s*(152+i*34),l+98,242+i*8),(s*(125+i*37),l,171+i*14),(s*(168+i*25),l+72,102),(s*202,840-i*22,14)]
  sinew('charcoal' if i!=1 else 'vein',path, [6,5,5,5,5,7],7,4)
  for f,r,wid,m in [(.19,10,27,'vial'),(.28,11,10,'plaque06'),(.37,9,11,'attic06')]:
   collar(m,root,top,f,r,wid)
  if i==1:
   collar('vial',root,top,.64,10,49)
   for f in (.46,.78):collar('plaque06',root,top,f,11,5)
 # Braids tied around the ribs, taut up to the body, broken where the line slackens.
 for j in (0,1):
  pts=[(s*(111+28*j),965,189),(s*(99+30*j),880,162),(s*(88+31*j),806,119),(s*(62+33*j),734,78)]
  sinew('scar06' if j==0 else 'ligament06',pts,[3.4,3,3,1],6,3)
  for i in range(4):
   h=904-i*39;z=168-i*22;x=s*(109+27*j-i*6)
   sinew('charcoal',[(x-s*11,h+9,z-12),(x,h+4,z+4),(x+s*10,h-2,z-8)],[1.5,1.9,1.3],5,2)
# A sternal brace riveted through a narrow steel eyelet, wire tied across the seam.
organ('marrow',[(0,1005,180,22),(0,943,192,28),(-4,834,140,21),(1,727,74,11)],.64,.17)
for j in range(6):
 h=945-j*37;z=204-j*20
 for s in [-1,1]:wink('attic06',(s*24,h,z+2),(6,6,5))
 sinew('charcoal', [(-26,h+2,z),(0,h-7,z+13),(24,h-2,z)],[2.2,2.1,2.2],6)
 if j<5:sinew('attic06',[(-23,h,z),(4,h-20,z+3),(24,h-37,z-21)],[1.6,2.1,1.6],5)
wraps(Vector((0,961,75)),Vector((0,1170,238)),.68,96,22,4)
wraps(Vector((0,470,-310)),Vector((0,831,-15)),.41,165,42,4)
# On the patient's right: a stamped, bent brass inventory plate marked 06.
def tagpt(x,y,z):return Vector((-96+x+.18*y,827+y,192-.17*x+.55*y+z))
vs=[];fs=[]
for f in (-1,1):
 for x,y in [(-26,32),(22,32),(30,24),(30,-34),(-30,-34),(-30,25)]:
  vs.append(pt(*tagpt(x,y,f*2)))
fs=[(0,1,2,3,4,5),(11,10,9,8,7,6)]+[(i,(i+1)%6,(i+1)%6+6,i+6) for i in range(6)]
mesh('plaque06',vs,fs)
for digit in [[(-19,12),(-11,15),(-7,7),(-8,-14),(-15,-16),(-20,-13),(-20,10),(-19,12)],[(20,13),(12,15),(7,8),(6,-10),(11,-16),(18,-15),(20,-4),(17,0),(8,-1)]]:
 sinew('charcoal',[tagpt(x,h,2.5) for x,h in digit],[1.7]*len(digit),6,2)
sinew('attic06',[tagpt(-4,27,0),(-93,892,198),(-101,935,211),(-75,973,190)],[3,2,2,3],7)
wink('attic06',tagpt(-4,25,2),(4,4,3))
for s in [-1,1]:
 for i in range(5):
  x=s*R(79,145);z=R(-244,-64);length=R(241,536)
  vs=[];fs=[]
  for j in range(17):
   q=j/16;w=(1-q**3)*R(12,26)
   for v in [-1,1]:
    vs.append(pt(x+v*w+21*sin(q*5+i),612-q*length,z+sin(10*q+i)*15+v*4))
   k=len(vs)-1
   if j:fs.append((k-3,k-1,k,k-2))
  mesh('gauze',vs,fs)
build('Husk')
# The game solves these exact three opposing pairs. Do not move bind anchors.
triples=[[(214,978,101),(640,1504,33),(723,118,470)],[(172,764,-74),(850,1040,-317),(910,112,-43)],[(126,508,-327),(483,902,-718),(555,103,-827)]]
for side,s in [('L',-1),('R',1)]:
 for i,row in enumerate(triples):
  a,bend,c=[Vector((x*s,h,z)) for x,h,z in row]
  label=side+str(i)
  for seg,(base,tip) in enumerate([(a,bend),(bend,c)]):
   axis=(tip-base).normalized()
   e1=axis.cross(Vector((0,0,1))).normalized();e2=axis.cross(e1)
   radii=[76,73,55,42,30,33,43,47,40] if not seg else [39,46,39,31,23,19,22,24,22]
   ts=[0,.11,.22,.37,.58,.78,.89,.956,1]
   line=[base.lerp(tip,q)+e1*sin(q*pi)*s*(13+8*seg)+e2*sin(q*tau)*9 for q in ts]
   organ('marrow',[(*p,r) for p,r in zip(line,radii)],.82,.18,13,3)
   # Paired shafts diverge around the olecranon, then taper to the wrist.
   outward=(e1*s*.68+e2*.48).normalized()
   path=[v+outward*(r*.39+sin(t*pi)*(16+6*seg)) for t,r,v in zip(ts,radii,line)]
   organ('ligament06',[(*p,r) for p,r in zip(path,[19,12,17,16,12,6,9,14,8])],.64,.16,7,2)
   for j in range(4):
    t=j*tau/4+R(-.31,.31)
    path=[v+(cos(t+q*.48)*e1+sin(t+q*.48)*e2*.91)*r*.92 for q,v,r in zip(ts,line,radii)]
    sinew('ligament06' if j%2==0 else 'bone',path,[2,9,11 if not seg else 6,7,5,5,6,4,1],6,2)
   if not seg:
    wink('marrow',base,(86,78,79))
    wink('ligament06',tip,(53,56,51))
    # Pointed elbows: broad articular knob followed by an asymmetric hooked spur.
    organ('bone',[(*tip,31),(*(tip+Vector((s*11,24,0))),39),(*(tip+Vector((s*19,48,6))),24),(*(tip+Vector((s*36,64,13))),5)],.92,.17,10,3)
    # Follow the muscle centreline, so the wrap grips the bone rather than hovering.
    wraps(line[4],line[5],.79,39,21,3)
    wraps(line[4],line[5],.473,36,9,1,'ligament06')
   else:
    wraps(line[0],line[2],.49,50,25,3)
    wraps(line[5],line[7],.612,26,18,3)
    # A worn constricting band, sitting on top of the cloth.
    collar('ligament06',line[0],line[2],.488,53,18,4)
    collar('ligament06',line[5],line[7],.581,28,12,-4)
    # Cloth tearing from one binding; small knots and a slack half-hitch.
    if i<2:
     anchor=line[1]+Vector((s*33,7,28));hang=R(85,186)
     for strip in range(2):
      vs=[];fs=[]
      for rownum in range(9):
       q=rownum/8
       for edge in (-1,1):
        p=anchor+Vector((s*(q*(41+13*strip)+9*sin(q*5)+edge*7*(1-q**3)), -q*hang*(1-.31*strip),17*strip+17*sin(6*q)+edge*4))
        vs.append(pt(*p))
       if rownum:
        k=len(vs)-1;fs.append((k-3,k-1,k,k-2))
      mesh('gauze',vs,fs)
     wink('gauze',anchor,(13,12,12))
     sinew('ligament06',[anchor,anchor+Vector((s*20,-20,2)),anchor+Vector((s*30,-41,8)),anchor+Vector((s*15,-32,12)),anchor],[2.1,2,2,2,2],5,2)
   build(('Upper' if not seg else 'Lower')+label)
  x,h,z=c
  # Palm is an arched fan. Hinged fingers have raised knuckles and tendons,
  # dark, decurved nails and separate thumbs, not five identical radial cones.
  organ('marrow',[(x,h+10,z-6,17),(x,h-9,z+2,26),(x,h-32,z+18,45),(x,h-48,z+35,52),(x,h-51,z+55,38)],.55,.09,15,3)
  for j in range(5):
   f=s*[-2.12,-1.07,-.26,.54,1.35][j]
   length=[92,166,187,170,134][j]*R(.96,1.045)
   reach=length*(1-.047*i)
   t=f*R(45,51);u=f*21
   p=[(x+f*7,h-4,z-3),(x+u,h-36,z+34),(x+t*.63,63+R(-5,5),z+reach*.48),
      (x+t*.91,42,z+reach*.71),(x+t,28,z+reach*.92),(x+t+f,16,z+reach)]
   organ('marrow',[(*v,r) for v,r in zip(p,[9,13,12,9.2,8.2,6.4])],.89,.06,8,2)
   for q in (2,3):wink('ligament06',Vector(p[q]),(11 if q==2 else 9,11,10))
   sinew('ligament06',[(X,H+8,Z+6) for X,H,Z in p[:4]],[2.5,3,2.2,.4],5,2)
   organ('enamel',[(x+t,23,z+reach-8,5.5),(x+t,18,z+reach+6,7.3),(x+t-s*3,7,z+reach+26,4.6),(x+t-s*8,2.5,z+reach+43,.52)],.67,.07,8,2)
  build('Digits'+label)
# The mask is an ellipsoid sculpted in the 1254-px reference plane.
# Coordinates below are X, height, depth, in mm relative to the IK bind pose.
# Only its exposed skin uses a frontal projection. Teeth, gums, cloth edges,
# restraints, eye and lashes have their own surfaces even in grazing views.
outline=[(1,9),(14,75),(32,138),(99,247),(191,335),(329,392),(440,416),(619,399),(753,376),(846,343),(956,307),(1065,243),(1154,178),(1215,121),(1240,78),(1248,9)]
profile=[(1,7),(61,75),(211,130),(416,149),(581,145),(728,131),(835,137),(932,128),(1030,121),(1154,126),(1220,101),(1248,65)]
def interp(data,v):
 for (x,y),(u,w) in zip(data,data[1:]):
  if v<=u:return y+(w-y)*(v-x)/(u-x)
 return data[-1][1]
def gauss(x):return exp(-x*x)
def lips(x):
 q=min(1,abs(x)/356)
 return 833-99*q**2.6+4*sin(.023*x),1045-308*q**2.38+3*sin(.034*x)
def depth(v,u):return interp(profile,v)*(1-(1-u)**1.57*.86) if u>0 else 19+u*(127+22*gauss((v-330)/240))
def skinpoint(x,v,u):
 X=abs(x)
 def g(a,c,w,h):return gauss((X-a)/w)*gauss((v-c)/h)
 # Recessed tear troughs, crooked septum, compressed nostrils and puckered skin.
 z=depth(v,u)
 if u>0:
  a,d=lips(x)
  inside=1/(1+exp(min(60,(a-v)/5)))/(1+exp(min(60,(v-d)/5)))
  k=(v-710)/148
  fold=73+94*k+12*sin(k*3)
  r=40*g(0,697,64,66)+24*g(0,624,51,93)+18*g(68,714,34,44)-22*g(49,731,16,13)
  r+=16*g(235,679,98,78)-23*g(282,887,76,96)-7*g(0,780,16,39)
  r+=(-6*gauss((X-fold)/12)+6*gauss((X-fold-27)/25))*gauss((k-.45)/.49)
  r+=11*gauss((v-a+10)/19)+9*gauss((v-d-12)/21)-79*inside
  r+=4*gauss((v-1129)/82)-6*g(0,1088,54,16)+.74*sin(x*.29+v*.082)*g(60,804,279,260)
  r+=3*sin(v*.066+x*.019)*g(0,290,390,338)-13*gauss((x+156)/73)*gauss((v-449)/46)
  z+=r*u**.7
 return Vector((.363*x,1240+(627-v)*.343,288+z))
def maskpoint(x,v):
 x=max(-.999,min(.999,x/interp(outline,v)))
 return skinpoint(x*interp(outline,v),v,sqrt(1-x*x))
vs=[];fs=[];throat=[]
# Concentrate samples at the bridge, nose, lips and hollow cheeks.
rings=[1,5,9]+list(range(14,570,18))+list(range(570,1095,7))+list(range(1095,1245,12))+[1247]
k=100
for j,v in enumerate(rings):
 for i in range(k):
  t=(i/k-.5)*tau;u=cos(t);x=sin(t)*interp(outline,v)
  vs.append(pt(*skinpoint(x,v,u)))
  if j:
   l=j*k+i;q=j*k+(i+1)%k;fs.append((l-k,l,q,q-k))
   a,d=lips(x)
   if u>0 and a+10<v<d-4:throat.append(len(fs)-1)
fs.extend([list(range(k)),list(reversed(range(len(vs)-k,len(vs))))])
o=mesh('grin',vs,fs)
o.data.materials.append(M['palate'])
for j in throat:o.data.polygons[j].material_index=1
# Both rows use independent gum arcs. Each enamel crown tilts in two
# directions and has fluted faces, a neck, a bevel and an offset biting edge.
def socket(x,lower):
 v=lips(x)[lower]
 u=sqrt(max(.01,1-(x/interp(outline,v))**2))
 return Vector((.363*x,1240+(627-v)*.343,288+depth(v,u)-10))
dental={}
def dkey(co):return tuple(round(value*1e6) for value in co)
for lower in [0,1]:
 sig=1 if lower else -1
 xs=[-310+620*i/40 for i in range(41)]
 rim=[socket(x,lower)+Vector((0,sig*1,-1)) for x in xs]
 sinew('mucosa',rim,[9-5*(abs(x)/310)**2 for x in xs],10,1)
 for s in [-1,1]:
  X0=0
  for tooth,w in enumerate(([39,34,35,27,29,26,25,23,21,18] if lower else [51,37,31,30,28,26,24,21,20,17])):
   x=s*(X0+w*.5);X0+=w
   root=socket(x,lower)
   gap=(lips(x)[1]-lips(x)[0])*.343
   length=gap*(.353 if lower else .438)*R(.74,1.02)
   needle=tooth in ([2,4] if lower else [2,3,5])
   if needle:length*=1.19
   dx=R(-.17,.17);dz=R(-.18,.16)
   if tooth==7 and s==-1:length*=.56
   u=(socket(x+1,lower)-socket(x-1,lower)).normalized()
   out=Vector((-u.z,0,u.x)).normalized()
   tip=R(.094,.25) if needle else R(.45,.84)
   vs=[];fs=[];N=11
   for j,(t,r) in enumerate([(-.15,.60),(.15,.86),(.31,1),(.62,.94 if not needle else .72),(.91,tip+.10),(1,tip)]):
    ctr=root+Vector((length*dx*t,sig*length*t,0))+out*(length*dz*t+2*sin(pi*t))
    for i in range(N):
     th=tau*i/N;cx=cos(th);cy=sin(th)
     xcomp=math.copysign(abs(cx)**.69,cx);zcomp=math.copysign(abs(cy)**.85,cy)
     ripple=.93+.09*cos(th*4+.16*t)
     v=ctr+u*(xcomp*r*w*.181)+out*(zcomp*r*5.1*ripple)
     # Register each separate tooth to a real enamel swatch in the packed face.
     co=pt(*v)
     tooth_u=599+24*xcomp
     tooth_v=849+73*max(0,t)
     if lower:tooth_u,tooth_v=617+19*xcomp,1041-62*max(0,t)
     if tooth in (3,5,7):tooth_u,tooth_v=509+15*xcomp,846+81*max(0,t)
     dental[dkey(co)]=(tooth_u/1254,1-tooth_v/1254)
     vs.append(co)
     if j:
      l=N*j+i;q=N*j+(i+1)%N
      face=(l-N,q-N,q,l)
      fs.append(face if sig<0 else face[::-1])
   fs.append(tuple(range(len(vs)-N,len(vs)))[::(-sig)])
   mesh('grin',vs,fs)
 # saliva threads draw the eye to the unnatural opening
for x in [-222,103,234]:
 a=socket(x,False);d=socket(x+9,True)
 sinew('filament',[a,a.lerp(d,.27)+Vector((1,0,-3)),a.lerp(d,.85),d],[.85,.37,.28,.63],5,2)
# Stitches pull both corners of the smile up towards the temples.
for s in (-1,1):
 for j in range(5):
  x=s*(288+14*j);v=777-16*j
  start=maskpoint(x-s*16,v-22);endp=maskpoint(x+s*12,v+17)
  mid=start.lerp(endp,.55)+Vector((s*3,0,7))
  sinew('enamel',[start-Vector((0,0,3)),start,mid,endp,endp-Vector((0,0,3))],[.82,1.17,1.08,1.15,.8],5,2)
  sinew('enamel',[mid-Vector((1,0,0)),mid,mid+Vector((s*R(2,5),R(-6,5),2))],[1.32,.89,.12],5,1)
 # Each nostril has a tunnel and a recessed opening, rather than a black flat decal.
 a=maskpoint(47*s,730)
 oval('palate',a.x,a.y,a.z+7,4.4,2.4,5,-.12*s)
# A single bare iris peeks through the opening between two damaged wraps.
# The curved almond socket occludes the sclera at the medial/lateral corners.
eye_center=Vector((-56,1302,420.2))
et=Vector((.987,.156,.05)).normalized();eu=Vector((-.156,.987,0)).normalized();ef=et.cross(eu).normalized()
def ocular(x,h,z):return eye_center+et*x+eu*h+ef*z
def almond(a,wide,tall):
 return Vector((wide*cos(a),tall*sin(a)*(.70+.30*abs(sin(a))),0))
for order,(name,layers) in enumerate([
 ('palate',[(1,1,-1),(17,9,4),(33,15,3),(37,20,-7)]),
 ('ivory',[(1,1,13),(9,7,11.8),(16,9,10),(24,11,4)]),
 ('mucosa',[(21,9.4,6),(25,12.8,7),(28,14,4.8),(33,16,2)]),
 ('ciliary',[(.1,.1,13),(5.2,5.2,13.7),(7.2,7.4,13.1),(8.3,8.5,12.1)]),
 ('palate',[(.08,.08,14.5),(1.7,3.5,14.3),(2.9,4.1,13.5)]),
]):
 vs=[];fs=[];k=36
 for j,(w,h,d) in enumerate(layers):
  for i in range(k):
   a=tau*i/k
   p=almond(a,w,h) if order<3 else Vector((w*cos(a),h*sin(a),0))
   vs.append(pt(*ocular(p.x,p.y,d)))
   if j:
    l=j*k+i;q=j*k+(i+1)%k;fs.append((l-k,l,q,q-k))
 mesh(name,vs,fs)
for x,y,size in [(-3,3.1,1.25),(-.5,4.2,.46),(3.7,-2,.53)]:
 oval('glint06',*ocular(x,y,14),size,size,size*.65)
for i in range(16):
 t=tau*i/16
 sinew('filament',[ocular(4*cos(t),4*sin(t),13.55),ocular(7.3*cos(t),7.4*sin(t),13.22)],[.29,.13],4,1)
# Closed relief ribbons follow the actual cranium, including off-axis views.
# Opposed arcs split over the left socket; the binding is still intact on the right.
def bandpos(t,j,q,r=0):
 i=j+q
 u=cos(t);s=sin(t)
 lift=gauss((t+.414)/.215)
 v=152+i*97+52*sin(2*t+.64*j)+21*cos(t*3+j)+7*sin(t*9+.32*j)+2*cos(t*24+q)
 if j==2:v=324+74*q-56*lift+42*sin(2*t+.91)
 if j==3:v=430+120*q+74*lift-60*sin(1.87*t) * gauss(t/.9)+11*cos(t*4+.7)
 if j==4:v=506+110*q+51*sin(2*t-1.4)+55*lift+22*sin(3*t+.24)
 # Explicitly draw the front flaps around the almond-shaped opening.
 if j in [2,3] and -.80<t<-.01:
  e=max(0,1-((t+.407)/.296)**2)
  if j==2:v=min(v,452-57*sqrt(e)-57*(t+.407))
  if j==3:v=max(v,452+49*sqrt(e)-57*(t+.407))
 x=s*interp(outline,v)
 p=skinpoint(x,v,u)
 n=Vector((s,max(0,.9-v/405),u)).normalized()
 billow=(3.6+1.25*j+2.13*sin(q*pi)+1.48*sin(t*12+j+q)+.65*cos(t*26-4*q))
 if j==3:billow+=4*lift
 return p+n*(billow+r)
for j in range(5):
 vs=[];fs=[]
 angles=[-pi+i*tau/96 for i in range(97)]
 for i,t in enumerate(angles):
  for k,q in enumerate((0,.061,.28,.58,.94,1)):
   p=bandpos(t,j,q)
   vs.append(pt(*p))
   if i and k:
    l=len(vs)-1;fs.append((l-7,l-6,l,l-1))
 # UV follows skin at the front but wraps around instead of projecting a second face.
 o=mesh('grin',vs,fs)
 for q in (0,1):
  path=[bandpos(t,j,q,.55) for t in angles]
  sinew('linen06',path,[R(.59,1.22) for _ in path],5,1)
# Broken gauze filaments, a couple of threads stretched over the socket.
for i in range(43):
 j=random.choice([1,2,3,4]);t=R(-1.64,1.62);q=random.choice([0,1])
 start=bandpos(t,j,q,1)
 endp=bandpos(t+R(.02,.14),j,q,R(1,4))
 mid=start.lerp(endp,.6)+Vector((R(-2,3),R(-5,-1),R(1,5)))
 sinew('linen06',[start,mid,endp],[.48,.33,.12],4,2)
# Wrap folds physically overlap the ocular margins and bury the corners.
# These create a ripped window, with broken weft and loose seam thread.
for up in [-1,1]:
 vs=[];fs=[]
 def lip06(f,q):
  x=f*(26+15*q)
  h=up*(max(0,1-f*f)**.60*(8.25+14*q)+1+1.4*sin(f*6+up)+.42*sin(f*24)+q*3)
  z=4+4*(1-f*f)+sin(q*pi)*3+1.1*cos(f*9)-q*(7+7*max(0,-f))
  return ocular(x,h,z)
 for i in range(33):
  f=(i/16)-1
  for j,q in enumerate([0,.07,.2,.55,.9,1]):
   vs.append(pt(*lip06(f,q)))
   if i and j:
    l=len(vs)-1;face=(l-7,l-6,l,l-1)
    fs.append(face if up<0 else face[::-1])
 mesh('grin',vs,fs)
 path=[lip06(i/16-1,0) for i in range(33)]
 sinew('linen06',path,[R(.54,1.09) for _ in path],6,1)
 for i in range(5):
  q=R(-.8,.8)
  a=lip06(q,0)
  sinew('linen06',[a,a+eu*R(-3,3)+ef*2,lip06(q+.12,0)],[.29,.22,.15],4,2)
 for side in (-1,1):
  for j in range(4):
   p=7+1.71*j
   a=ocular(side*18,up*(j+2),10.4);d=ocular(side*p,up*(j+1),12)
   sinew('mucosa',[a,a.lerp(d,.63)+eu*R(-1.5,1.5),d],[.32,.21,.04],4,1)
for t in [-.59,-.543,-.261]:
 a=bandpos(t,2,1,1);d=bandpos(t-.05,3,0,2)
 sinew('linen06',[a,a.lerp(d,.43)+Vector((-2,0,8)),d],[.55,.38,.41],4,3)
# Hanging unravelled strips attach to the back of the knot, not to the torso.
for s in [-1,1]:
 for i in range(3):
  vs=[];fs=[];length=R(281,521)
  for j in range(24):
   q=j/23;w=(1-q**3.3)*R(11,17)
   for f in [-1,1]:
    vs.append(pt(s*(114+q*71+q*22*sin(i+6*q)+f*w),1332-q*length,270+11*i-95*q+22*sin(q*10+i)+5*f))
   l=len(vs)-1
   if j:fs.append((l-3,l-1,l,l-2))
  mesh('gauze',vs,fs)
head=build('Blindfold')
d=head.data
for p in d.polygons:
 if d.materials[p.material_index].name!='grin':continue
 for l in p.loop_indices:
  x,y,z=d.vertices[d.loops[l].vertex_index].co
  uv=dental.get(dkey((x,y,z)))
  if uv:
   d.uv_layers.active.data[l].uv=uv
   continue
  # Keep original skin registration at the front; crown and rear sample linen only.
  u=627+x/.000363;v=627+(1.240-z)/.000343
  if y>-.305:
   u=627+232*sin(x*10)
   v=325+102*sin(y*21)+48*cos(z*28)
  d.uv_layers.active.data[l].uv=(max(8,min(1245,u))/1254,1-max(9,min(1243,v))/1254)
# The sheet on the gurney: local up runs from waist to crown. The hip is its hinge.
profile=[(-61,146,65),(0,174,93),(111,164,111),(250,207,125),(388,235,148),(477,223,128),(530,151,93),(570,105,79),(622,103,109),(707,115,123),(788,108,92),(848,78,67),(875,23,18),(879,3,3)]
vs=[];fs=[];k=96
for j,(h,w,d) in enumerate(smoothpath(profile,6)):
 for i in range(k):
  t=tau*i/k
  x=cos(t)*w;z=-sin(t)*d
  wr=sin(t*9+h*.012)+.5*sin(t*19-h*.008)+.34*sin(t*27+.024*h)
  fold=wr*(4+3*sin(h*.009))
  if z>0:
   X=abs(x)
   def G(a,v,u,l):return exp(-((X-a)/u)**2-((h-v)/l)**2)
   z+=39*G(0,696,21,32)+11*G(0,731,22,56)-20*G(43,727,24,15)
   z+=13*G(38,752,36,12)-34*G(0,645,35,23)+10*G(0,604,38,19)
   z+=10*G(81,373,52,72)
  vs.append(pt(x+cos(t)*fold,h,112+z-sin(t)*fold+max(0,h-501)*.19))
  if j:
   l=j*k+i;q=j*k+(i+1)%k;fs.append((l-k,q-k,q,l))
mesh('shroud',vs,fs)
for h,w,d in [(171,184,126),(427,236,156)]:
 for j in range(3):
  tube('tendon',[(w*cos(i*tau/48),h+13*sin(i*tau/48+j)+j*6,112-d*sin(i*tau/48),3.5) for i in range(49)],6,1)
for s in [-1,1]:
 for j in range(3):
  tube('vein',[(s*(38+j*8),731,278,2),(s*(40+j*5),706,285,1.8),(s*(33+j*6),687-j*7,278,1.4),(s*(41+j*3),660-j*9,245,.1)],6,3)
build('WindingSheet')
elliptical('shroud',[(-15,-864,71,88,70),(0,-805,102,125,92),(13,-680,75,117,62),(4,-407,108,141,93),(0,-308,111,124,99),(0,-128,102,170,107),(0,-15,105,175,112),(0,42,97,157,74)],72,.043,5)
build('SheetLegs')
