import bpy, math, sys, os
from mathutils import Vector
bpy.ops.wm.open_mainfile(filepath=os.path.join(os.path.dirname(__file__), 'out', 'physics.blend'))
sc = bpy.context.scene
L = {'rail': (0, 70, 0), 'candle': (-40, 70, 0), 'lensConvex': (-5, 70, 0), 'lensConcave': (15, 70, 0), 'screen': (45, 70, 0),
     'laser': (-75, 10, 0), 'tank': (-35, 10, 0), 'prism': (5, 10, 0), 'speaker': (35, 10, 0), 'scope': (70, 10, 0),
     'board': (-30, -45, 0), 'cell': (-50, -45, 1), 'bulb': (-35, -45, 1), 'switch': (-20, -45, 1), 'resistor': (-8, -45, 1),
     'ammeter': (-45, -32, 1), 'voltmeter': (-20, -32, 1),
     'fulcrum': (45, -50, 0), 'beam': (45, -50, 24), 'weight': (75, -50, 19)}
for n, loc in L.items():
    ob = bpy.data.objects.get(n)
    if ob: ob.location = loc
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
bg = w.node_tree.nodes['Background']; bg.inputs[0].default_value = (0.55, 0.6, 0.65, 1); bg.inputs[1].default_value = 0.7
fl = bpy.data.meshes.new('fl'); import bmesh; bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=200); bm.to_mesh(fl)
fo = bpy.data.objects.new('floor', fl); sc.collection.objects.link(fo)
m = bpy.data.materials.new('fm'); m.use_nodes = True; m.node_tree.nodes['Principled BSDF'].inputs[0].default_value = (0.12, 0.13, 0.14, 1); fo.data.materials.append(m)
def light(name, loc, energy, size):
    l = bpy.data.lights.new(name, 'AREA'); l.energy = energy; l.size = size
    o = bpy.data.objects.new(name, l); sc.collection.objects.link(o); o.location = loc
    o.rotation_euler = (Vector((0, 0, 0)) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
light('key', (40, -120, 140), 900000, 60); light('rim', (-80, 120, 90), 300000, 40)
cam = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co)
co.location = (0, -230, 150); co.rotation_euler = (math.radians(58), 0, 0); cam.lens = 36
sc.camera = co
sc.render.resolution_x, sc.render.resolution_y = 1600, 1000
sc.cycles.samples = int(sys.argv[-1]) if sys.argv[-1].isdigit() else 16
sc.cycles.use_denoising = True
sc.render.filepath = os.path.join(os.path.dirname(__file__), 'out', 'preview_phys.png')
bpy.ops.render.render(write_still=True)
