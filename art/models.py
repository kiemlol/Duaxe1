import bpy as b, math, random
from math import sin,cos,pi
from mathutils import Vector
b.ops.wm.read_factory_settings(use_empty=True)
random.seed(8)
R=random.uniform
M={}
for key,c in dict(steel='ffffff',gown='ffffff',skin='ffffff',hair='141114',iron='41413c',jade='427470',black='17191a',rust='702a20',gold='ce903f',red='ae1913',eye='ffddaa',paper='e8b863',robe='2d2531',flesh='c58d6c',nail='d5aa91',wall='ffffff',roof='ffffff',floor='ffffff').items():
 m=M[key]=b.data.materials.new(key);m.use_nodes=True
 p=m.node_tree.nodes.get('Principled BSDF')
 p.inputs['Base Color'].default_value=tuple((i/255)**2.2 for i in bytes.fromhex(c))+(1,)
 if key in ('steel','gold','iron'):p.inputs['Metallic'].default_value=.48
 if key in ('steel','gown','skin','wall','roof','floor'):
  t=m.node_tree.nodes.new('ShaderNodeTexImage');t.image=b.data.images.load(b.path.abspath('//public/'+key+'.jpg') if b.data.filepath else __import__('os').path.abspath('public/'+key+'.jpg'))
  m.node_tree.links.new(t.outputs[0],p.inputs[0])
objs=[]
def add(mat):
 o=b.context.object;o.data.materials.append(M[mat]);objs.append(o);return o
def box(m,x,y,z,a,d,h,v=.0,r=0):
 b.ops.mesh.primitive_cube_add(size=1,location=(x,y,z));o=add(m);o.dimensions=a,d,h;b.ops.object.transform_apply(location=False,scale=True,rotation=False);o.rotation_euler.z=r
 if v:
  mod=o.modifiers.new('Edge','BEVEL');mod.width=v;mod.segments=3;b.ops.object.modifier_apply(modifier=mod.name)
 return o
def ball(m,x,y,z,a,d,h,r=0):
 b.ops.mesh.primitive_uv_sphere_add(segments=16,ring_count=10,location=(x,y,z));o=add(m);o.scale=a,d,h;o.rotation_euler.x=r
 for p in o.data.polygons:p.use_smooth=True
 return o
def pipe(m,a,d,r=.016,s=None,k=10):
 A,D=Vector(a),Vector(d)
 b.ops.mesh.primitive_cone_add(vertices=k,radius1=r,radius2=r if s==None else s,depth=(D-A).length,location=(A+D)/2)
 o=add(m);o.rotation_euler=(D-A).to_track_quat('Z','Y').to_euler()
 for p in o.data.polygons:p.use_smooth=len(p.vertices)==4
 return o
def mesh(m,vs,fs):
 data=b.data.meshes.new(m);data.from_pydata(vs,[],fs);data.update()
 o=b.data.objects.new(m,data);b.context.collection.objects.link(o);b.context.view_layer.objects.active=o;add(m)
 for p in data.polygons:p.use_smooth=True
 return o
def loft(m,rs,k=32,w=0,rag=0):
 vs=[];fs=[]
 for j,(x,y,z,a,d) in enumerate(rs):
  for i in range(k):
   t=2*pi*i/k;f=1+w*(sin(t*15+z)+.6*sin(t*23-z)+sin(t*8))*(1-.7*j/len(rs))
   vs.append((x+a*f*cos(t),y+d*f*sin(t),z+(R(-rag,rag) if j==0 else 0)))
   if j:
    l=j*k+i;q=j*k+(i+1)%k;fs.append((l-k,q-k,q,l))
 fs.extend([list(reversed(range(k))),list(range(len(vs)-k,len(vs)))])
 return mesh(m,vs,fs)
def end(name):
 b.ops.object.select_all(action='DESELECT')
 for o in objs:o.select_set(True)
 b.context.view_layer.objects.active=objs[0];b.ops.object.join();o=b.context.object
 b.ops.object.transform_apply(location=True,scale=True,rotation=True)
 o.name=name;d=o.data;u=d.uv_layers.active or d.uv_layers.new()
 for p in d.polygons:
  m=d.materials[p.material_index].name
  n=max(range(3),key=lambda i:abs(p.normal[i]))
  sc=dict(wall=3.4,floor=4,roof=4,gown=1.24,skin=.66).get(m,1.6)
  for l in p.loop_indices:
   v=d.vertices[d.loops[l].vertex_index].co;u.data[l].uv=(v[1 if n==0 else 0]/sc,v[1 if n==2 else 2]/sc)
 objs.clear()
# gurney
for y in (-.94,.94):
 for x in (-.39,.39):
  pipe('black',(x-.036,y,.09),(x+.036,y,.09),.09,k=20)
  pipe('steel',(x-.04,y,.09),(x+.04,y,.09),.055)
  pipe('steel',(x,y,.12),(x,y,.7),.031)
  pipe('iron',(x,y,.22),(x,y,.3),.037)
  pipe('steel',(x,y,.28),(-x,-y,.64),.018)
 pipe('steel',(-.39,y,.29),(.39,y,.29),.024)
 for i in range(-3,4):pipe('steel',(i*.117,y,.69),(i*.117,y,1.09),.014)
 pipe('steel',(-.4,y,1.09),(.4,y,1.09),.026)
box('steel',0,0,.675,.87,2,.074,.02)
box('gown',0,0,.772,.84,1.84,.155,.062)
box('gown',.02,.67,.893,.64,.39,.12,.059,-.09)
for x in [-.423,.423]:
 pipe('steel',(x,-.94,.965),(x,.94,.965),.018)
 for i in [-.85,-.51,-.17,.17,.51,.85]:pipe('steel',(x,i,.68),(x,i,.965),.011)
end('Bed')
pipe('steel',(0,0,.1),(0,0,2.05),.016)
for i in range(5):
 t=i*pi*.4;x=.29*cos(t);y=.29*sin(t)
 pipe('steel',(0,0,.15),(x,y,.07),.02);ball('black',x,y,.046,.045,.03,.045)
pipe('steel',(-.21,0,2),(.21,0,2),.011)
box('gown',.133,0,1.84,.145,.066,.27,.03)
box('rust',.133,-.004,1.77,.146,.067,.118,.02)
for i in range(24):
 def tube(a):return (.13+.2*sin(a*4),.04*sin(5*a),1.72-1.36*a)
 pipe('iron',tube(i/24),tube((i+1)/24),.005)
end('Stand')
for x in [-.38,.38]:
 for y in [-.225,.225]:
  pipe('steel',(x,y,.08),(x,y,1.02),.021);ball('black',x,y,.062,.053,.04,.06)
for z in [.18,.53,.88]:
 box('steel',0,0,z,.82,.51,.04,.01)
 for y in (-.24,.24):pipe('iron',(-.38,y,z+.08),(.38,y,z+.08),.011)
for i in range(10):
 x=R(-.33,.32);y=R(-.16,.16);z=random.choice([.55,.9]);r=R(.022,.055)
 pipe('jade' if i%2 else 'rust',(x,y,z),(x,y,z+r*2.9),r);pipe('gown',(x,y,z+r*.6),(x,y,z+r*2),r+.001);pipe('iron',(x,y,z+r*2.9),(x,y,z+r*3.4),r*.65)
end('Cart')
box('steel',0,0,1,.95,.48,2,.022)
for i in [-1,1]:
 x=i*.225
 box('jade',x,-.25,1,.438,.052,1.91,.018)
 for z in [.24,1.7]:
  for j in range(5):box('black',x,-.28,z+j*.038,.26,.013,.016)
 box('steel',i*.07,-.3,1.1,.04,.07,.19,.012)
end('Cabinet')
for i in [-1,1]:
 box('steel',.96*i,0,1.23,.12,.32,2.46,.012)
 box('iron',.89*i,0,1.22,.035,.22,2.44)
box('steel',0,0,2.47,2.04,.32,.14,.008)
end('Frame')
box('jade',0,0,1.2,.86,.086,2.4,.014)
for i in [-1,1]:
 box('steel',0,i*.048,1.72,.6,.026,.69,.012)
 box('black',0,i*.064,1.72,.53,.012,.62)
 box('steel',0,i*.046,.22,.82,.01,.37)
 pipe('steel',(.34,0,1.05),(.34,i*.125,1.05),.024)
 pipe('steel',(.34,i*.125,1.05),(.17,i*.125,1.05),.019)
end('Door')
# architecture
box('roof',0,12,3.46,14.2,24,.12)
box('floor',0,12,-.06,14.2,24,.12)
for y in [0,24]:box('wall',0,y,1.7,14,.16,3.4)
for s in [-1,1]:
 box('wall',s*7,12,1.7,.18,24,3.4)
 for y in [8,16]:box('wall',s*4.5,y,1.7,5,.18,3.4)
 for y in [4,12,20]:
  for j in [-1,1]:
   box('wall',s*2,y+2.46*j,1.7,.18,3.08,3.4)
   box('steel',s*1.89,y+2.5*j,.87,.09,2.92,.083)
   box('iron',s*1.89,y+2.5*j,.066,.06,2.98,.132)
  box('wall',s*2,y,2.94,.18,2,.92)
  box('iron',s*6.89,y,1.92,.09,3.4,1.94)
  for j in range(-3,4):box('steel',s*6.81,y+j*.51,1.92,.09,.05,1.87)
  for j in [-1,0,1]:box('steel',s*6.8,y,1.92+j*.9,.11,3.42,.055)
  box('steel',s*6.77,y,.957,.42,3.47,.07)
 for x in [1.48,1.74]:
  pipe('steel',(x*s,0,3.16),(x*s,24,3.16),.07)
  for i in range(1,24,2):pipe('iron',(x*s,i,3.16),(x*s,i+.075,3.16),.088)
 for y in [2,6,10,14,18,22]:
  box('steel',0,y,3.305,1.48,.38,.136,.016)
  pipe('iron',(s*.59,y,3.33),(s*.59,y,3.4),.035)
end('Ward')
# Preserve the random sequence of the original pharmacy props.
for _ in range(1228):random.random()
# surgical lamp
pipe('steel',(0,0,3.36),(0,0,2.82),.065)
pipe('steel',(0,0,2.86),(.55,0,2.63),.048)
for x,z in [(0,2.86),(.55,2.63)]:ball('iron',x,0,z,.082,.082,.082)
pipe('steel',(.55,0,2.58),(.55,0,2.32),.093)
pipe('steel',(.55,0,2.29),(.55,0,2.5),.48,.19,48)
pipe('iron',(.55,0,2.245),(.55,0,2.29),.492,k=48)
for i in range(8):
 x=.55+.314*sin(i*pi/4);y=.314*cos(i*pi/4)
 ball('steel',x,y,2.24,.113,.113,.046)
 ball('eye',x,y,2.224,.092,.092,.043)
pipe('jade',(.55,0,2.24),(.55,0,2.07),.051)
end('Lamp')
# privacy screen
for s in [-1,1]:
 pipe('steel',(.95*s,0,.1),(.95*s,0,2.13),.023)
 pipe('steel',(.95*s,-.29,.09),(.95*s,.29,.09),.021)
 for j in [-.24,.24]:ball('black',.95*s,j,.06,.054,.03,.052)
pipe('steel',(-.97,0,2.11),(.97,0,2.11),.022)
vs=[];fs=[]
for j in range(13):
 for i in range(97):
  vs.append((-.92+i*.019,.045*sin(i*.8+j*.05)+.019*cos(i*.24-j*.4),.26+.149*j+.019*cos(i*.8)))
  l=len(vs)-1
  if i and j:fs.append((l-98,l-97,l,l-1))
screen=mesh('gown',vs,fs)
for i in range(13):pipe('iron',(-.92+i*.152,0,2.02),(-.92+i*.152,0,2.13),.01)
end('Screen')
# mortuary
box('iron',0,0,1.24,3.36,.48,2.48,.036)
for j in range(4):
 for x in [-1.08,0,1.08]:
  z=.357+j*.588
  box('steel',x,-.256,z,1.055,.061,.562,.021)
  box('gown',x-.29,-.293,z+.13,.224,.012,.109)
  for k in [-1,1]:
   box('iron',x+k*.14,-.339,z,.046,.116,.08,.016)
   box('iron',x+.482,-.302,z+k*.149,.081,.046,.127,.01)
  pipe('iron',(x-.15,-.397,z),(x+.15,-.397,z),.022)
end('Morgue')
# medical shelving
for x in [-.88,.88]:box('steel',x,0,1,.038,.4,2)
for j in range(5):
 z=.21+j*.43;box('steel',0,0,z,1.78,.4,.033)
 for i in range(10):
  if R(0,1)<.33:continue
  x=-.778+i*.17;y=R(-.08,.075);a=R(.04,.07)
  pipe(random.choice(['rust','jade','iron']),(x,y,z),(x,y,z+a*3.4),a)
  pipe('gown',(x,y,z+.04),(x,y,z+a*2.7),a+.002)
  pipe('red',(x,y,z+a*3.4),(x,y,z+a*4),a*.76)
end('Shelves')

exec(open('art/characters.py').read())
# arrange reusable components in source file
for i,o in enumerate(b.context.scene.objects):
 if o.name in ['Spirit','SpecterHead','LeftReach','RightReach']:o.location=(10,21,0)
 elif o.name=='Hand':o.location=(10,24,0)
 elif o.name!='Ward':o.location=(10,(i if i<7 else i+2)*3,0)
exec(open('art/crawler.py').read())
if '--spirits' in __import__('sys').argv:
 exec(open('art/export_spirits.py').read())
else:
 b.ops.file.pack_all()
 b.ops.wm.save_as_mainfile(filepath=__import__('os').path.abspath('art/Hospital.blend'))
 b.ops.export_scene.gltf(filepath=__import__('os').path.abspath('public/hospital.glb'),export_format='GLB')
