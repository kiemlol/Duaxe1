# Invoked by: blender -b --python-exit-code 1 -P art/models.py -- --spirits
# Two editable character collections, cut from the very same scene as the
# game meshes. Parent pivots, joint rotations and IK live in Three.js.
import os
from mathutils import Quaternion
os.makedirs('exports', exist_ok=True)
white = {'Spirit', 'SpecterHead', 'LeftReach', 'RightReach'}
ceiling = {'Husk', 'Blindfold'} | {
    f'{part}{side}{i}' for part in ('Upper', 'Lower', 'Digits')
    for side in 'LR' for i in range(3)
}
for obj in list(b.data.objects):
    if obj.name not in white | ceiling:
        b.data.objects.remove(obj, do_unlink=True)
for label, group, x in [('Vong áo trắng', white, -1.17), ('Kẻ Bám Trần', ceiling, .56)]:
    collection = b.data.collections.new(label)
    b.context.scene.collection.children.link(collection)
    for name in sorted(group):
        obj = b.data.objects[name]
        for parent in list(obj.users_collection):
            parent.objects.unlink(obj)
        collection.objects.link(obj)
        obj.location = (x, 0, 0)
b.context.view_layer.objects.active = b.data.objects['SpecterHead']
b.ops.object.select_all(action='DESELECT')
b.ops.outliner.orphans_purge(do_recursive=True)
for mat in b.data.materials:
    if mat.use_nodes:
        for node in mat.node_tree.nodes:
            if node.type == 'TEX_IMAGE':
                mat.node_tree.nodes.active = node
for screen in b.data.screens:
    for area in screen.areas:
        if area.type != 'VIEW_3D':
            continue
        view = area.spaces.active
        view.region_3d.view_location = (0, 0, .9)
        view.region_3d.view_distance = 3.7
        view.region_3d.view_rotation = Quaternion((1, 0, 0), math.pi / 2)
        view.region_3d.view_perspective = 'ORTHO'
        view.shading.type = 'SOLID'
        view.shading.color_type = 'TEXTURE'
        view.shading.background_type = 'VIEWPORT'
        view.shading.background_color = (.023, .032, .037)
        view.overlay.show_overlays = False
b.ops.file.pack_all()
b.ops.wm.save_as_mainfile(filepath=os.path.abspath('exports/Am-Vien-Hai-Vong-Linh.blend'), compress=True)
b.ops.export_scene.gltf(filepath=os.path.abspath('exports/spirits.glb'), export_format='GLB')
