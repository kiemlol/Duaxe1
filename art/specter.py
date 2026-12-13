# Vong áo trắng, the wandering patient. Executed from characters.py, using its mm helpers.
# Facial coordinates (x,v) are measured directly on the supplied 1254 px
# portrait. Each feature is registered to that portrait, even when seen in
# profile. No separate decal, and no textures required beyond the original kit.
def make_specter():
 M['visage'].node_tree.nodes.get('Principled BSDF').inputs['Specular IOR Level'].default_value=.17
 M['locks'].node_tree.nodes.get('Principled BSDF').inputs['Roughness'].default_value=.59
 rng=random.Random(6964)
 rr=rng.uniform

 def interp(keys,v):
  for (a,x),(b1,z) in zip(keys,keys[1:]):
   if v<=b1:return x+(z-x)*(v-a)/(b1-a)
  return keys[-1][1]
 widths=[(-34,12),(0,202),(80,288),(157,329),(310,349),(465,352),(542,344),(632,317),(757,282),(900,226),(1080,177),(1160,151),(1216,105),(1240,65),(1248,9)]
 depths=[(-34,12),(0,63),(135,97),(305,107),(420,100),(562,105),(720,111),(935,113),(1115,115),(1200,107),(1248,87)]

 def relief(x,v,u=None):
  if u is None:u=sqrt(max(0.,1-(x/interp(widths,v))**2))
  if u<=0:return 12+110*u
  z=interp(depths,v)*(1-.78*(1-u)**1.46)
  X=abs(x);s=1 if x>=0 else -1
  def bell(a,b1):return exp(-a*a-b1*b1)
  def g(a,b1,w,d):return bell((X-a)/w,(v-b1)/d)
  # Lift the inner brow into an expression of pain. Leave an asymmetric
  # depression at each temple and cup the eyeballs inside the orbital rim.
  a=172 if s>0 else 163
  o=16*g(117,316,126,54)+6*g(51,294,41,61)-8*g(299,374,53,114)
  o-=29*g(a,407,115,67)
  o+=16*g(a,401,68,48)-4*g(a,443,74,22)
  o+=4*g(a-67,416,16,39)
  # Nasal bone, alar lobes and nostril cavities. Fillets at the inner canthi.
  o+=24*g(0,474,45,122)+27*g(0,561,54,48)+9*g(0,594,27,37)
  o+=16*g(59,587,25,26)-10*g(43,604,18,12)-2*g(83,580,11,24)
  o-=4*g(0,653,14,35)
  # Zygoma, under-eye bag, hollow buccal fat pad, narrow tendon at the
  # corner of the lips; the left side has slumped further than the right.
  o+=17*g(227,512+s*9,88,79)-15*g(223,662+s*8,65,104)
  o+=8*g(239,825,36,123)
  o+=2.6*bell((X-a)/86,(v-458+.0024*(X-a)**2)/12)
  o-=1.8*bell((X-a)/80,(v-473+.0023*(X-a)**2)/8)
  for i in range(3):
   line=89+39*sin((v-559)*.009)+i*8+.005*(v-664)**2
   d=(X-line)/8
   o-=3.5*bell(d,(v-682)/84)/(i+1)
  # Undercut the lips. Deepening the cavity also allows the individual
  # teeth and oral filaments to be read from oblique angles.
  q=v-912-.025*x
  r=((X/102)**3.2+(abs(q)/194)**3.2)**(1/3.2)
  o+=11.6*exp(-((r-1.03)/.15)**2)-63/(1+exp(min(32,28*(r-.844))))
  o+=2.0*cos(27*atan2(q*.52,x)+.02*v)*exp(-((r-1.058)/.095)**2)
  o+=8*g(0,1183,91,56)-4*g(0,1154,57,17)
  o+=.58*sin(v*.105+x*.063)*sin(x*.28-v*.11)+.36*sin(x*.11-v*.143)
  return z+o*u**.68

 def facept(x,v,d=0):
  return (.273*x,1636+(405-v)*.277,190+relief(x,v)+d)
 def grid(m,rows,cols,fn,ring=False):
  vs=[];fs=[]
  for j in range(rows+1):
   for i in range(cols+int(not ring)):
    vs.append(pt(*fn(i/cols,j/rows)))
  n=cols+int(not ring)
  for j in range(rows):
   for i in range(cols):
    a=j*n+i;q=j*n+(i+1)%n;fs.append((a,a+n,q+n,q))
  mesh(m,vs,fs)

 # Face-dense topology, 82 active loops in front, 14 around occiput.
 def skull(t,h):
  v=1248-1282*(1-h)
  a=(t-.5)*tau
  # Concentrate loops across the face, rather than the hidden back.
  a=a*.45 if abs(a)<pi*.82 else (1 if a>0 else -1)*(pi*.369+(abs(a)-pi*.82)*.631/.18)
  u=cos(a);x=sin(a)*interp(widths,v)
  return (.273*x,1636+(405-v)*.277,190+relief(x,v,u))
 grid('visage',160,112,skull,True)
 # Globe, upper & lower lid, punctum, tear film, orbital bags. The real
 # eye is a curved almond patch, not another sphere in front of the face.
 material('lacrima','493b38',.13)
 wet=([],[]);lids=([],[])
 for s,a,v0 in [(-1,-163,400),(1,167,397)]:
  def eye(u,t):
   x=u*2-1;arc=(max(0.,1-x*x))**.82
   v=v0+18-5*x*s+arc*(-58+76*t)
   return facept(a+70*x,v,.35+arc*(1.1+8.4*sin(t*pi)**.93))
  grid('visage',9,26,eye)
  for low in (0,1):
   path=[]
   for j in range(25):
    u=j/24
    x,h,z=eye(u,low)
    path.append((x,h,z+.52,1.9*sin(u*pi)**.46+.24))
   tube('visage',path,7,1,lids)
   if low:
    tube('lacrima',[(x,h+.7,z+1.58,r*.25) for x,h,z,r in path[1:21]],5,1,wet)
  for f in [0,1]:
   path=[]
   for j in range(13):
    t=j/12
    x=a+64*(t*2-1)
    v=v0+39+(.8-t)*s*11+sin(t*pi)*(18+f*13)
    path.append((*facept(x,v,.48),.18+.78*sin(t*pi)))
   tube('visage',path,6,2,lids)
  # Wet tracks follow the contours of the emaciated cheeks.
  for i,(length,start,w) in enumerate([(329 if s<0 else 255,210,1.48),(125,183,.75)]):
   path=[]
   for j in range(33):
    t=j/32
    v=443+t*length
    x=s*(start-18*sin(t*7)*t+5*sin(t*13)+9*t)
    path.append((*facept(x,v,.17),w*(.46+.24*sin(t*22)+.24*cos(t*15))))
   tube('lacrima',path,6,1,wet)
   x,h,z,_=path[-1];oval('lacrima',x,h-.45,z,w*.91,w*2.13,w*.83)
 # Teeth have independent arched crowns with blunt, irregular chipped edges.
 # Exact footprint within the old texture; roots merge with the folded gums.
 for x0,v0,x1,v1,tilt in [(-65,735,-37,765,-2),(-38,730,-10,769,-3),(-11,730,7,770,1),(8,730,40,769,3),(40,732,66,764,-1)]:
  def crown(t,q):
   x=x0+(x1-x0)*(.5+(t-.5)*(1-.12*q**7))
   v=v0+q*(v1-v0+tilt*(t-.5)-3.2*(t-.5)**2)
   return (.273*x,1636+(405-v)*.277,295+sin(pi*t)*2.6-3*q+2*sin(pi*q)-.0017*x*x)
  grid('visage',6,8,crown)
  for t in [.12,.88]:
   path=[]
   for j in range(9):
    x,h,z=crown(t,j/8)
    path.append((x,h,z-.51,.5+.35*sin(j*.3927)))
   tube('visage',path,5,1,lids)
 for x0,x1 in [(-79,-72),(-70,-56),(85,78)]:
  tube('lacrima',[(.273*x0,1537,293,.34),(.265*x0,1510,282,.31),(.264*x1,1479,279,.22),(.273*x1,1457,282,.4),(.273*x1,1444,295,.56)],5,3,wet)
 mesh('visage',*lids)
 mesh('lacrima',*wet)

 # Receding bottom teeth and four interior molars tucked behind the lip.
 # A separate material avoids repainting the old portrait and allows the
 # lower incisal surfaces to be seen at a glancing angle.
 material('ivory_remnant','685649',.58)
 for s in (-1,1):
  for j in range(4):
   angle=.247+j*.31
   x=15.7*sin(angle)*s
   h=1454+j*2.25+(j%2)
   d=277.5-14*(1-cos(angle))+(j%2)*.77
   # Low roots reconnect to the inner gum. Vary width and height to
   # suggest chipped incisors rather than regularly spaced beads.
   h-=1.2+(j*7+s*17)%5*.147
   w=2.67-j*.12
   elliptical('ivory_remnant',[(x*.92,h-9,d+2,w*.76,1.9),(x,h-2,d,w,3.6),
    (x,h+.44,d,w*1.04,3.23),(x+.21*s,h+2.9-j*.29,d-.29,w*.85,1.68),
    (x+.18*s,h+3.34-j*.28,d-.29,w*.46,1.21)],10,.012,1)
  for j in range(2):
   oval('ivory_remnant',s*(17+j*2),1536-j*3,282-j*7,2.48,5-j*.55,4.26,.1)
 # Clotted locks rather than a radial fringe. Each broad lock has a
 # tapered blade, a round shadow core and two or three escaping strands.
 oval('locks',0,1651,156,109,125,101)
 for s in (-1,1):oval('locks',s*89,1593,181,30,131,79,-s*.124)
 base=([],[]);loose=([],[])
 def ribbon(path,w,buf,k=6):
  vs,fs=buf
  for j,(x,h,z,r) in enumerate(smoothpath(path,2)):
   ang=.35*sin(j*.34+x*.014)
   for i in range(k):
    t=tau*i/k
    xx=r*w*cos(t);zz=r*.58*sin(t)
    vs.append(pt(x+cos(ang)*xx+sin(ang)*zz,h,z+cos(ang)*zz-sin(ang)*xx))
    l=len(vs)-1
    if j:
     q=l+1 if i<k-1 else l-k+1;fs.append((l-k,q-k,q,l))
 for s in (-1,1):
  for j in range(25):
   front=j<11
   x=rr(75,110) if front else rr(12,106)
   tip=rr(895,1296) if front else rr(934,1330)
   if s<0 and j in [2,3,4,5]:tip-=85
   p=rr(-3,3);curl=rr(27,98)
   z=rr(242,304) if front else rr(64,130)
   r=rr(5.6,12.4) if front else rr(8,15.5)
   # A torn part runs along the left temple. The crown has mass at the
   # back, away from the brow, so its shadow reveals the forehead.
   path=[(-19+s*rr(2,16),1756+p,222+.27*(z-190),r*.58),
         (s*(44+rr(-11,12))-15,1748+p,213+.59*(z-157),r),
         (s*(x*.84),1706+p,z+9,r*.88),
         (s*x,1653+p,z,r)]
   for l in range(1,9):
    q=l/8
    ax=x+sin(q*7+p)*q*27+sin(q*13+p)*8+q*curl
    height=1653+(tip-1653)*q
    depth=z+(23 if front else -112)*q+16*sin(p+q*10)
    path.append((s*ax,height,depth,r*(1-q**1.19)+.17))
   ribbon(path,rr(1.03,1.51),base,6)
   for n in range(4):
    offset=rr(-1.14,1.13);drift=rr(-18,18)
    strand=[]
    for i,(x,h,z,R0) in enumerate(path):
     t=i/(len(path)-1)
     strand.append((x+R0*offset+drift*t**2+sin(t*10+p)*3,h+drift*t,z+R0*.78+sin(t*18+i*.06+p)*6.1,.1+(1-t**1.52)*([2.15,1.02,.62,.34][n])))
    tube('wisps',strand,4,1,loose)
 # Ear-to-cheek wet strands. One group crosses a clouded eye but the
 # middle of the face stays clear during the approaching scream.
 for j in range(25):
  s=-1 if j<17 else 1
  f=rr(-5,5);xx=(rr(19,35) if j<4 else rr(52,88)) if s<0 else rr(71,94)
  a=rr(.32,1.08);ang=rr(-16,16)
  path=[(-16+f,1753,245,a*.8),(-18+xx*.58*s+f,1713,295,a),
        (s*xx,1651+f,316,a*.72),(s*(xx+12)+f,1578,334,a*.58),
        (s*(xx+32)+ang,1455,328,a*.31),(s*(xx+19)+ang,rr(1211,1406),311,.11)]
  tube('locks' if j%4 else 'wisps',path,4,4,loose if j%4==0 else base)
 # A broken nape hides the scalp between the forward locks and the back.
 for s in (-1,1):
  for i in range(18):
   z0=104+8.72*i
   r=rr(4.6,9.36);width=107+rr(-2,12)
   tip=rr(1104,1419)
   path=[(-11+s*6,1760,196,r*.38),(s*67,1740,z0*.5+94,r*.86),
         (s*(width-6),1691,z0-3,r),(s*width,1612,z0,r*.89),
         (s*(width+4),1544,z0+12,r*.74),(s*(width+13),1489,z0+3,r*.71),
         (s*(width+rr(14,41)),tip+12,z0-31,r*.18),(s*(width+36),tip,z0-21,.13)]
   tube('locks',path,5,2,base)
   tube('wisps',[(x+rr(0,6)*s,h+3,z+1,r*.18) for x,h,z,r in path],4,1,loose)
 # Loose hair around the part and broken side silhouette catches rim light.
 for i in range(42):
  s=-1 if i%2 else 1
  r=rr(.27,.71);a=rr(80,123);v=rr(104,258)
  tube('wisps',[(-16+s*9,1751,218,r),(s*a*.48-16,rr(1742,1784),v+.3*(223-v),r*.82),
                (s*a,1691,v+18,r*.68),(s*(a+rr(-15,27)),rr(1491,1611),v,.16)],4,3,loose)
 mesh('locks',*base);mesh('wisps',*loose)
 head=finish('SpecterHead')
 # Retain Clench and drive wet mouth threads with the same deformation as
 # the skin. Clench is 0 at full stretch, 1 when the mouth contracts.
 head.shape_key_add(name='Basis')
 jaw=head.shape_key_add(name='Clench')
 ids=set()
 for p in head.data.polygons:
  if head.data.materials[p.material_index].name in ('visage','lacrima','ivory_remnant'):ids.update(p.vertices)
 for i in ids:
  v=jaw.data[i].co
  a=max(0,min(1,(1.536-v.z)/.109))
  side=max(0,min(1,(-v.y-.144)/.079))
  v.z+=.073*a*side
  v.y-=.010*a*side
  v.x*=1+.085*a*side
  v.x+=.0036*a*side
 jaw.value=0

 # Hunched neck and asymmetric shoulder; sharp clavicles pull beneath
 # the fabric. A narrow doubled neck binding follows the collapsing V.
 elliptical('skin',[(0,1340,58,85,78),(-14,1452,107,58,64),(0,1555,168,61,68),(0,1620,191,70,58)])
 for s in (-1,1):
  tube('skin',[(s*18,1403,171,7),(s*36-8,1468,159,7),(s*51,1502,183,6),(s*44,1543,208,10)],9,4)
 profiles=[(-18,193,-18,283,185),(-22,413,2,281,173),(-6,722,-27,252,154),(0,898,-14,218,144),(14,1064,9,172,119),(0,1201,29,169,111),(-9,1324,59,193,127),(0,1411,84,222,112),(-8,1460,97,160,87),(-7,1476,110,84,66)]
 vs=[];fs=[];k=164
 hems=[rr(-24,24)+25*sin(i*.32)+13*cos(i*.67)+24*cos(i*.16) for i in range(k)]
 rows=list(smoothpath(profiles,6))
 for j,(x,h,z,w,d) in enumerate(rows):
  for i in range(k):
   t=i*tau/k;v=(h-193)/1283
   f=-sin(t);ax=cos(t)
   fold=sin(12*t+v*4)+.62*sin(23*t-5*v)+.43*cos(37*t+6*v)+.19*cos(56*t+v*4)
   tuck=sin(42*v+4*t+1.4*cos(t*3))*(.006+.024*exp(-((v-.75)/.166)**2))
   ripple=1+fold*(.054-.033*v)+tuck+.015*sin(36*v+3*t)
   # A series of diagonal folds run from the loose underarm down to the
   # waist seam. Preserve a relatively calm field on the skirt.
   rise=h+hems[i]*exp(-max(0,v)*15)+11*cos(3*t+v*4)+39*ax*v**4
   rise-=max(0,f)**6*79*v**10
   ribs=3.9*exp(-((v-.793)/.083)**2)*sin(195*v+9*abs(ax)+sin(15*t))
   sag=6*sin(v*92+7*ax-3*abs(ax))*exp(-((v-.677)/.092)**2)
   cloth_crease=max(0,f)*(ribs+sag)
   vs.append(pt(x+w*ax*ripple,rise,z+d*f*ripple+cloth_crease))
   if j:
    l=j*k+i;q=j*k+(i+1)%k
    if j>1 or i%19!=2:fs.append((l-k,q-k,q,l))
 mesh('shroud',vs,fs)
 def fabric(row,i,r,off=0):
  x,y,z=vs[k*row+i%k]
  return (x*1000,z*1000,-y*1000+off,r)
 # Narrow layered neckband, front gathering, torn bias strips and buttons.
 for row,r in [(54,5),(53,2),(51,1.15)]:
  tube('lining',[fabric(row,i,r) for i in range(0,k+1,2)],6,1)
 center=k*3//4
 for n in (-1,1):
  line=[fabric(j,center+n,2.6,3.5) for j in range(54,27,-1)]
  tube('shroud',line,7,1)
  tube('lining',[(x+n*2.2,h,z+.9,.59) for x,h,z,r in line],5,1)
 # Short partly open placket: bare tie loops and a crossed string, with
 # the loose tails resting on the front of the gown.
 for j in [46,39,33]:
  x,h,z,_=fabric(j,center,1,5)
  x1,h1,z1,_=fabric(j-1,center,1,5)
  for n in (-1,1):
   tube('lining',[(x+n*7,h+8,z,.95),(x,h,z+3,1.34),(x1-n*7,h1,z1,1)],5,2)
   if j==39:
    tube('shroud',[(x,h,z+2,3),(x+18*n,h+14,z+5,3.1),(x+30*n,h+3,z+12,2.7),(x+12*n,h-3,z+4,3.2),(x,h,z+6,3.6)],6,2)
    tube('shroud',[fabric(j-i,center+i//3*n,r,10+sin(i*.68)*6) for i,r in enumerate([3.6,4,4,4,3.9,3.9,3.7,3.4,3.3,3.3,2.8])],5,2)
 for j in range(7):
  row=51-j*3
  x,h,z,_=fabric(row,center,1,3.5)
  if j!=4:oval('lining',x,h,z,5.8,5.8,3.3)
  for q in (-1,1):
   tube('lining',[(x+1,h,z+3.5,.6),(x+1+q*2,h+q*2,z+2,.56),
                  (x+q*rr(5,11),h-rr(3,11),z+4,.25)],5,1)
 # One ragged open pocket, stitched tightly across her sunken chest.
 def pocket():
  il=center+4;ir=center+15
  p=[]
  for a in range(7):
   row=43-a;line=[]
   for i in range(il,ir+1):
    x,h,z,r=fabric(row,i,1,3.4)
    lift=sin((i-il)/(ir-il)*pi)
    line.append((x,h-8*lift,z+(1-a/6)*17*lift))
   p.append(line)
  grid('shroud',6,ir-il,lambda u,t:p[round(t*6)][round(u*(ir-il))])
  tube('lining',[(*v,1.3) for v in p[0]],6,1)
 pocket()
 # Broken strips share the shroud material so they sway with the cloth
 # in the game, instead of fraying in a stationary rest pose.
 strips=([],[])
 for j in range(73):
  i=rng.randrange(k)
  x,h,z,r=fabric(0,i,1.4);a=rr(-22,22);length=rr(18,min(98,h-17))
  for n in range(1+(j%4==0)):
   tube('shroud',[(x,h+5,z,1.11),(x+2*n,h-11,z+1,1.49),(x+a*.5,h-length*.65,z+4*n,1.12),(x+a,h-length,z+7*n,.22)],4,1,strips)
 mesh('shroud',*strips)
 for s in (-1,1):
  x=82*s;z=s*57
  elliptical('skin',[(x,43,z,27,26),(x,128,z,24,29),(x,293,z,45,57),(x,584,z,55,48)])
  oval('skin',x,50,z+46,40,36,104)
  for i in range(5):
   a=x+s*(i-2)*14;oval('skin',a,32,z+146-6*i,9,14,30-3*i)
   oval('claws',a,42,z+165-8*i,6,4,8)
 finish('Spirit')

 # Keep pivots and limb length. Surface tendons travel continuously from
 # the elbow over four knuckles; fingers curl to different final angles.
 for s,part in [(-1,'LeftReach'),(1,'RightReach')]:
  shift=18*s
  sleeve=elliptical('shroud',[(238*s,1170+shift,105,73,85),(237*s,1230+shift,93,78,82),(226*s,1350+shift,83,68,84),(204*s,1428+shift,84,66,78),(159*s,1458+shift,81,40,51)],64,.067)
  rim=[]
  for i,vtx in enumerate(sleeve.data.vertices):
   co=vtx.co;t=atan2(co.x-s*.238,co.y+.105)
   co.z+=max(0,1.275-co.z)*(.17*sin(t*4)+.09*cos(12*t)+.065*sin(t*23))
   if i<64:rim.append((1000*co.x,1000*co.z,-1000*co.y,1.8))
  tube('shroud',rim+[rim[0]],6,1)
  for i in range(0,64,5):
   x,h,z,r=rim[i]
   tube('shroud',[(x,h,z,1.2),(x+2,h-11,z,.93),(x+rr(-9,8),h-rr(15,45),z+3,.22)],4,1)
  oval('locks',238*s,1208+shift,102,65,16,69)
  forward=118 if s<0 else 248
  wrist=812 if s<0 else 968
  x=303*s;wf=forward
  tube('skin',[(202*s,1360,68,45),(244*s,1227,79,44),(266*s,1120,42,33),(283*s,1063,82,41),(293*s,wrist+68,wf-34,29),(x,wrist,wf,22)],20,4)
  elliptical('skin',[(x,wrist-99,wf+42,29,14),(x,wrist-78,wf+29,41,23),(x,wrist-35,wf+11,34,26),(x,wrist+17,wf-5,23,21)],24)
  for i in range(4):
   xx=x+(i-1.5)*s*18;dx=(i-1.3)*s*15;h=wrist-82;z=wf+28
   length=[118,147,128,106][i]
   twitch=(1 if i in (0,2) else -1)*rr(7,18)
   tx=(i-1.5)*s
   tube('skin',[(286*s+tx*12,1062,114-abs(tx)*4,1.6),(295*s+tx*11,wrist+74,wf-12,3.9),
                (x+tx*8,wrist,wf+20,3.2),(xx,h+26,z+17-abs(tx)*4,3.9),(xx,h+5,z+18,3.2)],7,3)
   path=[(x+tx*11,wrist-23,wf+27,5),(xx,h,z+12,10),(xx+dx,h-36,z+32,8.6),
         (xx+dx*1.27+twitch*.21,h-length*.47,z+46,6.1),(xx+dx*1.51+twitch*.34,h-length*.65,z+66,8.1),
         (xx+dx*1.48+twitch*.47,h-length*.84,z+78,5.65),(xx+dx*1.22+twitch*.71,h-length,z+78,6)]
   tube('skin',path,10,3)
   # Arched keratin and nail bed. Deliberately not equal lengths.
   X,H,Z,_=path[-1]
   tube('claws',[(X+dx*.18,H+15,Z+3,4.6),(X,H+3,Z+4,5.4),
                 (X-dx*.16,H-12,Z+2,3.7),(X-dx*.43,H-rr(22,38),Z-rr(6,18),.23)],7,3)
   for j in (2,4):
    x1,h1,z1,r=path[j]
    tube('skin',[(x1-4,h1+2,z1+r*.63,.35),(x1,h1,z1+r,.93),(x1+5,h1-1,z1+r*.62,.32)],5,2)
  tube('skin',[(x-17*s,wrist-34,wf+3,18),(x-54*s,wrist-65,wf+19,12),(x-75*s,wrist-94,wf+46,8),(x-76*s,wrist-125,wf+79,6)],12)
  tube('claws',[(x-76*s,wrist-119,wf+75,6),(x-72*s,wrist-141,wf+91,4),(x-56*s,wrist-164,wf+93,.1)])
  if s<0:
   # Faded hospital identity band, twine, off-axis ceramic closure.
   for u in [2,11]:
    tube('shroud',[(x+26*cos(i*tau/26),wrist+u+5*sin(i*tau/26),wf-u*.41+27*sin(i*tau/26),5.9) for i in range(27)],6,1)
   oval('claws',x+9,wrist+11,wf+24,4.6,4.5,4)
  finish(part)

make_specter()
