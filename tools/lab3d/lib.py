"""Small helpers for building lab equipment in Blender from Python (Blender 5.2, Z up, 1 unit = 1 unit in three.js)."""
import math
import bmesh
import bpy
from mathutils import Vector, Matrix


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    sc.cycles.device = 'CPU'
    return sc


# ---------------------------------------------------------------- materials
def mat(name, color=(0.8, 0.8, 0.8), metal=0.0, rough=0.5, coat=0.0, coat_rough=0.05, transmission=0.0, ior=1.45,
        emission=None, emit=0.0, alpha=1.0, image=None, rough_image=None, normal_image=None, vertex_ao=False):
    m = bpy.data.materials.get(name)
    if m:
        return m
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    p = nt.nodes['Principled BSDF']
    p.inputs['Base Color'].default_value = (*color, 1)
    p.inputs['Metallic'].default_value = metal
    p.inputs['Roughness'].default_value = rough
    p.inputs['Coat Weight'].default_value = coat
    p.inputs['Coat Roughness'].default_value = coat_rough
    p.inputs['Transmission Weight'].default_value = transmission
    p.inputs['IOR'].default_value = ior
    if emission:
        p.inputs['Emission Color'].default_value = (*emission, 1)
        p.inputs['Emission Strength'].default_value = emit
    if alpha < 1:
        p.inputs['Alpha'].default_value = alpha
    base_socket = p.inputs['Base Color']
    if image:
        tex = nt.nodes.new('ShaderNodeTexImage')
        tex.image = bpy.data.images.load(image, check_existing=True)
        if vertex_ao:
            mix = _ao_mix(nt, tex.outputs['Color'])
            nt.links.new(mix, base_socket)
        else:
            nt.links.new(tex.outputs['Color'], base_socket)
        if tex.image.depth == 32 or image.endswith('.png'):
            nt.links.new(tex.outputs['Alpha'], p.inputs['Alpha'])
    elif vertex_ao:
        rgb = nt.nodes.new('ShaderNodeRGB')
        rgb.outputs[0].default_value = (*color, 1)
        nt.links.new(_ao_mix(nt, rgb.outputs[0]), base_socket)
    if rough_image:
        t = nt.nodes.new('ShaderNodeTexImage')
        t.image = bpy.data.images.load(rough_image, check_existing=True)
        t.image.colorspace_settings.name = 'Non-Color'
        sep = nt.nodes.new('ShaderNodeSeparateColor')
        nt.links.new(t.outputs['Color'], sep.inputs[0])
        nt.links.new(sep.outputs['Green'], p.inputs['Roughness'])
    if normal_image:
        t = nt.nodes.new('ShaderNodeTexImage')
        t.image = bpy.data.images.load(normal_image, check_existing=True)
        t.image.colorspace_settings.name = 'Non-Color'
        nm = nt.nodes.new('ShaderNodeNormalMap')
        nt.links.new(t.outputs['Color'], nm.inputs['Color'])
        nt.links.new(nm.outputs['Normal'], p.inputs['Normal'])
    return m


def _ao_mix(nt, color_out):
    """Base colour × the baked ambient-occlusion colour attribute (exported as COLOR_0)."""
    attr = nt.nodes.new('ShaderNodeVertexColor')
    attr.layer_name = 'AO'
    mix = nt.nodes.new('ShaderNodeMix')
    mix.data_type = 'RGBA'
    mix.blend_type = 'MULTIPLY'
    mix.inputs['Factor'].default_value = 1.0
    nt.links.new(color_out, mix.inputs[6])
    nt.links.new(attr.outputs['Color'], mix.inputs[7])
    return mix.outputs[2]


# ---------------------------------------------------------------- meshes
def _obj(name, me, material=None, parent=None):
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    if material:
        me.materials.append(material)
    if parent:
        ob.parent = parent
    return ob


def empty(name, parent=None, loc=(0, 0, 0)):
    ob = bpy.data.objects.new(name, None)
    bpy.context.scene.collection.objects.link(ob)
    ob.location = loc
    if parent:
        ob.parent = parent
    return ob


def revolve(name, profile, segs=64, material=None, parent=None, sharp=40, closed_loop=False, uv=True):
    """Revolve a list of (radius, z) points around the Z axis. Points with radius 0 become poles."""
    verts, faces, rings = [], [], []
    for r, z in profile:
        if r <= 1e-6:
            rings.append([len(verts)])
            verts.append((0, 0, z))
        else:
            ring = []
            for i in range(segs):
                a = 2 * math.pi * i / segs
                ring.append(len(verts))
                verts.append((r * math.cos(a), r * math.sin(a), z))
            rings.append(ring)
    pairs = list(zip(rings[:-1], rings[1:]))
    if closed_loop:
        pairs.append((rings[-1], rings[0]))
    for a, b in pairs:
        if len(a) == 1 and len(b) == 1:
            continue
        if len(a) == 1:
            for i in range(segs):
                faces.append((a[0], b[(i + 1) % segs], b[i]))
        elif len(b) == 1:
            for i in range(segs):
                faces.append((a[i], a[(i + 1) % segs], b[0]))
        else:
            for i in range(segs):
                j = (i + 1) % segs
                faces.append((a[i], a[j], b[j], b[i]))
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    me.update()
    ob = _obj(name, me, material, parent)
    finish(ob, sharp)
    if uv:
        cyl_uv(ob)
    return ob


def finish(ob, sharp=40, recalc=True):
    bm = bmesh.new()
    bm.from_mesh(ob.data)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    if recalc:
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    for f in bm.faces:
        f.smooth = True
    for e in bm.edges:
        if e.is_manifold and e.calc_face_angle(0) > math.radians(sharp):
            e.smooth = False
    bm.to_mesh(ob.data)
    bm.free()
    ob.data.update()


def cyl_uv(ob):
    """u = angle around Z, v = height (0..1 over the object)."""
    me = ob.data
    if not me.uv_layers:
        me.uv_layers.new(name='UVMap')
    uvl = me.uv_layers.active.data
    zs = [v.co.z for v in me.vertices]
    z0, z1 = min(zs), max(zs)
    h = max(1e-6, z1 - z0)
    for poly in me.polygons:
        us = []
        for li in poly.loop_indices:
            co = me.vertices[me.loops[li].vertex_index].co
            us.append((math.atan2(co.y, co.x) / (2 * math.pi)) % 1.0)
        # fix the seam: keep a face's u values together
        if max(us) - min(us) > 0.5:
            us = [u + 1 if u < 0.5 else u for u in us]
        for li, u in zip(poly.loop_indices, us):
            co = me.vertices[me.loops[li].vertex_index].co
            uvl[li].uv = (u, (co.z - z0) / h)


def box_uv(ob, scale=0.1, grain_x=False):
    """Planar UVs along each face's dominant axis (wood, slabs). grain_x: wood grain (texture v) runs along X."""
    me = ob.data
    if not me.uv_layers:
        me.uv_layers.new(name='UVMap')
    uvl = me.uv_layers.active.data
    for poly in me.polygons:
        n = poly.normal
        ax = max(range(3), key=lambda i: abs(n[i]))
        for li in poly.loop_indices:
            co = ob.matrix_world @ me.vertices[me.loops[li].vertex_index].co
            if ax == 0:
                uv = (co.y, co.z)
            elif ax == 1:
                uv = (co.x, co.z)
            else:
                uv = (co.x, co.y)
            if grain_x and ax != 0:
                uv = (uv[1], uv[0])
            uvl[li].uv = (uv[0] * scale, uv[1] * scale)


def box(name, size, loc=(0, 0, 0), material=None, parent=None, bevel=0.0, segs=3):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co = Vector((v.co.x * size[0], v.co.y * size[1], v.co.z * size[2])) + Vector(loc)
    if bevel > 0:
        bmesh.ops.bevel(bm, geom=bm.edges[:], offset=bevel, segments=segs, affect='EDGES', profile=0.5)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    ob = _obj(name, me, material, parent)
    finish(ob, 50)
    return ob


def cylinder(name, r, h, loc=(0, 0, 0), material=None, parent=None, segs=48, bevel=0.0, axis='Z', r2=None):
    r2 = r if r2 is None else r2
    prof = [(0, 0), (r, 0), (r2, h), (0, h)]
    if bevel:
        b = bevel
        prof = [(0, 0), (r - b, 0), (r, b), (r2, h - b), (r2 - b, h), (0, h)]
    ob = revolve(name, prof, segs, material, parent, sharp=50)
    rot = {'Z': Matrix.Identity(4), 'X': Matrix.Rotation(math.radians(90), 4, 'Y'), 'Y': Matrix.Rotation(math.radians(-90), 4, 'X')}[axis]
    ob.data.transform(rot)
    ob.location = loc
    return ob


def tube_along(name, pts, radius, material=None, parent=None, segs=16, res=24):
    """A bent tube (hose, rod) through points, as a Bezier curve with a round bevel, converted to a mesh."""
    cu = bpy.data.curves.new(name, 'CURVE')
    cu.dimensions = '3D'
    cu.bevel_depth = radius
    cu.bevel_resolution = max(2, segs // 4)
    cu.resolution_u = res
    cu.use_fill_caps = True
    sp = cu.splines.new('BEZIER')
    sp.bezier_points.add(len(pts) - 1)
    for bp, p in zip(sp.bezier_points, pts):
        bp.co = p
        bp.handle_left_type = bp.handle_right_type = 'AUTO'
    ob = bpy.data.objects.new(name, cu)
    bpy.context.scene.collection.objects.link(ob)
    if material:
        cu.materials.append(material)
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(ob.evaluated_get(dg))
    bpy.data.objects.remove(ob)
    out = _obj(name, me, None, parent)
    if material and not me.materials:
        me.materials.append(material)
    finish(out, 60, recalc=False)
    return out


def boolean(target, cutter, op='DIFFERENCE'):
    mod = target.modifiers.new('bool', 'BOOLEAN')
    mod.operation = op
    mod.object = cutter
    mod.solver = 'EXACT'
    bpy.context.view_layer.objects.active = target
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(target.evaluated_get(dg))
    target.modifiers.clear()
    old = target.data
    target.data = me
    bpy.data.meshes.remove(old)
    bpy.data.objects.remove(cutter)
    finish(target, 50)
    return target


def join(objs, name):
    """Join meshes (keeping materials) into the first object."""
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.join()
    objs[0].name = name
    objs[0].data.name = name
    return objs[0]


def apply_transform(ob):
    me = ob.data
    me.transform(ob.matrix_basis)
    ob.matrix_basis = Matrix.Identity(4)


# ---------------------------------------------------------------- ambient occlusion → colour attribute
def bake_ao(roots, distance=0.6, samples=48, skip=()):
    """Bakes ambient occlusion into an 'AO' colour attribute (exported as COLOR_0), one piece of equipment at
    a time so the pieces don't shadow each other. Glass and printed parts neither get AO nor cast it."""
    sc = bpy.context.scene
    sc.cycles.samples = samples
    sc.render.bake.target = 'VERTEX_COLORS'
    sc.world = sc.world or bpy.data.worlds.new('w')
    sc.world.light_settings.distance = distance
    allm = [o for o in sc.objects if o.type == 'MESH']
    is_skip = lambda o: not o.data.materials or o.data.materials[0].name in skip
    for r in roots:
        group = [o for o in r.children_recursive if o.type == 'MESH']
        for o in allm:
            o.hide_render = (o not in group) or is_skip(o)
        for o in group:
            if is_skip(o):
                continue
            if 'AO' not in o.data.color_attributes:
                o.data.color_attributes.new('AO', 'BYTE_COLOR', 'CORNER')
            o.data.color_attributes.active_color = o.data.color_attributes['AO']
            bpy.ops.object.select_all(action='DESELECT')
            o.select_set(True)
            bpy.context.view_layer.objects.active = o
            bpy.ops.object.bake(type='AO')
            ca = o.data.color_attributes['AO']
            for d in ca.data:
                v = 0.35 + 0.65 * d.color[0]
                d.color = (v, v, v, 1)
    for o in allm:
        o.hide_render = False
