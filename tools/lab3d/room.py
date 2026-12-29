"""School chemistry lab, rendered as a 360° panorama (Cycles) → room.jpg (background) + room.hdr (reflections).

The camera sits at seated eye height in the middle of the room, looking at the chalkboard wall (+Y).
Windows on the left let in sunlight; shelves of reagent bottles on the right; benches in rows.
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
import bpy
import numpy as np
from mathutils import Vector

import lib
from lib import box, cylinder, mat, revolve
import textures

HERE = os.path.dirname(__file__)
OUT = os.path.join(HERE, 'out')
DRAFT = '--draft' in sys.argv
sc = lib.reset()
rng = np.random.default_rng(5)

CB = textures.chalkboard()
POSTER = textures.periodic_poster()

# room box: x −6.5..6.5, y −5..9, z 0..3.3; camera at (0, 0, 1.25)
W, BACK, FRONT, H = 6.5, -5.0, 6.6, 3.3


def node_mat(name, build):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    build(m.node_tree, m.node_tree.nodes['Principled BSDF'])
    return m


def tiles_mat(name, c1, c2, scale, mortar=0.02, rough=0.25):
    def b(nt, p):
        bt = nt.nodes.new('ShaderNodeTexBrick')
        bt.inputs['Color1'].default_value = (*c1, 1)
        bt.inputs['Color2'].default_value = (*c2, 1)
        bt.inputs['Mortar'].default_value = (0.75, 0.76, 0.74, 1)
        bt.inputs['Scale'].default_value = scale
        bt.inputs['Mortar Size'].default_value = mortar
        bt.offset = 0.0
        bt.inputs['Brick Width'].default_value = 0.5
        bt.inputs['Row Height'].default_value = 0.5
        coord = nt.nodes.new('ShaderNodeTexCoord')
        nt.links.new(coord.outputs['Object'], bt.inputs['Vector'])
        nt.links.new(bt.outputs['Color'], p.inputs['Base Color'])
        p.inputs['Roughness'].default_value = rough
        p.inputs['Coat Weight'].default_value = 0.3
    return node_mat(name, b)


def img_mat(name, path, rough=0.6, emit=0.0):
    def b(nt, p):
        t = nt.nodes.new('ShaderNodeTexImage')
        t.image = bpy.data.images.load(path)
        nt.links.new(t.outputs['Color'], p.inputs['Base Color'])
        p.inputs['Roughness'].default_value = rough
        if emit:
            nt.links.new(t.outputs['Color'], p.inputs['Emission Color'])
            p.inputs['Emission Strength'].default_value = emit
    return node_mat(name, b)


def plane_uv(ob):
    """Planar 0..1 UVs across the object's two largest extents."""
    me = ob.data
    if not me.uv_layers:
        me.uv_layers.new(name='UVMap')
    xs = [v.co for v in me.vertices]
    mn = Vector((min(c.x for c in xs), min(c.y for c in xs), min(c.z for c in xs)))
    mx = Vector((max(c.x for c in xs), max(c.y for c in xs), max(c.z for c in xs)))
    ext = mx - mn
    axes = sorted(range(3), key=lambda i: -ext[i])[:2]
    a, b = sorted(axes)
    uvl = me.uv_layers.active.data
    for poly in me.polygons:
        for li in poly.loop_indices:
            co = me.vertices[me.loops[li].vertex_index].co
            u = (co[a] - mn[a]) / max(1e-6, ext[a])
            v = (co[b] - mn[b]) / max(1e-6, ext[b])
            if a == 0 and b == 2 and ob.get('flip'):
                u = 1 - u
            uvl[li].uv = (u, v)


# ---------------------------------------------------------------- materials
FLOOR = tiles_mat('floor', (0.36, 0.34, 0.31), (0.33, 0.315, 0.29), 1.5, 0.004, 0.55)
WALL_TILE = tiles_mat('wallTile', (0.84, 0.88, 0.84), (0.80, 0.86, 0.82), 4.0, 0.012, 0.15)
PAINT = mat('paint', (0.88, 0.80, 0.60), rough=0.85)
CEIL = mat('ceiling', (0.9, 0.9, 0.88), rough=0.9)
FRAME = mat('frame', (0.42, 0.28, 0.16), rough=0.5)
ALU = mat('alu', (0.8, 0.82, 0.84), metal=1, rough=0.3)
BENCHTOP = mat('benchtop', (0.06, 0.065, 0.07), rough=0.35, coat=0.3)
CABINET = mat('cabinet', (0.72, 0.58, 0.42), rough=0.5)
STOOL = mat('stool', (0.15, 0.32, 0.5), rough=0.4)
CHROME = mat('chrome', (0.85, 0.86, 0.88), metal=1, rough=0.2)
GLASS = mat('glass', (0.95, 0.98, 0.97), rough=0.02, transmission=1.0)
LIGHT = mat('panelLight', (1, 1, 1), emission=(1.0, 0.97, 0.92), emit=4.0)
SKY = node_mat('sky', lambda nt, p: None)
BOARD = img_mat('board', CB, 0.85)
POSTER_M = img_mat('poster', POSTER, 0.7)
PLANT = mat('plant', (0.18, 0.42, 0.16), rough=0.6)
POT = mat('pot', (0.7, 0.36, 0.22), rough=0.7)
CLOCK = mat('clock', (0.95, 0.95, 0.93), rough=0.4)
DARK = mat('dark', (0.05, 0.05, 0.06), rough=0.5)

# sky / outside view: emission gradient with soft tree blobs
nt = SKY.node_tree
for n in list(nt.nodes):
    nt.nodes.remove(n)
out = nt.nodes.new('ShaderNodeOutputMaterial')
em = nt.nodes.new('ShaderNodeEmission')
grad = nt.nodes.new('ShaderNodeValToRGB')
grad.color_ramp.elements[0].color = (0.62, 0.78, 0.55, 1)  # trees / ground at the bottom
grad.color_ramp.elements[1].color = (0.62, 0.82, 1.0, 1)
grad.color_ramp.elements.new(0.42).color = (0.85, 0.93, 1.0, 1)
grad.color_ramp.elements[0].position = 0.28
tc = nt.nodes.new('ShaderNodeTexCoord')
sep = nt.nodes.new('ShaderNodeSeparateXYZ')
mapr = nt.nodes.new('ShaderNodeMapRange')
mapr.inputs['From Min'].default_value = 0.0
mapr.inputs['From Max'].default_value = H
nt.links.new(tc.outputs['Object'], sep.inputs[0])
nt.links.new(sep.outputs['Z'], mapr.inputs['Value'])
nt.links.new(mapr.outputs['Result'], grad.inputs['Fac'])
nt.links.new(grad.outputs['Color'], em.inputs['Color'])
em.inputs['Strength'].default_value = 6.0
nt.links.new(em.outputs[0], out.inputs['Surface'])

# ---------------------------------------------------------------- shell
box('floor', (2 * W, FRONT - BACK, 0.1), (0, (FRONT + BACK) / 2, -0.05), FLOOR)
box('ceiling', (2 * W, FRONT - BACK, 0.1), (0, (FRONT + BACK) / 2, H + 0.05), CEIL)
# back (board) wall, wall behind the camera, right wall: tiled below 1.3 m, paint above
box('wallBoard', (2 * W, 0.1, H), (0, FRONT + 0.05, H / 2), PAINT)
box('wallBoardTiles', (2 * W, 0.12, 1.3), (0, FRONT + 0.04, 0.65), WALL_TILE)
box('wallBehind', (2 * W, 0.1, H), (0, BACK - 0.05, H / 2), PAINT)
box('wallBehindTiles', (2 * W, 0.12, 1.3), (0, BACK - 0.04, 0.65), WALL_TILE)
box('wallRight', (0.1, FRONT - BACK, H), (W + 0.05, (FRONT + BACK) / 2, H / 2), PAINT)
box('wallRightTiles', (0.12, FRONT - BACK, 1.3), (W + 0.04, (FRONT + BACK) / 2, 0.65), WALL_TILE)
# left wall with three windows: build it from pieces around the openings
WIN = [(-3.6, -0.9), (-0.1, 2.6), (3.4, 6.1)]  # y ranges of window openings
sill, lintel = 1.0, 2.6
ys = [BACK] + [v for w in WIN for v in w] + [FRONT]
for i in range(0, len(ys), 2):
    y0, y1 = ys[i], ys[i + 1]
    box(f'wallL{i}', (0.1, y1 - y0, H), (-W - 0.05, (y0 + y1) / 2, H / 2), PAINT)
    box(f'wallLT{i}', (0.12, y1 - y0, 1.3), (-W + 0.0, (y0 + y1) / 2, 0.65), WALL_TILE)
for j, (y0, y1) in enumerate(WIN):
    box(f'winBelow{j}', (0.12, y1 - y0, sill), (-W + 0.0, (y0 + y1) / 2, sill / 2), WALL_TILE)
    box(f'winAbove{j}', (0.1, y1 - y0, H - lintel), (-W - 0.05, (y0 + y1) / 2, (H + lintel) / 2), PAINT)
    box(f'winSill{j}', (0.3, y1 - y0 + 0.1, 0.05), (-W + 0.12, (y0 + y1) / 2, sill + 0.02), PAINT)
    # frame + mullions
    for k in range(4):
        y = y0 + (y1 - y0) * k / 3
        box(f'mull{j}{k}', (0.08, 0.06, lintel - sill), (-W - 0.02, y, (sill + lintel) / 2), ALU)
    box(f'winMid{j}', (0.08, y1 - y0, 0.06), (-W - 0.02, (y0 + y1) / 2, 1.9), ALU)
    # outside
    skyp = box(f'sky{j}', (0.02, y1 - y0 + 1.2, lintel - sill + 1.0), (-W - 1.2, (y0 + y1) / 2, (sill + lintel) / 2), SKY)
    skyp.visible_shadow = False
    # a plant on the sill
    pot = cylinder(f'pot{j}', 0.12, 0.2, (-W + 0.15, y0 + 0.6, sill + 0.05), POT, None, 20)
    for k in range(6):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=0.09 + 0.03 * rng.random(),
                                              location=(-W + 0.15 + rng.normal(0, 0.05), y0 + 0.6 + rng.normal(0, 0.06), sill + 0.32 + 0.12 * rng.random()))
        bpy.context.active_object.data.materials.append(PLANT)

# ceiling light panels
for x in (-3.2, 0, 3.2):
    for y in (-2.0, 1.6, 5.0):
        box('light', (1.2, 0.6, 0.04), (x, y, H - 0.02), LIGHT)
        box('lightFrame', (1.26, 0.66, 0.03), (x, y, H - 0.005), ALU)

# chalkboard on the board wall
box('boardFrame', (5.6, 0.06, 1.75), (0, FRONT - 0.03, 1.62), FRAME)
board = box('board', (5.4, 0.02, 1.6), (0, FRONT - 0.07, 1.62), BOARD)
board['flip'] = False
plane_uv(board)
box('chalkLedge', (5.6, 0.12, 0.04), (0, FRONT - 0.1, 0.76), FRAME)
for k in range(3):
    cylinder(f'chalk{k}', 0.012, 0.09, (-1.2 + k * 0.2, FRONT - 0.1, 0.79), mat('chalkStick', (0.95, 0.95, 0.92), rough=0.9), None, 8, axis='X')
# periodic table poster + clock
poster = box('poster', (1.5, 0.02, 0.95), (4.7, FRONT - 0.03, 1.75), POSTER_M)
poster['flip'] = False
plane_uv(poster)
cylinder('clock', 0.22, 0.04, (-4.1, FRONT - 0.04, 2.6), CLOCK, None, 40, axis='Y')
box('clockHand1', (0.015, 0.01, 0.16), (-4.1, FRONT - 0.09, 2.65), DARK)
box('clockHand2', (0.12, 0.01, 0.015), (-4.05, FRONT - 0.09, 2.6), DARK)
# teacher's desk in front of the board
box('desk', (2.4, 0.9, 0.06), (0, FRONT - 1.6, 0.86), BENCHTOP)
box('deskBody', (2.3, 0.8, 0.8), (0, FRONT - 1.6, 0.42), CABINET)

# student benches in rows (the camera sits at one in the middle)
def bench(x, y, wdt=2.6):
    box('benchTop', (wdt, 0.75, 0.05), (x, y, 0.9), BENCHTOP)
    box('benchBody', (wdt - 0.06, 0.65, 0.86), (x, y, 0.44), CABINET)
    for k in range(int(wdt / 0.65)):
        box('handle', (0.12, 0.02, 0.02), (x - wdt / 2 + 0.33 + k * 0.65, y - 0.335, 0.75), CHROME)
    # a tap at the back
    cylinder('tap', 0.02, 0.35, (x + wdt * 0.3, y + 0.3, 0.92), CHROME, None, 12)
    for k in range(2):
        sx = x - wdt / 4 + k * wdt / 2
        cylinder('stoolSeat', 0.17, 0.05, (sx, y - 0.7, 0.62), STOOL, None, 24)
        cylinder('stoolLeg', 0.025, 0.6, (sx, y - 0.7, 0.02), CHROME, None, 10)
        cylinder('stoolBase', 0.2, 0.02, (sx, y - 0.7, 0.0), CHROME, None, 20)
    # a few bits of glassware on top
    for k in range(int(rng.integers(1, 4))):
        gx = x + rng.uniform(-wdt / 2 + 0.2, wdt / 2 - 0.2)
        r = rng.uniform(0.03, 0.06)
        cylinder('glassware', r, rng.uniform(0.08, 0.16), (gx, y + rng.uniform(-0.15, 0.2), 0.925), GLASS, None, 20)


for x in (-3.6, 3.6):
    bench(x, 3.0)
    bench(x, 0.6)
    bench(x, -1.8)
bench(0.0, -1.8)

# right wall: glass-fronted cabinet with reagent bottles, and a fume hood
cab_x = W - 0.25
box('cabBody', (0.45, 3.6, 2.2), (cab_x, 0.6, 1.1), CABINET)
for k in range(4):
    z = 0.35 + k * 0.5
    box(f'shelf{k}', (0.4, 3.5, 0.02), (cab_x - 0.02, 0.6, z), CABINET)
    y = -1.05
    while y < 2.2:
        h = rng.uniform(0.14, 0.3)
        r = rng.uniform(0.04, 0.07)
        col = [(0.45, 0.22, 0.06), (0.9, 0.95, 0.95), (0.25, 0.4, 0.75), (0.85, 0.88, 0.9), (0.4, 0.6, 0.3)][int(rng.integers(0, 5))]
        bm = mat(f'bottle{int(col[0]*100)}{int(col[2]*100)}', col, rough=0.08, transmission=0.85)
        cylinder('bottle', r, h, (cab_x - 0.05, y + r, z + 0.01), bm, None, 16)
        cylinder('bottleCap', r * 0.55, 0.05, (cab_x - 0.05, y + r, z + 0.01 + h), DARK, None, 12)
        y += 2 * r + rng.uniform(0.02, 0.07)
box('cabGlass', (0.01, 3.5, 2.0), (cab_x - 0.23, 0.6, 1.15), GLASS)
# fume hood further back
box('hood', (0.9, 1.8, 2.4), (W - 0.45, 4.4, 1.2), mat('hoodWhite', (0.88, 0.89, 0.88), rough=0.4))
box('hoodOpening', (0.02, 1.5, 0.8), (W - 0.91, 4.4, 1.35), DARK)
box('hoodSash', (0.02, 1.55, 0.7), (W - 0.93, 4.4, 1.65), GLASS)
# door on the wall behind the camera
box('door', (1.0, 0.06, 2.1), (2.8, BACK + 0.04, 1.05), mat('door', (0.55, 0.38, 0.24), rough=0.45))
cylinder('doorHandle', 0.02, 0.14, (2.4, BACK + 0.1, 1.0), CHROME, None, 12, axis='X')
# a safety poster and noticeboard behind
box('notice', (2.2, 0.03, 1.1), (-2.2, BACK + 0.03, 1.7), mat('cork2', (0.66, 0.5, 0.33), rough=0.9))
for k in range(5):
    c = [(0.95, 0.95, 0.9), (1, 0.9, 0.5), (0.7, 0.85, 1), (1, 0.75, 0.75), (0.8, 1, 0.8)][k]
    box(f'paper{k}', (0.32, 0.01, 0.42), (-3.0 + k * 0.42, BACK + 0.05, 1.7 + rng.uniform(-0.2, 0.2)), mat(f'paper{k}', c, rough=0.9))

# ---------------------------------------------------------------- light
sun = bpy.data.lights.new('sun', 'SUN')
sun.energy = 6.0
sun.angle = math.radians(1.5)
sun.color = (1.0, 0.95, 0.86)
so = bpy.data.objects.new('sun', sun)
sc.collection.objects.link(so)
to_sun = Vector((-0.78, 0.2, 0.6)).normalized()  # sun low on the left, shining in through the windows
so.rotation_euler = to_sun.to_track_quat('Z', 'Y').to_euler()
world = bpy.data.worlds.new('world')
sc.world = world
world.use_nodes = True
world.node_tree.nodes['Background'].inputs[0].default_value = (0.7, 0.82, 1.0, 1)
world.node_tree.nodes['Background'].inputs[1].default_value = 0.8

# ---------------------------------------------------------------- camera: equirectangular panorama
cam = bpy.data.cameras.new('pano')
cam.type = 'PANO'
cam.panorama_type = 'EQUIRECTANGULAR'
co = bpy.data.objects.new('pano', cam)
sc.collection.objects.link(co)
co.location = (0, 0, 1.45)
co.rotation_euler = (math.radians(90), 0, 0)  # looking along +Y (the board) at the image centre
sc.camera = co
sc.render.resolution_x = 1024 if DRAFT else 2048
sc.render.resolution_y = sc.render.resolution_x // 2
sc.cycles.samples = 24 if DRAFT else 160
sc.cycles.use_denoising = True
sc.cycles.max_bounces = 6
sc.view_settings.view_transform = 'AgX'
sc.view_settings.look = 'None'
sc.render.image_settings.file_format = 'OPEN_EXR'
sc.render.image_settings.color_depth = '32'
sc.render.filepath = os.path.join(OUT, 'room.exr')
bpy.ops.render.render(write_still=True)
# the same render with the AgX view transform, for the visible backdrop
sc.render.image_settings.file_format = 'PNG'
sc.render.image_settings.color_depth = '8'
bpy.data.images['Render Result'].save_render(os.path.join(OUT, 'room_view.png'), scene=sc)
print('RENDERED')
