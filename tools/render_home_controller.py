"""Render the spec sheet's fixed nice!nano v2 from its full CAD material layers.

blender -b --python-exit-code 1 -P tools/render_home_controller.py  (requires cwebp)
"""
# SPDX-License-Identifier: GPL-3.0-or-later
from pathlib import Path
from subprocess import run
from tempfile import TemporaryDirectory

import bpy
from mathutils import Vector

root = Path(__file__).resolve().parents[1]
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.cycles.samples = 48
scene.cycles.use_denoising = True
scene.render.film_transparent = True
scene.render.resolution_x, scene.render.resolution_y = 768, 672
scene.render.resolution_percentage = 100
scene.view_settings.view_transform = 'AgX'
scene.world = bpy.data.worlds.new('Studio')
scene.world.use_nodes = True
scene.world.node_tree.nodes['Background'].inputs['Color'].default_value = (.38, .42, .48, 1)

# Source order from nano() in tools/freecad/components.py. Colors are linear.
def finish(name, color, metal, roughness):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    shader = mat.node_tree.nodes['Principled BSDF']
    shader.inputs['Base Color'].default_value = (*color, 1)
    shader.inputs['Metallic'].default_value = metal
    shader.inputs['Roughness'].default_value = roughness
    return mat

pcb = finish('Black solder mask', (.014, .018, .021), .05, .29)
gold = finish('ENIG contacts', (.85, .52, .13), .86, .28)
steel = finish('USB shell', (.66, .69, .72), .91, .26)
black = finish('IC package', (.027, .029, .031), .01, .64)
silver = finish('Tinned metal', (.64, .67, .69), .82, .32)
ceramic = finish('Ceramic', (.45, .32, .19), .02, .52)
led = finish('Unlit LED', (.72, .76, .64), .04, .40)
layers = [pcb, gold, steel, black, black, black, black, silver, silver, ceramic, silver, led]
points = []
for i, mat in enumerate(layers):
    source = root / 'mechanical' / 'revI' / f'left-mcu-visual-{i}.stl'
    bpy.ops.wm.stl_import(filepath=str(source))
    obj = bpy.context.object
    obj.data.materials.append(mat)
    points.extend(obj.matrix_world @ Vector(corner) for corner in obj.bound_box)
    # A small edge radius catches the area lights on the otherwise square CAD packages.
    if mat not in (pcb, gold):
        bevel = obj.modifiers.new('Edge highlight', 'BEVEL')
        bevel.width, bevel.segments = .065, 3
        normals = obj.modifiers.new('Face normals', 'WEIGHTED_NORMAL')
        normals.keep_sharp = True

center = Vector([(min(p[i] for p in points) + max(p[i] for p in points)) / 2 for i in range(3)])

def aim(obj):
    obj.rotation_euler = (center - obj.location).to_track_quat('-Z', 'Y').to_euler()

for offset, power, size, height in [
    ((-18, 17, 28), 11000, 23, 32), ((21, 1, 17), 6500, 8, 32),
    ((-8, -32, 11), 9500, 30, 12),
]:
    lamp = bpy.data.lights.new('Softbox', 'AREA')
    lamp.shape, lamp.energy, lamp.size, lamp.size_y = 'RECTANGLE', power, size, height
    obj = bpy.data.objects.new('Softbox', lamp)
    scene.collection.objects.link(obj)
    obj.location = center + Vector(offset)
    aim(obj)

cam = bpy.data.cameras.new('Component detail')
obj = bpy.data.objects.new('Camera', cam)
scene.collection.objects.link(obj)
obj.location = center + Vector((27, 34, 49))
aim(obj)
cam.type = 'ORTHO'
scene.camera = obj
bpy.context.view_layer.update()
local = [obj.matrix_world.inverted() @ p for p in points]
span_x = max(p.x for p in local) - min(p.x for p in local)
span_y = max(p.y for p in local) - min(p.y for p in local)
cam.ortho_scale = 1.04 * max(span_x, span_y * scene.render.resolution_x / scene.render.resolution_y)
with TemporaryDirectory() as tmp:
    scene.render.filepath = str(Path(tmp) / 'controller.png')
    bpy.ops.render.render(write_still=True)
    run(['cwebp', '-quiet', '-q', '95', '-alpha_q', '100', scene.render.filepath,
         '-o', str(root / 'docs/assets/spec-nice-nano-v2.webp')], check=True)
