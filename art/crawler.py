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
  if m not in ('marrow','tendon','gauze','bone'):continue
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
# Spine curling up and forward out of an emaciated horizontal trunk.
elliptical('tendon',[(0,334,-379,91,92),(0,434,-356,167,225),(0,531,-264,147,233),(0,647,-141,114,172),(0,778,-21,196,163),(0,933,23,259,182),(0,1024,48,206,135),(0,1060,81,104,95)],48,.018)
sinew('marrow',[(0,390,-541),(0,567,-365),(0,710,-209),(0,983,-112),(0,1084,24),(0,1116,164),(0,1203,282)],[110,92,77,110,91,76,85],24,4)
for i in range(15):
 q=i/14
 oval('bone',0,520+595*q,-515+569*q,45,28,57)
for s in [-1,1]:
 for j in range(7):
  q=j/6
  sinew('bone',[(0,969-j*41,189-j*19),(s*95,970-j*43,207-j*18),(s*(204-q*50),1014-j*48,143-j*21),(s*(231-q*49),1027-j*46,28-j*20),(s*133,1000-j*44,-104-j*19),(s*30,974-j*42,-149-j*20)],[10,16,13,12,10,7],10)
 for i in range(5):
  sinew('tendon',[(s*(200-i*21),941,38+i*24),(s*(98-i*7),1051,135+i*17),(s*(66-i*8),1141,231+i*19)],[21,10,6])
 for i in range(3):
  # loops of old tubing dangling under the jaw
  l=R(329,682)
  sinew('charcoal' if i!=1 else 'vein',[(s*(91+i*18),1156,292),(s*(132+i*38),994,261),(s*(124+i*21),l+114,227),(s*(147+i*22),l,183),(s*196,l+80,119),(s*228,834,6)], [5,5,5,5,5,7],7,5)
  oval('vial',s*(99+i*18),1130,286,11,22,11)
# Sternum, collar and ripped restraints
sinew('bone',[(0,997,188),(0,921,212),(0,824,156),(0,722,89)],[24,29,22,11])
wraps(Vector((0,957,67)),Vector((0,1170,238)),.68,96,23,4)
wraps(Vector((0,470,-310)),Vector((0,831,-15)),.41,164,42,4)
for s in [-1,1]:
 for i in range(5):
  x=s*R(85,149);z=R(-244,-64);length=R(248,571)
  vs=[];fs=[]
  for j in range(17):
   q=j/16;w=(1-q**3)*R(12,25)
   for v in [-1,1]:
    vs.append(pt(x+v*w+21*sin(q*5+i),612-q*length,z+sin(10*q+i)*15+v*4))
   k=len(vs)-1
   if j:fs.append((k-3,k-1,k,k-2))
  mesh('gauze',vs,fs)
build('Husk')
# Shoulder, elbow and wrist for each of the three opposing pairs, in millimetres
triples=[[(214,978,101),(640,1504,33),(723,118,470)],[(172,764,-74),(850,1040,-317),(910,112,-43)],[(126,508,-327),(483,902,-718),(555,103,-827)]]
for side,s in [('L',-1),('R',1)]:
 for i,row in enumerate(triples):
  a,bend,c=[Vector((x*s,h,z)) for x,h,z in row]
  label=side+str(i)
  for seg,(base,tip) in enumerate([(a,bend),(bend,c)]):
   axis=(tip-base).normalized()
   e1=axis.cross(Vector((0,0,1))).normalized();e2=axis.cross(e1)
   if seg==0:
    radii=[76,72,54,39,34,39,42]
   else:radii=[43,49,40,29,21,21,23]
   line=[];ts=[0,.12,.28,.49,.75,.93,1]
   for q in ts:line.append(mix(base,tip,q)+e1*sin(q*pi)*s*(13+8*seg))
   sinew('marrow',line,radii,15,4)
   for j in range(6):
    t=j*tau/6+R(-.3,.3)
    path=[v+(cos(t+q*.48)*e1+sin(t+q*.48)*e2)*r*.94 for q,v,r in zip(ts,line,radii)]
    sinew('tendon' if j%3==0 else 'bone',path,[2,6,8 if seg==0 else 5,5,4,3,1],6,3)
   if not seg:
    oval('marrow',*base,82,78,75)
    oval('tendon',*tip,53,55,56)
    oval('bone',*(tip+Vector((s*14,26,0))),38,45,41)
    wraps(base,tip,.75,45,22,4)
   else:
    wraps(base,tip,.108,56,26,4)
    wraps(base,tip,.89,28,19,3)
   build(('Upper' if not seg else 'Lower')+label)
  x,h,z=c
  # Flattened palm with spread fingers and black nails
  oval('tendon',x,h-29,z+24,46,58,45,.22*s)
  for j in range(5):
   f=(j-2)*s;length=[101,155,188,161,124][j]
   path=[(x,h,z),(x+f*16,67,z+36),(x+f*33,45,z+length*.45),(x+f*47,32,z+length*.87),(x+f*48,16,z+length)]
   sinew('marrow',path,[11,14,10,8,6],10)
   oval('tendon',*path[2],11,13,11)
   sinew('enamel',[path[-1],(x+f*47,6,z+length+22),(x+f*42,3,z+length+43)],[7,4,.2],7)
  build('Digits'+label)
# Sculpted cranial surface with a curved recessed oral cavity, cheekbones and teeth ridges.
outline=[(7,14),(32,132),(99,247),(191,335),(329,392),(440,416),(619,399),(753,376),(846,343),(956,307),(1065,243),(1154,178),(1215,121),(1240,78),(1247,7)]
profile=[(7,4),(61,75),(211,130),(416,149),(581,145),(728,131),(835,137),(932,128),(1030,121),(1154,126),(1220,101),(1247,65)]
def interp(data,v):
 for (x,y),(u,w) in zip(data,data[1:]):
  if v<=u:return y+(w-y)*(v-x)/(u-x)
 return data[-1][1]
vs=[];fs=[]
k=144
for j in range(125):
 v=j*10+7
 for i in range(k):
  t=(i/k-.5)*tau;u=cos(t)
  x=sin(t)*interp(outline,v)
  X=abs(x)
  z=interp(profile,v)*(1-(1-u)**1.52*.88) if u>0 else 13+u*149
  def g(a,b,w,h):return exp(-((X-a)/w)**2-((v-b)/h)**2)
  y=v+166*(X/333)**2
  aperture=((X/329)**4+((y-951)/121)**4)**.25
  relief=40*g(0,697,65,73)+25*g(0,624,52,96)+19*g(68,714,34,44)-18*g(49,731,16,12)
  relief+=14*g(227,697,93,66)-18*g(278,868,72,95)
  relief+=11*exp(-((aperture-1.05)/.134)**2)-47*exp(-((y-949)/42)**4-(X/247)**8)
  relief+=3.8*cos(x*.132)*exp(-((y-942)/106)**4-(X/260)**8)
  relief+=3.3*sin(v*.066+x*.019)*g(0,290,390,338)
  z+=relief*max(u,0)**.7
  vs.append(pt(.363*x,1240+(627-v)*.343,288+z))
  if j:
   l=j*k+i;q=j*k+(i+1)%k;fs.append((l-k,l,q,q-k))
mesh('grin',vs,fs)
# frayed ends trailing from the back of the blindfold
for s in [-1,1]:
 for i in range(3):
  vs=[];fs=[];length=R(270,536)
  for j in range(28):
   q=j/27
   for f in [-1,1]:
    vs.append(pt(s*(128+q*78+q*22*sin(i+6*q)+f*(1-q*.7)*14),1330-q*length,260+12*i-96*q+21*sin(q*10+i)+5*f))
   l=len(vs)-1
   if j:fs.append((l-3,l-1,l,l-2))
  mesh('gauze',vs,fs)
head=build('Blindfold')
d=head.data
for p in d.polygons:
 if d.materials[p.material_index].name!='grin':continue
 for l in p.loop_indices:
  x,y,z=d.vertices[d.loops[l].vertex_index].co
  d.uv_layers.active.data[l].uv=((627+x/.000363)/1254,1-(627+(1.240-z)/.000343)/1254)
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
