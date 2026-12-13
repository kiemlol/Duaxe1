# Isolated model study. Run after opening Hospital.blend.
import bpy as b,math,os
from mathutils import Quaternion,Vector
for o in list(b.data.objects):
 if o.name.startswith(('Husk','Blindfold','Upper','Lower','Digits')):
  o.location=(.09,0,0)
 elif o.name not in ('Spirit','SpecterHead','LeftReach','RightReach','Hand'):
  b.data.objects.remove(o,do_unlink=True)
 else:o.location=(-1.34,0,0)
hand=b.data.objects['Hand']
hand.location=(1.44,0,1.04);hand.scale=(3,3,3)
b.ops.mesh.primitive_plane_add(size=1)
o=b.context.object;o.name='Talisman';o.parent=hand;o.location=(-.016,-.011,.121)
o.rotation_euler=(math.pi/2,-.052,0);o.scale=(.084,.202,1)
m=b.data.materials.new('Paper');m.use_nodes=True
nodes=m.node_tree.nodes
t=nodes.new('ShaderNodeTexImage');t.image=b.data.images.load(os.path.abspath('art/talisman.png'))
m.node_tree.links.new(t.outputs[0],nodes.get('Principled BSDF').inputs['Base Color'])
o.data.materials.append(m)
b.ops.object.select_all(action='DESELECT')
b.context.view_layer.objects.active=b.data.objects['SpecterHead']
for obj in b.data.objects:obj.select_set(False)
for m in b.data.materials:
 if m.use_nodes:
  for n in m.node_tree.nodes:
   if n.type=='TEX_IMAGE':m.node_tree.nodes.active=n
for scr in b.data.screens:
 for a in scr.areas:
  if a.type=='VIEW_3D':
   v=a.spaces.active
   v.region_3d.view_location=(0,0,.91)
   v.region_3d.view_distance=3.92
   v.region_3d.view_rotation=Quaternion((1,0,0),math.pi/2)
   v.region_3d.view_perspective='ORTHO'
   v.shading.type='SOLID';v.shading.color_type='TEXTURE'
   v.shading.show_cavity=True;v.shading.cavity_type='BOTH'
   v.shading.background_type='VIEWPORT';v.shading.background_color=(.027,.036,.042)
   v.overlay.show_overlays=False
b.ops.outliner.orphans_purge(do_recursive=True)
b.ops.file.pack_all()
b.ops.wm.save_as_mainfile(filepath=os.path.abspath('../shared/Am-Vien-Nhan-Vat.blend'),compress=True)
