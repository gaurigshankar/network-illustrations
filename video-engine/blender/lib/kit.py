# Shared 3D kit for Hop by Bit. Blender 4.0.2 only. Plan: docs/40-blender-3d-plan-t080.md
import bpy, math, json, os
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from bpy_extras.object_utils import world_to_camera_view
assert bpy.app.version == (4, 0, 2), 'made for Blender 4.0.2'
B = {k: v for k, v in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../config/brand-colors.json'))).items() if k != 'note'}
BG, SURFACE, IDLE, GREY, GREY2, MUTED, STEEL, INK = (B[k] for k in ('background', 'surface', 'idle', 'grey', 'grey_light', 'muted', 'steel', 'ink'))
CYAN, VIOLET, PINK, TEAL, GOLD, GREEN = (B[k] for k in ('cyan', 'violet', 'pink', 'teal', 'gold', 'green'))

def lin(h):
    if h not in B.values(): raise SystemExit(f'{h} is not a brand colour (config/brand-colors.json)')
    f = lambda c: c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4
    return tuple(f(int(h[i:i + 2], 16) / 255) for i in (1, 3, 5)) + (1,)

def new_scene(samples, percent, ssr=False):
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; r = sc.render
    r.engine = 'BLENDER_EEVEE'; r.resolution_x, r.resolution_y, r.resolution_percentage, r.fps = 1080, 1920, percent, 30
    r.image_settings.file_format, r.image_settings.color_mode, r.image_settings.color_depth = 'PNG', 'RGB', '8'
    r.threads_mode, r.threads, r.dither_intensity = 'FIXED', 6, 1.0
    sc.view_settings.view_transform = 'Standard'; sc.frame_start, sc.frame_end = 0, 1100
    e = sc.eevee; e.taa_render_samples = samples; e.use_bloom = True; e.bloom_threshold, e.bloom_intensity = 1.0, .06
    e.use_gtao = True; e.gtao_distance = 3; e.use_ssr = ssr; e.shadow_cascade_size = '2048'; e.use_soft_shadows = True
    w = bpy.data.worlds.new('World'); sc.world = w; w.use_nodes = True; b = w.node_tree.nodes['Background']; b.inputs[0].default_value = lin(BG); b.inputs[1].default_value = 1
    return sc

def mat(name, color, emit=0, rough=.6, metal=0, haze=None):
    """haze=(near, far): fades into the sky with distance, so the city has depth and no visible edge."""
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = lin(color); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal; b.inputs['Specular IOR Level'].default_value = .5 if rough < .5 else .1
    if emit: b.inputs['Emission Color'].default_value = lin(color); b.inputs['Emission Strength'].default_value = emit
    if haze:
        cam, rng, sky, mix = (nt.nodes.new(k) for k in ('ShaderNodeCameraData', 'ShaderNodeMapRange', 'ShaderNodeEmission', 'ShaderNodeMixShader'))
        rng.inputs['From Min'].default_value, rng.inputs['From Max'].default_value = haze; sky.inputs['Color'].default_value = lin(BG)
        nt.links.new(cam.outputs['View Distance'], rng.inputs['Value']); nt.links.new(rng.outputs['Result'], mix.inputs[0])
        nt.links.new(b.outputs[0], mix.inputs[1]); nt.links.new(sky.outputs[0], mix.inputs[2]); nt.links.new(mix.outputs[0], nt.nodes['Material Output'].inputs['Surface'])
    return m

def _obj(name, me, m, loc=(0, 0, 0)):
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); o.location = loc; me.materials.append(m); return o

def box(name, loc, dim, m, bev=.12, rot=None, seg=2):
    x, y, z = [d / 2 for d in dim]; me = bpy.data.meshes.new(name)
    me.from_pydata([(a * x, b * y, c * z) for a in (-1, 1) for b in (-1, 1) for c in (-1, 1)], [], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)])
    o = _obj(name, me, m, loc)
    if bev: b = o.modifiers.new('Bevel', 'BEVEL'); b.width, b.segments = bev, seg
    if rot: o.rotation_euler = rot
    return o

def _bm(name, m, loc, make, smooth=True):
    import bmesh
    bm = bmesh.new(); make(bmesh, bm); me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    if smooth: me.polygons.foreach_set('use_smooth', [len(p.vertices) <= 4 for p in me.polygons])
    return _obj(name, me, m, loc)

def ball(name, loc, r, m): return _bm(name, m, loc, lambda bmesh, bm: bmesh.ops.create_uvsphere(bm, u_segments=32, v_segments=16, radius=r))
def cyl(name, a, b, r, m, r2=None, seg=40):
    a, b = Vector(a), Vector(b); o = _bm(name, m, (a + b) / 2, lambda bmesh, bm: bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r if r2 is None else r2, depth=(b - a).length))
    o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = (b - a).to_track_quat('Z', 'Y'); return o

def line(name, pts, r, m):
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_factor_mapping_end = 'SPLINE'; cu.use_fill_caps = True
    s = cu.splines.new('POLY'); s.points.add(len(pts) - 1)
    for p, q in zip(s.points, pts): p.co = (*q, 1)
    o = bpy.data.objects.new(name, cu); bpy.context.scene.collection.objects.link(o); cu.materials.append(m); return o

def ring(name, loc, R, r, m, axis='Y'):
    pts = [(R * math.cos(a), 0, R * math.sin(a)) if axis == 'Y' else (R * math.cos(a), R * math.sin(a), 0) for a in [k * math.tau / 48 for k in range(49)]]
    o = line(name, pts, r, m); o.location = loc; return o

# lamps are always white: a tinted lamp shifts every brand colour
def light(name, kind, loc, energy, size=10, at=(0, 0, 0)):
    l = bpy.data.lights.new(name, kind); l.energy, l.color = energy, (1, 1, 1); o = bpy.data.objects.new(name, l); bpy.context.scene.collection.objects.link(o)
    o.location = loc; o.rotation_euler = (Vector(at) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    if kind == 'AREA': l.size = size
    return o

def camera(keys, lens=None, ortho=None):
    """keys: [(frame, position, look-at)]"""
    sc = bpy.context.scene; c = bpy.data.cameras.new('cam'); o = bpy.data.objects.new('cam', c); sc.collection.objects.link(o); sc.camera = o; c.sensor_fit = 'VERTICAL'; c.sensor_height = 36; c.clip_end = 1000
    if ortho: c.type, c.ortho_scale = 'ORTHO', ortho
    else: c.lens = lens
    t = bpy.data.objects.new('aim', None); sc.collection.objects.link(t); k = o.constraints.new('TRACK_TO'); k.target, k.track_axis, k.up_axis = t, 'TRACK_NEGATIVE_Z', 'UP_Y'
    for f, p, a in keys: o.location, t.location = p, a; o.keyframe_insert('location', frame=f); t.keyframe_insert('location', frame=f)
    return o

def key(owner, path, pairs, mode='LINEAR'):
    for f, v in pairs: setattr(owner, path, v); owner.keyframe_insert(path, frame=f)
    for fc in (owner.animation_data.action.fcurves):
        if fc.data_path == path:
            for kp in fc.keyframe_points: kp.interpolation = mode

def pixel(p):
    sc = bpy.context.scene; v = world_to_camera_view(sc, sc.camera, Vector(p)); return [round(v.x * 1080, 1), round((1 - v.y) * 1920, 1), v.z > 0]

def tree(o):
    dg = bpy.context.evaluated_depsgraph_get(); ev = o.evaluated_get(dg); me = ev.to_mesh(); t = BVHTree.FromPolygons([o.matrix_world @ v.co for v in me.vertices], [p.vertices[:] for p in me.polygons]); ev.to_mesh_clear(); return t

def empty(name, loc=(0, 0, 0), parent=None):
    o = bpy.data.objects.new(name, None); bpy.context.scene.collection.objects.link(o); o.location = loc; o.parent = parent; return o

def show(o, a, b=None):
    """visible from frame a (to b)"""
    key(o, 'hide_render', [(-60, True), (math.ceil(a), False)] + ([(math.ceil(b), True)] if b else []), 'CONSTANT')

def glow(m, pairs):
    e = m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength']
    for f, v in pairs: e.default_value = v; e.keyframe_insert('default_value', frame=f)

def reach(o, fixed, axis, pairs):
    """a rod whose one end stays at `fixed` while the other moves: pairs of (frame, moving end) along `axis` (0 x, 2 z)"""
    L = o.dimensions[2] or 1; L = max(v.co.z for v in o.data.vertices) - min(v.co.z for v in o.data.vertices); loc = list(o.location); P, S = [], []
    for f, e in pairs: q = list(loc); q[axis] = (fixed + e) / 2; P.append((f, q)); S.append((f, (1, 1, abs(fixed - e) / L)))
    key(o, 'location', P, 'BEZIER'); key(o, 'scale', S, 'BEZIER')
