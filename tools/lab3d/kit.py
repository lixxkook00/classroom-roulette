"""Chemistry lab kit for the app's 3-D experiments → kit.glb.

Every top-level node is one piece of equipment, built at the size and position the scene code expects
(units as in three.js; Blender Z up becomes three.js Y up on export). Materials named 'glass', 'amber',
'print' and 'liquid' are swapped for live materials in the app; the rest export as they are, with baked
ambient occlusion in COLOR_0.
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
import bpy
from mathutils import Matrix, Vector

import lib
from lib import box, cylinder, empty, mat, revolve, tube_along
import textures

HERE = os.path.dirname(__file__)
OUT = os.path.join(HERE, 'out')
os.makedirs(OUT, exist_ok=True)

lib.reset()
T = textures.all_textures()

# ------------------------------------------------------------------ materials
GLASS = mat('glass', (0.95, 0.98, 0.97), rough=0.02, transmission=1.0, ior=1.5)
AMBER = mat('amber', (0.55, 0.25, 0.05), rough=0.05, transmission=1.0, ior=1.5)
CHROME = mat('chrome', (0.86, 0.87, 0.88), metal=1.0, rough=0.16)
STEEL = mat('steel', (0.62, 0.64, 0.66), metal=1.0, rough=0.32)
BRASS = mat('brass', (0.83, 0.66, 0.36), metal=1.0, rough=0.28)
ENAMEL = mat('enamel', (0.21, 0.30, 0.35), rough=0.42, coat=0.5, coat_rough=0.25, image=T['enamel'])
RUBBER = mat('rubber', (0.86, 0.36, 0.20), rough=0.62)
RED_RUBBER = mat('redRubber', (0.72, 0.13, 0.10), rough=0.5, coat=0.3)
BLACK = mat('blackPlastic', (0.04, 0.04, 0.045), rough=0.38)
WOOD = mat('wood', (0.8, 0.65, 0.45), rough=0.55, coat=0.3, coat_rough=0.3, image=T['wood'])
CORK = mat('cork', (0.62, 0.45, 0.28), rough=0.85)
COTTON = mat('cotton', (0.93, 0.89, 0.80), rough=0.95)
PORCELAIN = mat('porcelain', (0.95, 0.94, 0.91), rough=0.2, coat=1.0, coat_rough=0.06)
PORCELAIN_RAW = mat('porcelainRaw', (0.86, 0.84, 0.80), rough=0.7)
BENCH = mat('bench', (0.16, 0.17, 0.18), rough=0.5, image=T['bench'], rough_image=T['bench_rough'])
PE = mat('pe', (0.93, 0.93, 0.9), rough=0.35, transmission=0.35)
RED_CAP = mat('redCap', (0.78, 0.12, 0.1), rough=0.4)
PRINT_FLASK = mat('print', (1, 1, 1), rough=0.5, image=T['flask_scale'])
PRINT_BEAKER = mat('printBeaker', (1, 1, 1), rough=0.5, image=T['beaker_scale'])
LBL_HCL = mat('labelHCl', (1, 1, 1), rough=0.8, image=T['label_hcl'])
LBL_NAOH = mat('labelNaOH', (1, 1, 1), rough=0.8, image=T['label_naoh'])
LBL_ETH = mat('labelEthanol', (1, 1, 1), rough=0.8, image=T['label_c2h5oh'])

roots = []
glassy = set()


def root(name):
    e = empty(name)
    roots.append(e)
    return e


def arc_quad(name, r_of_z, z0, z1, a_center, a_span, material, parent, segs=24, rings=12, out=0.012):
    """A curved strip on a surface of revolution (a printed scale or a label), u across, v up."""
    verts, faces, uvs = [], [], []
    for j in range(rings + 1):
        z = z0 + (z1 - z0) * j / rings
        r = r_of_z(z) + out
        for i in range(segs + 1):
            a = a_center - a_span / 2 + a_span * i / segs
            verts.append((r * math.cos(a), r * math.sin(a), z))
            uvs.append((i / segs, j / rings))
    for j in range(rings):
        for i in range(segs):
            k = j * (segs + 1) + i
            faces.append((k, k + 1, k + segs + 2, k + segs + 1))
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    uvl = me.uv_layers.new(name='UVMap')
    for poly in me.polygons:
        for li in poly.loop_indices:
            uvl.data[li].uv = uvs[me.loops[li].vertex_index]
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    me.materials.append(material)
    ob.parent = parent
    for p in me.polygons:
        p.use_smooth = True
    return ob


FRONT = -math.pi / 2  # Blender −Y = towards the three.js camera (+Z)

# ------------------------------------------------------------------ test tube (outer r 1.0, height 7.6)
def tube_profile():
    pts = [(0, 0)]
    for i in range(1, 13):
        a = -math.pi / 2 + (i / 12) * (math.pi / 2)
        pts.append((math.cos(a), 1 + math.sin(a)))
    pts += [(1.0, 7.40), (1.045, 7.49), (1.07, 7.56), (1.05, 7.62), (0.97, 7.63), (0.9, 7.55)]
    for i in range(12, -1, -1):
        a = -math.pi / 2 + (i / 12) * (math.pi / 2)
        pts.append((0.9 * math.cos(a), 1.0 + 0.9 * math.sin(a)))
    pts[-1] = (0, 0.1)
    return pts


tube = root('tube')
revolve('tubeGlass', tube_profile(), 56, GLASS, tube)

# ------------------------------------------------------------------ test-tube rack (tube hole at x = 0)
rack = root('rack')
HOLES = [0.0, -2.8, -5.6]
x0, x1 = -7.3, 1.7
cx, w = (x0 + x1) / 2, x1 - x0
parts = [
    box('rackBase', (w, 3.4, 0.35), (cx, 0, 0.175), WOOD, None, 0.06),
    box('rackTop', (w, 3.0, 0.42), (cx, 0, 4.42), WOOD, None, 0.06),
    box('rackPostL', (0.45, 3.0, 4.3), (x0 + 0.25, 0, 2.35), WOOD, None, 0.05),
    box('rackPostR', (0.45, 3.0, 4.3), (x1 - 0.25, 0, 2.35), WOOD, None, 0.05),
]
top = parts[1]
for hx in HOLES:
    lib.boolean(top, cylinder('cut', 1.14, 2, (hx, 0, 3.4), segs=48))
for p in parts:
    lib.box_uv(p, 0.12)
rackMesh = lib.join(parts, 'rackWood')
rackMesh.parent = rack
# little rubber seats on the base under each hole
for i, hx in enumerate(HOLES):
    s = cylinder(f'rackSeat{i}', 0.7, 0.06, (hx, 0, 0.35), BLACK, rack, 32)
# two spare tubes in the other holes
for i, hx in enumerate(HOLES[1:]):
    t = revolve(f'spareTube{i}', tube_profile(), 40, GLASS, rack)
    t.location = (hx, 0, 0.41)

# ------------------------------------------------------------------ retort stand (rod at x = 0) + clamp
stand = root('stand')
base = box('standBase', (6.0, 4.0, 0.4), (-2.4, 0, 0.2), ENAMEL, stand, 0.12)
lib.box_uv(base, 0.25)
cylinder('standFoot', 0.42, 0.18, (0, 0, 0.4), STEEL, stand, 32)
cylinder('standRod', 0.13, 12.6, (0, 0, 0.4), CHROME, stand, 32)
revolve('standCap', [(0, 13.0), (0.15, 13.0), (0.17, 13.08), (0.15, 13.2), (0, 13.22)], 24, CHROME, stand)

clamp = root('clamp')
# boss head round the rod
boss = box('clampBoss', (0.7, 0.7, 0.9), (0, 0, 0), STEEL, clamp, 0.08)
cylinder('clampScrew1', 0.07, 0.55, (0, -0.35, 0.2), STEEL, clamp, 16, axis='Y')
lib.boolean(boss, cylinder('cut', 0.15, 2, (0, 0, -1), segs=24))
revolve('clampKnob1', [(0, 0), (0.18, 0), (0.22, 0.06), (0.22, 0.16), (0.18, 0.22), (0, 0.22)], 24, BLACK, clamp).matrix_world = Matrix.Translation((0, -0.9, 0.2)) @ Matrix.Rotation(math.radians(90), 4, 'X')
cylinder('clampArm', 0.085, 1.6, (0.35, 0, 0), STEEL, clamp, 20, axis='X')
# C-shaped jaw around the tube at x = 3.2
jaw = revolve('clampJaw', [(1.12, -0.18), (1.32, -0.18), (1.34, 0.18), (1.12, 0.18)], 56, STEEL, clamp, sharp=30)
lib.boolean(jaw, box('cut', (1.4, 1.2, 1.0), (1.2, 0, 0)))
jaw.location = (3.2, 0, 0)
lining = revolve('clampCork', [(1.06, -0.15), (1.12, -0.15), (1.12, 0.15), (1.06, 0.15)], 56, CORK, clamp)
lib.boolean(lining, box('cut', (1.4, 1.2, 1.0), (1.2, 0, 0)))
lining.location = (3.2, 0, 0)
cylinder('clampScrew2', 0.06, 0.9, (3.2 + 1.2, 0, 0), STEEL, clamp, 16, axis='X')
revolve('clampKnob2', [(0, 0), (0.16, 0), (0.2, 0.05), (0.2, 0.14), (0.16, 0.2), (0, 0.2)], 24, BLACK, clamp).matrix_world = Matrix.Translation((3.2 + 2.05, 0, 0)) @ Matrix.Rotation(math.radians(90), 4, 'Y')

# ------------------------------------------------------------------ spirit lamp (wick top at 3.95)
lamp = root('lamp')
revolve('lampGlass', [(0, 0), (2.25, 0), (2.38, 0.12), (2.4, 0.45), (2.32, 1.2), (1.55, 2.0), (0.62, 2.48), (0.56, 2.9),
                      (0.46, 2.9), (0.46, 2.52), (1.42, 1.96), (2.18, 1.18), (2.24, 0.42), (2.14, 0.18), (0, 0.16)], 64, GLASS, lamp)
revolve('lampCollar', [(0, 2.82), (0.62, 2.82), (0.66, 2.9), (0.66, 3.05), (0.52, 3.12), (0.5, 3.42), (0.42, 3.46), (0.2, 3.46), (0, 3.46)], 48, BRASS, lamp)
cylinder('lampWick', 0.13, 0.55, (0, 0, 3.4), COTTON, lamp, 20, bevel=0.04)


# ------------------------------------------------------------------ Bunsen burner (flame starts at 4.1)
burner = root('burner')
revolve('burnerBase', [(0, 0), (1.95, 0), (2.02, 0.08), (1.95, 0.3), (1.3, 0.56), (0.66, 0.72), (0.52, 0.86), (0, 0.86)], 64, ENAMEL, burner, sharp=35)
barrel = revolve('burnerBarrel', [(0.3, 0.8), (0.36, 0.8), (0.36, 3.96), (0.39, 4.02), (0.38, 4.08), (0.33, 4.1), (0.28, 4.05), (0.28, 0.9)], 48, CHROME, burner, sharp=35)
collar = revolve('burnerCollar', [(0.37, 0.95), (0.46, 0.95), (0.48, 1.0), (0.48, 1.45), (0.46, 1.5), (0.37, 1.5)], 48, CHROME, burner, sharp=35)
# air holes, front and back
lib.boolean(collar, cylinder('cut', 0.15, 1.4, (0, -0.7, 1.22), segs=20, axis='Y'))
# gas inlet with barb rings
cylinder('burnerInlet', 0.13, 1.5, (-1.95, 0, 0.6), CHROME, burner, 24, axis='X')
for i in range(3):
    revolve(f'burnerBarb{i}', [(0.13, 0), (0.18, 0.05), (0.13, 0.16)], 24, CHROME, burner).matrix_world = Matrix.Translation((-1.9 + i * 0.2, 0, 0.6)) @ Matrix.Rotation(math.radians(-90), 4, 'Y')
# needle-valve knob at the front of the base
revolve('burnerKnob', [(0, 0), (0.26, 0), (0.3, 0.06), (0.3, 0.26), (0.26, 0.32), (0, 0.32)], 32, BLACK, burner).matrix_world = Matrix.Translation((0, -1.55, 0.42)) @ Matrix.Rotation(math.radians(90), 4, 'X')
# orange rubber hose running off along the bench
tube_along('burnerHose', [(-1.6, 0, 0.6), (-2.8, 0.2, 0.42), (-4.2, 1.2, 0.2), (-6.0, 2.8, 0.19), (-9.0, 4.2, 0.19)], 0.2, RUBBER, burner, segs=16)

# ------------------------------------------------------------------ conical flask (as in the fermentation scene)
flask = root('flask')
revolve('flaskGlass', [(0, 0), (2.42, 0), (2.5, 0.08), (2.5, 0.25), (0.62, 4.1), (0.62, 6.25), (0.7, 6.32), (0.78, 6.4), (0.76, 6.5), (0.6, 6.5), (0.52, 6.42),
                       (0.52, 4.05), (2.35, 0.3), (2.35, 0.14), (0, 0.12)], 64, GLASS, flask)
cone = lambda z: 2.5 + (0.62 - 2.5) * (z - 0.25) / (4.1 - 0.25)
arc_quad('flaskPrint', cone, 0.55, 3.4, FRONT + 0.55, 1.1, PRINT_FLASK, flask)

# ------------------------------------------------------------------ beaker 250 mL (r 2.2, h 4.8)
beaker = root('beaker')
prof = [(0, 0), (2.1, 0), (2.2, 0.1), (2.2, 4.62), (2.28, 4.72), (2.25, 4.8), (2.15, 4.8), (2.1, 4.7), (2.1, 0.18), (0, 0.16)]
bk = revolve('beakerGlass', prof, 64, GLASS, beaker)
# pull a pouring spout out of the rim
for v in bk.data.vertices:
    a = math.atan2(v.co.y, v.co.x)
    d = abs((a - math.pi / 2 + math.pi) % (2 * math.pi) - math.pi)
    if v.co.z > 4.35 and d < 0.35:
        k = (1 - d / 0.35) ** 2 * (v.co.z - 4.35) / 0.45
        v.co.y += 0.35 * k
bk.data.update()
arc_quad('beakerPrint', lambda z: 2.2, 0.5, 4.3, FRONT + 0.6, 1.0, PRINT_BEAKER, beaker)

# ------------------------------------------------------------------ porcelain evaporating dish
dish = root('dish')
revolve('dishBowl', [(0, 0.6), (1.3, 0.6), (2.9, 1.7), (3.1, 1.95), (3.22, 2.06), (3.12, 2.12), (2.98, 2.06), (2.75, 1.8), (1.2, 0.84), (0, 0.84)], 64, PORCELAIN, dish)
revolve('dishFoot', [(0, 0), (1.22, 0), (1.3, 0.05), (1.26, 0.6), (0, 0.6)], 48, PORCELAIN_RAW, dish)

# ------------------------------------------------------------------ dropper (tip at z = 0)
dropper = root('dropper')
revolve('dropperGlass', [(0, 0), (0.06, 0), (0.07, 0.05), (0.16, 0.8), (0.16, 2.45), (0.12, 2.45), (0.12, 0.8), (0.04, 0.08), (0, 0.08)], 32, GLASS, dropper)
revolve('dropperBulb', [(0, 2.25), (0.19, 2.25), (0.22, 2.4), (0.27, 2.55), (0.43, 2.85), (0.46, 3.2), (0.4, 3.5), (0.24, 3.7), (0, 3.76)], 40, RED_RUBBER, dropper)

# ------------------------------------------------------------------ burette (tip at z = 0, 0 mL mark at the top)
PRINT_BURETTE = mat('printBurette', (1, 1, 1), rough=0.5, image=textures.graduations('burette_scale.png', [(1 - k / 5, str(k * 10)) for k in range(6)], '', w=256, h=1024))
PTFE = mat('ptfe', (0.16, 0.36, 0.78), rough=0.35)
burette = root('burette')
revolve('buretteGlass', [(0, 0), (0.07, 0), (0.08, 0.05), (0.2, 1.2), (0.24, 1.9), (0.42, 2.4), (0.42, 3.3), (0.36, 3.6), (0.5, 4.0), (0.5, 26.0), (0.56, 26.15), (0.53, 26.3),
                         (0.44, 26.3), (0.42, 26.1), (0.42, 4.05), (0.28, 3.6), (0.33, 3.3), (0.33, 2.4), (0.15, 1.9), (0.11, 1.2), (0.04, 0.08), (0, 0.08)], 40, GLASS, burette)
arc_quad('buretteScale', lambda z: 0.5, 5.0, 25.0, FRONT, 1.0, PRINT_BURETTE, burette, segs=12, rings=40, out=0.01)
key = empty('buretteKey', burette, (0, 0, 2.85))
cylinder('buretteKeyBarrel', 0.18, 1.6, (-0.8, 0, 0), PTFE, key, 20, axis='X')
box('buretteKeyHandle', (0.16, 1.3, 0.5), (0.95, -0.0, 0), PTFE, key, 0.06)

# ------------------------------------------------------------------ white tile (under a titration flask)
tile = root('tile')
box('tileTop', (8, 8, 0.3), (0, 0, 0.15), PORCELAIN, tile, 0.08)

# ------------------------------------------------------------------ bench top (surface at z = 0)
bench = root('bench')
slab = box('benchTop', (64, 20, 1.6), (0, 2.0, -0.8), BENCH, bench, 0.25, 4)
# a low upstand along the back edge, like real lab benches
up = box('benchUpstand', (64, 0.6, 1.4), (0, 11.7, 0.7), BENCH, bench, 0.12)
lib.box_uv(up, 0.045)
lib.box_uv(slab, 0.045)

# ------------------------------------------------------------------ decoration at the back of the bench
props = root('props')
# wash bottle
wb = empty('washBottle', props, (-15.5, 9.2, 0))
revolve('wbBody', [(0, 0), (1.25, 0), (1.32, 0.1), (1.32, 3.4), (1.1, 3.9), (0.55, 4.1), (0.55, 4.35), (0, 4.35)], 40, PE, wb)
cylinder('wbCap', 0.62, 0.5, (0, 0, 4.3), RED_CAP, wb, 28, bevel=0.05)
tube_along('wbNozzle', [(0, 0, 4.75), (0, 0, 5.6), (0.4, -0.2, 6.1), (1.4, -0.6, 6.2)], 0.07, PE, wb, segs=8)
# reagent bottles
for name, lbl, loc, amber in (('bottleHCl', LBL_HCL, (13.8, 8.8, 0), False), ('bottleNaOH', LBL_NAOH, (16.6, 10.0, 0), False), ('bottleEthanol', LBL_ETH, (-12.4, 10.2, 0), True)):
    b = empty(name, props, loc)
    body = [(0, 0), (1.15, 0), (1.22, 0.1), (1.22, 2.9), (1.0, 3.5), (0.5, 3.75), (0.5, 4.2), (0.42, 4.2), (0.42, 3.8), (0.9, 3.5), (1.12, 2.9), (1.12, 0.18), (0, 0.16)]
    revolve(name + 'Glass', body, 48, AMBER if amber else GLASS, b)
    cylinder(name + 'Cap', 0.55, 0.62, (0, 0, 4.05), BLACK, b, 28, bevel=0.05)
    arc_quad(name + 'Label', lambda z: 1.22, 0.7, 2.4, FRONT, 2.0, lbl, b, out=0.015)
    if not amber:
        # some liquid inside (clear)
        revolve(name + 'Liquid', [(0, 0.17), (1.1, 0.17), (1.1, 2.3), (0, 2.3)], 40, mat('liquid', (0.85, 0.92, 0.95), rough=0.05, transmission=1.0, ior=1.33), b)
# ------------------------------------------------------------------ bake AO and export
opaque_roots = [burner, stand, clamp, rack, dish, dropper, props, lamp, burette, tile]
# space the pieces out while baking so they don't shadow each other
offsets = {}
for i, r in enumerate(opaque_roots):
    offsets[r] = Vector((i * 40.0, 200.0, 0))
    r.location += offsets[r]
bpy.context.view_layer.update()
lib.bake_ao(opaque_roots, distance=0.8, samples=32, skip=('glass', 'amber', 'print', 'printBeaker', 'printBurette', 'liquid', 'bench', 'labelHCl', 'labelNaOH', 'labelEthanol'))
for r, off in offsets.items():
    r.location -= off
bpy.context.view_layer.update()

path = os.path.join(OUT, 'kit.glb')
bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', export_apply=True, export_yup=True, export_vertex_color='ACTIVE',
                          export_image_format='JPEG', export_jpeg_quality=85, export_cameras=False, export_lights=False)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 'kit.blend'))
print('EXPORTED', path, os.path.getsize(path))
