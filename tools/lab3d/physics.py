"""Physics lab kit → physics.glb. Units: 1 = 1 cm. Optical axis 15 cm above the rail top."""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
import bpy
import numpy as np
from mathutils import Matrix, Vector
from PIL import Image, ImageDraw, ImageFont

import lib
from lib import box, cylinder, empty, mat, revolve, tube_along
import textures

HERE = os.path.dirname(__file__)
OUT = os.path.join(HERE, 'out')
TEX = textures.OUT
SANS = textures.SANS
lib.reset()

# ------------------------------------------------------------------ textures
def ruler_tex():
    w, h = 4096, 128
    img = Image.new('RGB', (w, h), (236, 236, 228))
    d = ImageDraw.Draw(img)
    f = ImageFont.truetype(SANS, 34)
    for mm in range(0, 1201, 5):
        x = int(mm / 1200 * (w - 1))
        L = 60 if mm % 100 == 0 else (40 if mm % 50 == 0 else 22)
        d.line([(x, 0), (x, L)], fill=(30, 30, 30), width=3 if mm % 100 == 0 else 2)
        if mm % 100 == 0 and 0 < mm < 1200:
            t = str(mm // 10 - 60)
            tw = d.textlength(t, font=f)
            d.text((x - tw / 2, 66), t, font=f, fill=(30, 30, 30))
    p = os.path.join(TEX, 'ruler.png')
    img.save(p)
    return p


def dial_tex(name, unit, max_label):
    W = 512
    img = Image.new('RGB', (W, 384), (246, 244, 236))
    d = ImageDraw.Draw(img)
    cx, cy, R = W // 2, 330, 250
    f = ImageFont.truetype(SANS, 30)
    fu = ImageFont.truetype(SANS, 64)
    d.arc([cx - R, cy - R, cx + R, cy + R], 205, 335, fill=(30, 30, 30), width=4)
    for k in range(0, 51):
        a = math.radians(205 + 130 * k / 50)
        L = 34 if k % 10 == 0 else (22 if k % 5 == 0 else 12)
        x0, y0 = cx + R * math.cos(a), cy + R * math.sin(a)
        x1, y1 = cx + (R - L) * math.cos(a), cy + (R - L) * math.sin(a)
        d.line([(x0, y0), (x1, y1)], fill=(30, 30, 30), width=3 if k % 5 == 0 else 2)
        if k % 10 == 0:
            t = f'{max_label * k / 50:g}'.replace('.', ',')
            tw = d.textlength(t, font=f)
            xt, yt = cx + (R - 64) * math.cos(a), cy + (R - 64) * math.sin(a)
            d.text((xt - tw / 2, yt - 16), t, font=f, fill=(30, 30, 30))
    # red zone at the end
    d.arc([cx - R + 6, cy - R + 6, cx + R - 6, cy + R - 6], 322, 335, fill=(200, 40, 40), width=10)
    tw = d.textlength(unit, font=fu)
    d.text((cx - tw / 2, 200), unit, font=fu, fill=(30, 60, 120))
    p = os.path.join(TEX, name)
    img.save(p)
    return p


def resistor_tex():
    w, h = 256, 64
    img = Image.new('RGB', (w, h), (214, 190, 150))
    d = ImageDraw.Draw(img)
    for x, c in ((60, (140, 80, 30)), (95, (20, 20, 20)), (130, (200, 40, 30)), (190, (200, 170, 60))):
        d.rectangle([x, 0, x + 18, h], fill=c)
    p = os.path.join(TEX, 'resistor.png')
    img.save(p)
    return p


def cell_tex():
    w, h = 512, 128
    img = Image.new('RGB', (w, h), (40, 120, 70))
    d = ImageDraw.Draw(img)
    d.rectangle([0, 0, 90, h], fill=(220, 180, 60))
    f = ImageFont.truetype(SANS, 46)
    d.text((140, 36), '1,5 V', font=f, fill=(250, 250, 240))
    d.text((340, 36), '+', font=f, fill=(250, 250, 240))
    p = os.path.join(TEX, 'cell.png')
    img.save(p)
    return p


RULER = ruler_tex()
AMM = dial_tex('dial_a.png', 'A', 2.5)
VOLT = dial_tex('dial_v.png', 'V', 15)
RES = resistor_tex()
CELL = cell_tex()

# ------------------------------------------------------------------ materials
GLASS = mat('glass', (0.95, 0.98, 0.97), rough=0.02, transmission=1.0, ior=1.5)
ALU = mat('alu', (0.78, 0.8, 0.82), metal=1.0, rough=0.35)
DARK_ALU = mat('darkAlu', (0.12, 0.13, 0.14), metal=0.8, rough=0.4)
CHROME = mat('chrome', (0.86, 0.87, 0.88), metal=1.0, rough=0.16)
BRASS = mat('brass', (0.83, 0.66, 0.36), metal=1.0, rough=0.28)
COPPER = mat('copper', (0.85, 0.48, 0.3), metal=1.0, rough=0.25)
BLACK = mat('blackPlastic', (0.04, 0.04, 0.045), rough=0.38)
RED = mat('redPlastic', (0.75, 0.08, 0.06), rough=0.35)
WAX = mat('wax', (0.96, 0.93, 0.86), rough=0.45, coat=0.2)
WICK = mat('wick', (0.12, 0.1, 0.08), rough=0.9)
WHITE = mat('whiteBoard', (0.95, 0.95, 0.93), rough=0.7)
WOOD = mat('wood', (0.8, 0.65, 0.45), rough=0.55, coat=0.3, coat_rough=0.3, image=os.path.join(TEX, 'wood.jpg'))
CERAMIC = mat('ceramic', (0.94, 0.93, 0.9), rough=0.3, coat=0.6)
SLATE = mat('slate', (0.18, 0.2, 0.22), rough=0.6)
GREY = mat('greyCase', (0.36, 0.42, 0.48), rough=0.45, coat=0.3)
RUBBER = mat('rubber', (0.08, 0.08, 0.08), rough=0.8)
PAPER = mat('paperCone', (0.12, 0.12, 0.13), rough=0.85)
SCREEN = mat('scopeScreen', (0.02, 0.06, 0.04), rough=0.2, emission=(0.02, 0.1, 0.05), emit=0.2)
RULER_M = mat('ruler', (1, 1, 1), rough=0.5, image=RULER)
DIAL_A = mat('dialA', (1, 1, 1), rough=0.4, image=AMM)
DIAL_V = mat('dialV', (1, 1, 1), rough=0.4, image=VOLT)
RES_M = mat('resistorBody', (1, 1, 1), rough=0.5, image=RES)
CELL_M = mat('cellWrap', (1, 1, 1), rough=0.35, coat=0.6, image=CELL)
FILAMENT = mat('filament', (0.3, 0.25, 0.2), metal=1.0, rough=0.4)

roots = []


def root(name):
    e = empty(name)
    roots.append(e)
    return e


def rot_x_axis(ob):
    """Revolved around Z → axis along X."""
    ob.data.transform(Matrix.Rotation(math.radians(90), 4, 'Y'))


AXIS_H = 15.0

# ------------------------------------------------------------------ optical bench
rail = root('rail')
box('railBar', (124, 5, 2.6), (0, 0, 1.3), ALU, rail, 0.25)
box('railSlot', (124, 1.2, 0.3), (0, 0, 2.62), DARK_ALU, rail)
for sx in (-58, 58):
    box('railFoot', (5, 12, 1.4), (sx, 0, -0.7), DARK_ALU, rail, 0.3)
strip = box('railRuler', (120, 0.05, 1.5), (0, -2.53, 1.3), RULER_M, rail)
me = strip.data
uvl = me.uv_layers.new(name='UVMap')
for poly in me.polygons:
    for li in poly.loop_indices:
        co = me.vertices[me.loops[li].vertex_index].co
        uvl.data[li].uv = ((co.x + 60) / 120, (co.z - 0.55) / 1.5)


def carrier(name, parent):
    box(name + 'Rider', (5, 6.4, 2.4), (0, 0, 1.2 + 2.6), DARK_ALU, parent, 0.3)
    revolve(name + 'Knob', [(0, 0), (0.9, 0), (1.0, 0.2), (1.0, 0.9), (0.8, 1.1), (0, 1.1)], 24, BLACK, parent).matrix_world = Matrix.Translation((0, -3.2, 3.8)) @ Matrix.Rotation(math.radians(90), 4, 'X')
    cylinder(name + 'Post', 0.55, AXIS_H - 6.0, (0, 0, 5.0), CHROME, parent, 24)


def lens(name, convex):
    r = root(name)
    carrier(name, r)
    R = 4.3
    pts = []
    n = 14
    for i in range(n + 1):
        rr = R * i / n
        s = (1 - (rr / R) ** 2)
        pts.append((rr, 0.12 + (0.48 * s if convex else 0.5 - 0.42 * s)))
    prof = pts + [(p[0], -p[1]) for p in reversed(pts)]
    g = revolve(name + 'Glass', prof, 56, GLASS, r, sharp=60)
    rot_x_axis(g)
    g.location = (0, 0, AXIS_H + 2.6)
    ring = revolve(name + 'Ring', [(4.25, -0.45), (4.9, -0.45), (4.9, 0.45), (4.25, 0.45)], 56, BLACK, r)
    rot_x_axis(ring)
    ring.location = (0, 0, AXIS_H + 2.6)
    box(name + 'Fork', (0.8, 1.2, 4.4), (0, 0, AXIS_H + 2.6 - 6.6), BLACK, r, 0.1)


lens('lensConvex', True)
lens('lensConcave', False)

# candle on a rider: holder plate at the axis, the code scales the candle to the object height
cand = root('candle')
carrier('candle', cand)
cylinder('candlePlate', 2.4, 0.4, (0, 0, AXIS_H + 2.2), BRASS, cand, 40, bevel=0.1)
cyl = cylinder('candleWax', 0.9, 1.0, (0, 0, AXIS_H + 2.6), WAX, cand, 32)  # unit height: code scales Y
cyl.name = 'candleWax'
cylinder('candleWick', 0.07, 0.6, (0, 0, AXIS_H + 3.6), WICK, cand, 8)

scr = root('screen')
carrier('screen', scr)
box('screenBoard', (0.4, 16, 13), (0, 0, AXIS_H + 2.6), WHITE, scr, 0.15)
box('screenFrame', (0.6, 16.6, 0.6), (0, 0, AXIS_H + 2.6 - 6.8), BLACK, scr, 0.1)

# ------------------------------------------------------------------ laser pointer on a stand (aperture at origin, beam +X)
las = root('laser')
body = cylinder('laserBody', 0.9, 12, (-12.2, 0, 0), DARK_ALU, las, 32, bevel=0.2, axis='X')
cylinder('laserNose', 0.7, 0.6, (-0.6, 0, 0), CHROME, las, 32, axis='X')
cylinder('laserButton', 0.32, 0.25, (-7, 0, 0.85), RED, las, 16)
box('laserClamp', (2.2, 2.6, 2.6), (-6.5, 0, 0), BLACK, las, 0.3)
cylinder('laserPost', 0.35, 7, (-6.5, 0, -8.3), CHROME, las, 16)
cylinder('laserBase', 2.6, 0.8, (-6.5, 0, -9.1), BLACK, las, 32, bevel=0.15)

# ------------------------------------------------------------------ glass tank 40 × 20 × 24 (open top, origin at the bottom centre)
tank = root('tank')
TW, TD, TH, T = 40, 20, 24, 0.4
for nm, size, loc in (('tankFront', (TW, T, TH), (0, -TD / 2, TH / 2)), ('tankBack', (TW, T, TH), (0, TD / 2, TH / 2)),
                      ('tankLeft', (T, TD, TH), (-TW / 2, 0, TH / 2)), ('tankRight', (T, TD, TH), (TW / 2, 0, TH / 2)),
                      ('tankBottom', (TW, TD, T), (0, 0, T / 2))):
    box(nm, size, loc, GLASS, tank)
for nm, size, loc in (('tankTrimB', (TW + 1.2, TD + 1.2, 1.2), (0, 0, 0.6)), ('tankTrimT1', (TW + 1.0, 1.0, 0.8), (0, -TD / 2, TH)), ('tankTrimT2', (TW + 1.0, 1.0, 0.8), (0, TD / 2, TH)),
                      ('tankTrimT3', (1.0, TD + 1.0, 0.8), (-TW / 2, 0, TH)), ('tankTrimT4', (1.0, TD + 1.0, 0.8), (TW / 2, 0, TH))):
    box(nm, size, loc, BLACK, tank, 0.15)

# ------------------------------------------------------------------ prism: equilateral triangle (side 10) in the XZ plane, 6 deep (Y)
pr = root('prism')
s = 10.0
h = s * math.sqrt(3) / 2
verts = []
for y in (-3, 3):
    verts += [(-s / 2, y, 0), (s / 2, y, 0), (0, y, h)]
me = bpy.data.meshes.new('prismGlass')
me.from_pydata(verts, [], [(0, 1, 2), (5, 4, 3), (0, 3, 4, 1), (1, 4, 5, 2), (2, 5, 3, 0)])
ob = bpy.data.objects.new('prismGlass', me)
bpy.context.scene.collection.objects.link(ob)
me.materials.append(GLASS)
ob.parent = pr
lib.finish(ob, 30)

# ------------------------------------------------------------------ circuit parts (origin on the board top)
board = root('board')
bb = box('boardWood', (72, 46, 2), (0, 0, -1), WOOD, board, 0.2)
lib.box_uv(bb, 0.04)

cell = root('cell')
box('cellHolder', (6.4, 2.8, 1.6), (0, 0, 0.8), BLACK, cell, 0.15)
c = cylinder('cellBody', 1.25, 5.0, (-2.5, 0, 2.0), CELL_M, cell, 32, axis='X')
lib.cyl_uv(c)
cylinder('cellNub', 0.4, 0.25, (2.5, 0, 2.0), CHROME, cell, 16, axis='X')
for sx in (-3.0, 3.0):
    box('cellSpring', (0.15, 1.8, 2.2), (sx, 0, 1.9), CHROME, cell)

bulb = root('bulb')
box('bulbBlock', (5, 5, 1.6), (0, 0, 0.8), CERAMIC, bulb, 0.25)
cylinder('bulbSocket', 1.0, 1.6, (0, 0, 1.6), BRASS, bulb, 32)
for sx in (-1.9, 1.9):
    cylinder('bulbTerminal', 0.45, 0.5, (sx, -1.6, 1.6), BRASS, bulb, 20)
revolve('bulbGlass', [(0, 3.05), (0.55, 3.05), (0.62, 3.5), (1.5, 4.6), (1.65, 5.4), (1.4, 6.3), (0.8, 6.85), (0, 7.0),
                      (0, 6.9), (0.75, 6.75), (1.32, 6.25), (1.56, 5.4), (1.42, 4.65), (0.55, 3.55), (0.48, 3.1), (0, 3.1)], 48, GLASS, bulb)
# filament: two support wires and a little coil
tube_along('bulbWire1', [(-0.25, 0, 3.2), (-0.35, 0, 4.4), (-0.55, 0, 5.2)], 0.035, FILAMENT, bulb, segs=6)
tube_along('bulbWire2', [(0.25, 0, 3.2), (0.35, 0, 4.4), (0.55, 0, 5.2)], 0.035, FILAMENT, bulb, segs=6)
coil = [(math.cos(t * 2 * math.pi * 6) * 0.1 - 0.55 + 1.1 * t, math.sin(t * 2 * math.pi * 6) * 0.1, 5.2 + 0.05 * math.sin(t * math.pi)) for t in np.linspace(0, 1, 60)]
f = tube_along('filament', coil, 0.03, FILAMENT, bulb, segs=6, res=4)

sw = root('switch')
box('switchBase', (7, 3.4, 0.8), (0, 0, 0.4), SLATE, sw, 0.12)
for sx in (-2.4, 0.8, 2.4):
    box('switchPost', (0.6, 1.0, 1.4), (sx, 0, 1.5), BRASS, sw, 0.08)
blade = empty('switchBlade', sw, (-2.4, 0, 1.9))  # hinge: rotate about Y to open
box('switchBladeArm', (5.4, 0.18, 0.5), (2.7, 0, 0), COPPER, blade, 0.04)
cylinder('switchHandle', 0.4, 2.0, (5.4, 0, 0), BLACK, blade, 20, bevel=0.15, axis='X')

res = root('resistor')
box('resistorBlock', (6.4, 2.6, 1.0), (0, 0, 0.5), CERAMIC, res, 0.15)
rb = cylinder('resistorBody', 0.55, 3.0, (-1.5, 0, 1.6), RES_M, res, 24, bevel=0.2, axis='X')
lib.cyl_uv(rb)
for sx in (-2.6, 2.6):
    cylinder('resistorLeg', 0.08, 1.2, (sx - (0.6 if sx > 0 else -0.6) * 0 - (0 if sx < 0 else 1.2), 0, 1.6), CHROME, res, 8, axis='X')
    cylinder('resistorTerminal', 0.42, 0.5, (sx, 0, 1.0), BRASS, res, 16)


def meter(name, face):
    r = root(name)
    box(name + 'Case', (9, 6, 7), (0, 0, 3.5), GREY, r, 0.5)
    fc = box(name + 'Face', (7.4, 0.1, 5.4), (0, -3.02, 4.1), face, r)
    me = fc.data
    uvl = me.uv_layers.new(name='UVMap')
    for poly in me.polygons:
        for li in poly.loop_indices:
            co = me.vertices[me.loops[li].vertex_index].co
            uvl.data[li].uv = ((co.x + 3.7) / 7.4, (co.z - 1.4) / 5.4 * 0.75 + 0.25 * 0)
    box(name + 'Glass', (7.6, 0.05, 5.6), (0, -3.15, 4.1), GLASS, r)
    needle = empty(name + 'Needle', r, (0, -3.1, 1.75))  # pivot at the bottom of the dial: rotate about Y
    box(name + 'NeedleBar', (0.08, 0.05, 4.1), (0, 0, 2.05), RED, needle)
    cylinder(name + 'Hub', 0.3, 0.12, (0, -3.12, 1.75), BLACK, r, 16, axis='Y')
    for sx, m in ((-2.6, RED), (2.6, BLACK)):
        cylinder(name + 'Post', 0.5, 0.8, (sx, -1.5, 7.0), m, r, 20)


meter('ammeter', DIAL_A)
meter('voltmeter', DIAL_V)

# ------------------------------------------------------------------ speaker + oscilloscope (origin at the bottom centre)
spk = root('speaker')
box('speakerBox', (18, 12, 24), (0, 0, 12), WOOD, spk, 0.4)
box('speakerBaffle', (16.4, 0.4, 22.4), (0, -6.05, 12), mat('baffle', (0.08, 0.08, 0.09), rough=0.6), spk, 0.2)
cone = empty('speakerCone', spk, (0, -6.3, 13))  # moves along −Y (towards the class)
cn = revolve('speakerConeMesh', [(0, -1.6), (1.4, -1.6), (2.0, -1.4), (6.2, 0.4), (6.2, 0.5), (2.0, -1.3), (1.4, -1.5), (0, -1.5)], 56, PAPER, cone)
cn.data.transform(Matrix.Rotation(math.radians(90), 4, 'X'))
cap = revolve('speakerCap', [(0, -0.9), (0.9, -1.4), (1.4, -1.6), (1.35, -1.6), (0, -1.0)], 40, mat('dustCap', (0.2, 0.2, 0.22), rough=0.4), cone)
cap.data.transform(Matrix.Rotation(math.radians(90), 4, 'X'))
sur = revolve('speakerSurround', [(6.1, 0.4), (6.6, 0.9), (7.2, 0.4)], 56, RUBBER, spk)
sur.data.transform(Matrix.Rotation(math.radians(90), 4, 'X'))
sur.location = (0, -6.3, 13)
ring = revolve('speakerRing', [(7.1, 0.3), (7.8, 0.3), (7.8, 0.6), (7.1, 0.6)], 56, CHROME, spk)
ring.data.transform(Matrix.Rotation(math.radians(90), 4, 'X'))
ring.location = (0, -6.3, 13)

scope = root('scope')
box('scopeBody', (32, 22, 18), (0, 0, 9), GREY, scope, 0.8)
box('scopeBezel', (20, 0.6, 14), (-4.5, -11.1, 10), BLACK, scope, 0.4)
scr = box('scopeScreen', (17, 0.1, 11.4), (-4.5, -11.45, 10), SCREEN, scope)
me = scr.data
uvl = me.uv_layers.new(name='UVMap')
for poly in me.polygons:
    for li in poly.loop_indices:
        co = me.vertices[me.loops[li].vertex_index].co
        uvl.data[li].uv = ((co.x + 13) / 17, (co.z - 4.3) / 11.4)
for k in range(4):
    for j in range(2):
        revolve(f'scopeKnob{k}{j}', [(0, 0), (1.0, 0), (1.1, 0.2), (1.1, 1.0), (0.9, 1.2), (0, 1.2)], 24, BLACK, scope).matrix_world = Matrix.Translation((8.0 + j * 4.4, -11.0, 15.5 - k * 3.4)) @ Matrix.Rotation(math.radians(90), 4, 'X')
for k in range(3):
    box(f'scopeFoot{k}', (4, 3, 1), (-12 + k * 12, -7, -0.0), RUBBER, scope, 0.2)

# ------------------------------------------------------------------ seesaw (lever): beam on a pivot 24 cm up
beam = root('beam')  # origin at the pivot; the code tilts it about Z
box('beamBar', (112, 3.2, 4.4), (0, 0, 0), WOOD, beam, 0.3)
lib.box_uv(bpy.data.objects['beamBar'], 0.04, grain_x=True)
for k in range(-5, 6):
    x = k * 10
    if k != 0:
        tube_along(f'hook{k}', [(x, 0, -2.2), (x, 0, -3.4), (x + 0.5, 0, -4.2), (x + 0.9, 0, -3.6)], 0.15, BRASS, beam, segs=8)
    box(f'mark{k}', (0.35, 0.05, 3.0), (x, -1.62, 0.2), BLACK, beam)
cylinder('beamPin', 0.5, 5.0, (0, -2.5, 0), CHROME, beam, 20, axis='Y')

fulcrum = root('fulcrum')
for sx in (-1, 1):
    tube_along(f'fulcrumLeg{sx}', [(sx * 14, -6, 0), (sx * 7, -4, 12), (0, -3.2, 24)], 0.9, DARK_ALU, fulcrum, segs=12)
    tube_along(f'fulcrumLegB{sx}', [(sx * 14, 6, 0), (sx * 7, 4, 12), (0, 3.2, 24)], 0.9, DARK_ALU, fulcrum, segs=12)
box('fulcrumBase', (34, 16, 1.4), (0, 0, 0.7), mat('fulcrumBlue', (0.18, 0.32, 0.52), rough=0.4, coat=0.4), fulcrum, 0.4)
box('fulcrumHead', (4, 8, 3), (0, 0, 24), DARK_ALU, fulcrum, 0.4)

weight = root('weight')  # one 1 kg slotted mass on a hanger; the code stacks them
tube_along('weightHook', [(0.0, 0, 0), (0.0, 0, -1.2), (-0.5, 0, -1.6), (-0.6, 0, -0.9)], 0.12, BRASS, weight, segs=8)
cylinder('weightRod', 0.15, 3.2, (0, 0, -4.6), BRASS, weight, 10)
revolve('weightDisc', [(0, 0), (2.3, 0), (2.4, 0.1), (2.4, 0.9), (2.3, 1.0), (0, 1.0)], 40, mat('massIron', (0.25, 0.27, 0.3), metal=0.85, rough=0.35), weight).location = (0, 0, -5.6)

# ------------------------------------------------------------------ bake + export
lib.bake_ao([r for r in roots], distance=1.5, samples=24, skip=('glass', 'ruler', 'dialA', 'dialV', 'scopeScreen', 'cellWrap', 'resistorBody'))
path = os.path.join(OUT, 'physics.glb')
bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', export_apply=True, export_yup=True, export_vertex_color='ACTIVE',
                          export_image_format='AUTO', export_cameras=False, export_lights=False)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 'physics.blend'))
print('EXPORTED', path, os.path.getsize(path))
