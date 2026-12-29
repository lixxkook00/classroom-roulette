import bpy, math, sys, os
from mathutils import Vector
bpy.ops.wm.open_mainfile(filepath=os.path.join(os.path.dirname(__file__), 'out', 'kit.blend'))
sc = bpy.context.scene
layout = {'burner': (-14, 0), 'lamp': (-7.5, 0), 'tube': (-2.5, 0), 'flask': (2.5, 0), 'beaker': (8, 0), 'dish': (14, 0),
          'stand': (-6, 14), 'clamp': (-6, 14), 'rack': (6, 14), 'dropper': (12, 14)}
for n, (x, y) in layout.items():
    ob = bpy.data.objects[n]; ob.location = (x, y, 0)
bpy.data.objects['clamp'].location = (-6, 14, 7)
bpy.data.objects['props'].location = (0, 6, 0)
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
bg = w.node_tree.nodes['Background']; bg.inputs[0].default_value = (0.55, 0.6, 0.65, 1); bg.inputs[1].default_value = 0.6
def light(name, loc, energy, size):
    l = bpy.data.lights.new(name, 'AREA'); l.energy = energy; l.size = size
    o = bpy.data.objects.new(name, l); sc.collection.objects.link(o); o.location = loc
    o.rotation_euler = (Vector((0, 0, 0)) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
light('key', (10, -25, 30), 30000, 15); light('rim', (-20, 30, 20), 12000, 10)
cam = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co)
co.location = (0, -48, 24); co.rotation_euler = (math.radians(66), 0, 0); cam.lens = 38
sc.camera = co
sc.render.resolution_x, sc.render.resolution_y = 1600, 900
sc.cycles.samples = int(sys.argv[-1]) if sys.argv[-1].isdigit() else 24
sc.cycles.use_denoising = True
sc.render.filepath = os.path.join(os.path.dirname(__file__), 'out', 'preview.png')
bpy.ops.render.render(write_still=True)
