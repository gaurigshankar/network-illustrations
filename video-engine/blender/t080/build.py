# 3D version of T080 (RAKE receiver). One shot per run.
# blender -b --factory-startup --python-exit-code 3 -P blender/t080/build.py -- <s1..s5> <samples> <percent> <frames: 40,66 or 0-153> <output folder>
# Times are seconds in the finished video (words.json); frame = seconds x 30.
import sys, os, math, random, time, json
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from kit import *
SHOT, SAMP, PCT, FR, OUT = sys.argv[sys.argv.index('--') + 1:]
FR = list(range(int(FR.split('-')[0]), int(FR.split('-')[1]) + 1)) if '-' in FR else [int(x) for x in FR.split(',')]
sc = new_scene(int(SAMP), int(PCT), ssr=SHOT in ('s2', 's3', 's4')); FPS = 30; KEY = {}; os.makedirs(OUT, exist_ok=True)

def city(send, tick=None):
    TX, RX = Vector((-9, 16, 15.6)), Vector((2, -14, 4.2)); ARRIVE = [send + d for d in (1.85, 2.35, 2.95)]; HZ = (75, 170)
    bld, ref = [mat(f'building{k}', c, .45, rough=.9, haze=HZ) for k, c in enumerate((SURFACE, SURFACE, IDLE))], mat('reflector', IDLE, .55, rough=.8, haze=HZ)
    roof, win, dim = mat('roof', SURFACE, .5, rough=.9, haze=HZ), mat('window', GREY2, .5, haze=HZ), mat('window_dim', GREY, .3, haze=HZ)
    steel, road = mat('steel', STEEL, metal=.3, rough=.35), mat('road', GREY, .3, haze=HZ)
    box('ground', (0, 60, -.25), (420, 420, .5), mat('ground', BG, .6, rough=.9, haze=HZ), 0); solid = []
    def bounce(wall):
        im = TX.copy(); im.x = 2 * wall - TX.x; den = RX.x - im.x; assert abs(den) > 1e-9; k = (wall - im.x) / den; assert 0 < k < 1 and (TX.x - wall) * (RX.x - wall) > 0; return im.lerp(RX, k)
    V = (RX - TX).length / 1.85                              # one speed; walls are placed so that each echo lands on its word
    def wall_for(t, side): return (TX.x + RX.x + side * math.sqrt((V * t) ** 2 - (RX.y - TX.y) ** 2 - (RX.z - TX.z) ** 2)) / 2
    WE, WW = wall_for(2.35, 1), wall_for(2.95, -1); P1, P2 = bounce(WE), bounce(WW); routes = [[TX, RX], [TX, P1, RX], [TX, P2, RX]]; COL = [CYAN, VIOLET, PINK]
    walls = [box('refl_E', (WE + 2.5, P1.y, 7.5), (5, 11, 15), ref), box('refl_W', (WW - 2.5, P2.y, 8), (5, 11, 16), ref)]; site = box('site', (TX.x, TX.y, 5), (6.4, 6.4, 10), bld[1]); solid += walls + [site]
    def near(x, y, w): return any(abs(a.lerp(b, i / 60).x - x) < w and abs(a.lerp(b, i / 60).y - y) < w for q in routes for a, b in zip(q, q[1:]) for i in range(61))
    random.seed(80); n = 0
    for x in range(-74, 79, 8):
        for y in range(-52, 125, 8):
            if any(abs(x - w.location.x) < 6.6 and abs(y - w.location.y) < 9.5 for w in walls) or near(x, y, 4.6): continue
            front = y < -14; h = random.uniform(1.6, 3.2) if front else random.uniform(3.5, 10) + max(0, y - 40) * .08
            if abs(x - RX.x) < 7 and -34 < y < -10: continue          # open square, so nothing hides the phone
            o = box(f'building_{n}', (x, y, h / 2), (5.6, 5.6, h), random.choice(bld)); solid.append(o); n += 1
            if random.random() < .6: box(f'unit_{n}', (x + random.uniform(-1.4, 1.4), y + random.uniform(-1.4, 1.4), h + .35), (1.5, 1.2, .8), roof, .05)
            for lv in range(int((h - .8) / 1.5)):
                for cx in (-1.8, -.6, .6, 1.8):
                    if y < 75 and random.random() < .5: box('win', (x + cx, y - 2.82, 1 + lv * 1.5), (.62, .05, .72), win if random.random() < .42 else dim, 0)
    for w in walls:                                          # reflecting walls: rows of glass bands, so they read as tall offices
        for lv in range(8): box('band', (w.location.x, w.location.y - 5.52, 1.4 + lv * 1.7), (4, .05, .7), dim, 0)
    for k in range(-9, 16): box('dash', (RX.x - 6.8, k * 4 - 14, .03), (.16, 1.8, .04), road, 0)
    # Node B: lattice mast, three panels
    for a in range(3): t = a * math.tau / 3 + .5; cyl(f'leg{a}', (TX.x + 1.1 * math.cos(t), TX.y + 1.1 * math.sin(t), 10), (TX.x + .25 * math.cos(t), TX.y + .25 * math.sin(t), 17), .11, steel)
    for z in (11.2, 12.6, 14): r = 1.1 - (z - 10) * .121; line('brace', [(TX.x + r * math.cos(a * math.tau / 3 + .5), TX.y + r * math.sin(a * math.tau / 3 + .5), z) for a in (0, 1, 2, 3)], .06, steel)
    for a in range(3): t = a * math.tau / 3 - math.pi / 2; box(f'panel{a}', (TX.x + 1.25 * math.cos(t), TX.y + 1.25 * math.sin(t), 15.6), (.75, .3, 3), mat(f'panel{a}', CYAN, .5), .1, (0, 0, t + math.pi / 2))
    # phone: large on purpose, leaning back towards the camera
    rot = (math.radians(-28), 0, math.radians(5)); body = box('phone', RX, (3.9, .42, 7.4), mat('body', MUTED, metal=.2, rough=.3), .35, rot, 5)
    sm = mat('screen', SURFACE, .9); scr = box('screen', (0, -.23, 0), (3.4, .05, 6.7), sm, .02); scr.parent = body
    for k in range(4): b = box('bar', (-.9 + k * .6, -.29, -.6 + k * .22), (.38, .05, .7 + k * .44), mat(f'bar{k}', GREEN, 1.1), .02); b.parent = body
    glow = sm.node_tree.nodes['Principled BSDF'].inputs['Emission Strength']
    for i, q in enumerate(routes):
        L = [0]
        for a, b in zip(q, q[1:]): L.append(L[-1] + (b - a).length)
        f = [(send + d / V) * FPS for d in L]; assert abs(f[-1] - ARRIVE[i] * FPS) < .01
        cu = line(f'path{i}', q, .1, mat(f'path_m{i}', COL[i], .9)).data; key(cu, 'bevel_factor_end', [(f[0], 0), (f[-1], 1)])
        p = ball(f'pulse{i}', q[0], .85, mat(f'pulse_m{i}', COL[i], .9)); key(p, 'location', list(zip(f, q))); key(p, 'hide_render', [(-30, True), (math.ceil(f[0]), False), (math.ceil(f[-1]) + 1, True)], 'CONSTANT')
        fa = f[-1]
        for fr, v in ((fa - 1, .9), (fa + 2, 2.6), (fa + 9, .9)): glow.default_value = v; glow.keyframe_insert('default_value', frame=fr)
    print('ARRIVE', [round(a, 2) for a in ARRIVE], 'walls', round(WE, 1), round(WW, 1), 'buildings', n)
    # the whole pulse must fit past every building; only the bounce wall may be touched, at the bounce
    sc.frame_set(0); T = {o.name: tree(o) for o in solid}; own = {1: 'refl_E', 2: 'refl_W'}; RAD = .85
    for i, q in enumerate(routes):
        for a, b in zip(q, q[1:]):
            ln = (b - a).length; d = (b - a).normalized(); end = a if a is TX else b
            for nm, t in T.items():
                if t.ray_cast(a + d * .05, d, ln - .1)[0] is not None: raise SystemExit(f'path {i} goes through {nm}')
                loc, nor, _, _ = t.find_nearest(end)
                if (end - loc).dot(nor) <= 0: raise SystemExit(f'path {i} ends inside {nm}')
                reach = (RAD + .1) / max(abs(d.x), 1e-6) + .2
                for k in range(math.ceil(ln / .2) + 1):
                    pt = a + d * min(ln, k * .2)
                    if t.find_nearest(pt)[3] < RAD + .1 and not (nm == own.get(i) and (pt - q[1]).length <= reach): raise SystemExit(f'path {i}: pulse touches {nm}')
    for nm, P, nx in (('refl_E', P1, -1), ('refl_W', P2, 1)): _, nor, _, dist = T[nm].find_nearest(P); assert dist < .01 and nor.x * nx > .999, nm
    print('PATHS clear', len(T))
    light('key', 'SUN', (-30, -50, 60), 1.7); light('rim', 'AREA', (-30, 70, 45), 9000, 40, (0, 0, 0)); light('fill', 'AREA', (10, -40, 30), 5000, 30, RX)
    KEY.update(node_b=TX, phone=RX, bounce_1=P1, bounce_2=P2); return TX, RX, body

def studio(rows=True):
    sc.eevee.ssr_quality = .5; f = mat('floor', BG, .75, rough=.22); box('floor', (0, 0, -.25), (200, 200, .5), f, 0); box('wall', (0, 14, 20), (200, .5, 60), mat('wall', BG, .8, rough=.9), 0)
    for o in (light('key', 'AREA', (-9, -14, 18), 3200, 10, (0, 0, 3)), light('rim', 'AREA', (14, -4, 14), 1100, 9, (0, 0, 3)), light('back', 'POINT', (-7, 7, 9), 300), light('back2', 'POINT', (8, 7, 7), 300)):
        o.data.specular_factor = .15                         # no lamp glare on the shiny floor
        if o.data.type == 'POINT': o.data.shadow_soft_size = 4; o.data.use_shadow = False

if SHOT == 's1':
    city(.35); camera([(0, (16, -64, 50), (-6, -1, 3.5)), (153, (9, -60, 44), (-6, -1, 3.5))], lens=29); SAFE = range(0, 154)
elif SHOT == 's5':
    TX, RX, body = city(27.85)
    t = line('tick', [(-1.15, 0, .1), (-.3, 0, -.85), (1.35, 0, 1.15)], .27, mat('tick', GREEN, 1.3)); t.location = RX + Vector((0, 0, 6.6)); key(t, 'scale', [(918, (.001,) * 3), (924, (1.1,) * 3), (928, (1,) * 3)])
    camera([(880, (9, -60, 44), (-6, -1, 3.5)), (922, (5, -55, 33), (.2, -10, 6.4)), (1100, (4.4, -54, 32.2), (.2, -10, 6.4))], lens=27.5); KEY.clear(); KEY.update(node_b=TX, phone=RX, tick=RX + Vector((0, 0, 6.6))); SAFE = range(924, 1101)
elif SHOT == 's2':
    studio(); F = lambda t: t * FPS; X = [-4.5 + 9 * d for d in (0, 1 / 3, 2 / 3, 1)]; H = [6.6 * a for a in (1, .708, .501, .355)]
    rail = line('rail', [(-5.7, 0, .12), (6.1, 0, .12)], .1, mat('rail', INK, .9)); key(rail.data, 'bevel_factor_end', [(F(5.2), 0), (F(6.4), 1)]); show(cyl('arrow', (6.05, 0, .12), (6.75, 0, .12), .32, mat('arrow', INK, .9), .001), F(6.4))
    for i, (x, h) in enumerate(zip(X, H)):
        b = cyl(f'base{i}', (x, 0, 0), (x, 0, .3), 1.0, mat(f'base{i}', GREY2, metal=.25, rough=.35)); t = 5.3 + i * .15; show(b, F(t)); key(b, 'scale', [(F(t), (.01, .01, 1)), (F(t + .35), (1, 1, 1))], 'BEZIER')
        m = mat(f'col{i}', (CYAN, VIOLET, PINK, TEAL)[i], .5, rough=.25); c = box(f'col{i}', (x, 0, 0), (1.35, 1.35, h), m, .16, seg=4); t = 5.8 + i * .55      # rises out of the floor, so its final height is exact
        show(c, F(t)); key(c, 'location', [(F(t), (x, 0, -h / 2 - .1)), (F(t + .6), (x, 0, .3 + h / 2))], 'BEZIER'); glow(m, [(F(9.0), .5), (F(9.4), .35 if i < 3 else .7)])
        KEY[f'top{i}'] = (x, 0, h + .3); KEY[f'foot{i}'] = (x, -1.3, 0)
    a, b = math.radians(16), math.radians(13); at = Vector((.45, 0, 2.6)); pos = lambda a: at + Vector((-60 * math.sin(a) * math.cos(b), -60 * math.cos(a) * math.cos(b), 60 * math.sin(b)))
    cam = camera([(154, pos(a + .07), at), (436, pos(a - .03), at)], ortho=27.8); key(cam.data, 'ortho_scale', [(154, 27.8), (436, 26.8)]); SAFE = range(154, 437)
elif SHOT in ('s3', 's4'):
    studio(); F = lambda t: t * FPS; C = [CYAN, VIOLET, PINK, TEAL]; A = [1, .8, .6, .45, .3]; st, dk = mat('steel_s', GREY2, metal=.25, rough=.32), mat('dark', GREY, metal=.25, rough=.4)
    if SHOT == 's3':
        X = [-4.8 + 9.6 * k / 4 for k in range(5)]; Z = [.9 + 4.4 * a for a in A]; line('rail', [(-6.1, 0, .12), (6.3, 0, .12)], .1, mat('rail', INK, .9)); cyl('arrow', (6.25, 0, .12), (6.95, 0, .12), .32, mat('arrow', INK, .9), .001); top = 8.6; mid = (X[0] + X[3]) / 2
        # the rake hangs just in front of the signals, shifted a little so the rings look centred on them
        rake = empty('rake', (0, -.85, 0)); key(rake, 'location', [(F(15.95), (-.13, -.85, 14)), (F(16.9), (-.13, -.85, 0))], 'BEZIER')
        for o in (box('head', (mid, 0, top + .3), (X[3] - X[0] + 2.4, .9, .95), st, .2, seg=4), cyl('handle', (mid, 0, top + .7), (mid, 2.0, top + 2.1), .33, dk)): o.parent = rake; show(o, F(15.95))
        for i, (x, z) in enumerate(zip(X, Z)):
            m = mat(f'sig{i}', C[i] if i < 4 else MUTED, .6); g = empty(f'g{i}'); t = 14.62 + i * .26       # five signals come up out of the floor, one after another
            for o in (cyl(f'stem{i}', (x, 0, -.4), (x, 0, z), .13, m), ball(f'sig{i}', (x, 0, z), .72, m)): o.parent = g; show(o, F(t))
            key(g, 'location', [(F(t), (0, 0, -z - 1)), (F(t + .5), (0, 0, 0))], 'BEZIER')
            if i == 4:                                                # the one that gets no finger goes dark
                glow(m, [(F(20.3), .6), (F(20.9), .1)]); bc = m.node_tree.nodes['Principled BSDF'].inputs['Base Color']
                for f, c in ((F(20.3), MUTED), (F(20.9), GREY)): bc.default_value = lin(c); bc.keyframe_insert('default_value', frame=f)
            else:                                                     # finger: folded, opens at "fingers", locks at "strongest"
                hang, a, b = top - 1.35, F(17.19), F(20.2) + i * 3; tn = cyl(f'tine{i}', (x, 0, z + .98), (x, 0, top), .2, st); cf = ring(f'cuff{i}', (x, 0, z), .98, .15, st)
                key(cf, 'scale', [(a, (.3,) * 3), (a + 14, (1,) * 3)], 'BEZIER'); key(cf, 'location', [(a, (x, 0, top - .45)), (a + 14, (x, 0, hang)), (b, (x, 0, hang)), (b + 13, (x, 0, z + .16))], 'BEZIER')
                reach(tn, top, 2, [(a, top - .15), (a + 14, hang + .98), (b, hang + .98), (b + 13, z + 1.14)])
                for o in (tn, cf): o.parent = rake; show(o, F(15.95))
                KEY[f'tine{i}'] = (x, -1.35, top + .3)
            KEY[f'foot{i}'] = (x, -1, 0)
        camera([(437, (-7.6, -34.5, 10), (-.05, 0, 4.0)), (668, (-5.6, -32.6, 9.3), (-.05, 0, 4.0))], lens=41.5); SAFE = range(437, 669)
    else:
        W = [a * a for a in A[:4]]; Y = [8.9, 6.4, 3.9, 1.4]; xh, xm = -5.4, -.4; ANG = [35, -80, 125, -150]; CODE = [1, -1, -1, 1, -1, 1, 1]
        box('head', (xh, 0, 5.2), (.95, .9, 9.4), st, .2, seg=4); wh = mat('pointer', INK, 1.0)
        z0, x = .35, 4.1; box('plinth', (x, 0, .16), (2.9, 2.6, .32), dk, .1)
        for i, (a, w, z) in enumerate(zip(A, W, Y)):
            m = mat(f'd{i}', C[i], .5, rough=.3); xs = xm - (3 - i) * .72            # different delays at first; all wait for the latest one
            mv = [(F(23.35), xs), (F(24.1), xm)]; tn = cyl(f'tine{i}', (xh + .4, 0, z), (xm - 1.16, 0, z), .2, st); reach(tn, xh + .4, 0, [(f, v - 1.16) for f, v in mv])
            cf = ring(f'cuff{i}', (xm, 0, z), 1.16, .07, dk); key(cf, 'location', [(f, (v, 0, z)) for f, v in mv], 'BEZIER')
            hub = empty(f'hub{i}', (xm, 0, z)); key(hub, 'location', [(f, (v, 0, z)) for f, v in mv], 'BEZIER'); key(hub, 'scale', [(F(22.85), (.001,) * 3), (F(23.25), (a,) * 3), (F(24.85), (a,) * 3), (F(25.25), (w,) * 3)], 'BEZIER')
            hub.rotation_euler = (0, math.radians(ANG[i]), 0); hub.keyframe_insert('rotation_euler', frame=F(24.3)); hub.rotation_euler = (0, 0, 0); hub.keyframe_insert('rotation_euler', frame=F(24.8))
            for o in (cyl(f'disc{i}', (0, .22, 0), (0, -.22, 0), 1.05, m), cyl(f'ptr{i}', (0, -.36, 0), (0, -.36, .92), .1, wh, .03)): o.parent = hub; show(o, F(22.85))
            for k, c in enumerate(CODE):                              # chips: multiply by the code (all turn the same way), then add up into one symbol
                x0 = xs + (k - 3) * .3; o = box(f'chip{i}_{k}', (x0, 0, z), (.2, .2, .42 * a + .1), m, .03); show(o, 0, F(23.2)); d = .34 * a
                key(o, 'location', [(F(22.45), (x0, 0, z + c * d)), (F(22.8), (x0, 0, z + d)), (F(23.2), (xs, 0, z))], 'BEZIER')
            h = 3.3 * w; b = box(f'sum{i}', (x, 0, z0 + h / 2), (2.1, 1.8, h - .04), mat(f's{i}', C[i], .5, rough=.3), min(.07, h * .15), seg=3); t = F(25.3) + i * 3; show(b, t)
            key(b, 'location', [(t, (xm, -.6, z)), (t + 14, (x, 0, z0 + h / 2))], 'BEZIER'); key(b, 'scale', [(t, (.12,) * 3), (t + 14, (1,) * 3)], 'BEZIER'); z0 += h
            KEY[f'tine{i}'] = (xh + 1.25, 0, z)
        KEY['sum_top'] = (x, 0, z0); camera([(669, (-5.6, -36, 9.4), (-.4, 0, 4.3)), (879, (-4.2, -34.6, 8.8), (-.4, 0, 4.3))], lens=47); SAFE = range(669, 880)
anchors = {}; bad = ''
for f in sorted(set(FR) | set(SAFE)):
    sc.frame_set(f); bpy.context.view_layer.update(); anchors[f] = {k: pixel(p) for k, p in KEY.items()}
    if f in SAFE:
        for k, (x, y, front) in anchors[f].items():
            if not (front and 90 <= x <= 990 and 400 <= y <= 1300): bad = bad or f'UNSAFE frame {f}: {k} at {x},{y}'
print(bad or 'SAFE ok')
if os.environ.get('SHAPES'):                                 # the same picture as plain triangles, for the three.js comparison
    sc.frame_set(FR[0]); dg = bpy.context.evaluated_depsgraph_get(); L = []
    for o in sc.objects:
        if o.type not in ('MESH', 'CURVE') or o.hide_render: continue
        ev = o.evaluated_get(dg); me = ev.to_mesh(); me.calc_loop_triangles(); b = o.data.materials[0].node_tree.nodes['Principled BSDF'].inputs; M = o.matrix_world
        L.append(dict(c=list(b['Base Color'].default_value)[:3], e=b['Emission Strength'].default_value if any(list(b['Emission Color'].default_value)[:3]) else 0, r=b['Roughness'].default_value, p=[round(x, 3) for t in me.loop_triangles for v in t.vertices for x in M @ me.vertices[v].co])); ev.to_mesh_clear()
    cm = sc.camera; json.dump(dict(objs=L, cam=[list(r) for r in cm.evaluated_get(dg).matrix_world], fov=math.degrees(2 * math.atan(18 / cm.data.lens))), open(os.environ['SHAPES'], 'w'))
json.dump(anchors, open(f'{OUT}/anchors.json', 'w'))
for f in FR:
    sc.frame_set(f); p = f'{OUT}/f{f:04d}.png'; sc.render.filepath = p[:-4] + '.part.png'; t = time.time(); bpy.ops.render.render(write_still=True); os.replace(p[:-4] + '.part.png', p); print('TIME', SHOT, f, round(time.time() - t, 2), flush=True)
