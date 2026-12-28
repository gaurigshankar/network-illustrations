# Look test for the 3D version of T080, opening shot. Plan: docs/40-blender-3d-plan-t080.md
# blender -b --factory-startup --python-exit-code 3 -P spikes/blender-t080/look_test.py -- <samples> <percent> <frames, comma separated> <output prefix>
import bpy, sys, math, random, time, json
from bpy_extras.object_utils import world_to_camera_view
assert bpy.app.version == (4, 0, 2), 'made for Blender 4.0.2 (bloom and the EEVEE settings changed in 4.2)'
FPS=30; SEND=.35; ARRIVE=[2.2,2.7,3.3]          # seconds, from words.json; frame = seconds x 30, first frame is 0
from mathutils import Vector
A=sys.argv[sys.argv.index('--')+1:]; SAMP,PCT,FR,OUT=int(A[0]),int(A[1]),[int(x) for x in A[2].split(',')],A[3]
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene
def lin(h):
    f=lambda c:(c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4); return tuple(f(int(h[i:i+2],16)/255) for i in(1,3,5))+(1,)
def mat(n,h,emit=0,rough=.6,metal=0):
    m=bpy.data.materials.new(n); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=lin(h); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    if emit: b.inputs['Emission Color'].default_value=lin(h); b.inputs['Emission Strength'].default_value=emit
    return m
OCC=[]                                       # every building and wall that can block a signal
def box(n,loc,dim,m,bev=.12):
    me=bpy.data.meshes.new(n); x,y,z=[d/2 for d in dim]; v=[(a*x,b*y,c*z) for a in(-1,1) for b in(-1,1) for c in(-1,1)]
    me.from_pydata(v,[],[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]); o=bpy.data.objects.new(n,me); sc.collection.objects.link(o); o.location=loc; me.materials.append(m)
    if m.name in('building','reflector'): OCC.append(o)
    if bev: b=o.modifiers.new('Bevel','BEVEL'); b.width=bev; b.segments=2
    return o
bld=mat('building','#1e2d4a'); ref=mat('reflector','#35507d',rough=.25); grd=mat('ground','#0b1220',rough=.35); win=mat('window','#fbbf24',2.0); steel=mat('steel','#94a3b8',metal=.8,rough=.35)
box('ground',(0,0,-.25),(120,120,.5),grd,0)
TX,RX=Vector((-9,16,15)),Vector((2,-14,1.6))
COL=['#38bdf8','#a78bfa','#f472b6']
def bounce(axis,wall):                       # image method: mirror TX in the wall, join to RX
    im=TX.copy(); im[axis]=2*wall-TX[axis]; den=RX[axis]-im[axis]; assert abs(den)>1e-9; k=(wall-im[axis])/den; assert 0<k<1 and (TX[axis]-wall)*(RX[axis]-wall)>0; return im.lerp(RX,k)
V=(RX-TX).length/(ARRIVE[0]-SEND)            # one speed for all; the wall positions are solved so each echo lands on its word
def wall_for(arrive,side):                   # x of a wall whose bounce path has exactly the wanted length
    want=V*(arrive-SEND); dx=math.sqrt(want**2-(RX.y-TX.y)**2-(RX.z-TX.z)**2); return (TX.x+RX.x+side*dx)/2
WE,WW=wall_for(ARRIVE[1],1),wall_for(ARRIVE[2],-1); P1,P2=bounce(0,WE),bounce(0,WW)
routes=[[TX,RX],[TX,P1,RX],[TX,P2,RX]]       # three paths, as in the approved 2D version; four would look like the test model
L=[sum((b-a).length for a,b in zip(q,q[1:])) for q in routes]; print('ARRIVE',[round(SEND+x/V,3) for x in L],'walls',round(WE,2),round(WW,2))
box('refl_E',(WE+2,P1.y,6.5),(4,9,13),ref); box('refl_W',(WW-2,P2.y,7),(4,9,14),ref)
def clear(x,y,w):
    for r in routes:
        for a,b in zip(r,r[1:]):
            for i in range(41):
                p=a.lerp(b,i/40)
                if abs(p.x-x)<w and abs(p.y-y)<w: return False
    return True
random.seed(80); n=0
for x in range(-34,35,8):
    for y in range(-36,45,8):
        if abs(x-WE-2)<6 and abs(y-P1.y)<8 or abs(x-WW+2)<6 and abs(y-P2.y)<8: continue
        if not clear(x,y,4.2) or (y<-28): continue
        h=random.uniform(3,11); box(f'b{n}',(x,y,h/2),(5.4,5.4,h),bld); n+=1
        for k in range(random.randint(2,5)): box(f'w{n}_{k}',(x+random.choice([-1.6,0,1.6]),y-2.72,random.uniform(1,h-.8)),(.7,.06,.5),win,0)
print('buildings',n)
box('site',(TX.x,TX.y,5),(6,6,10),bld); box('mast',(TX.x,TX.y,12.5),(.35,.35,5),steel,.05)
for k in range(3):
    a=k*2.094; box(f'ant{k}',(TX.x+.8*math.cos(a),TX.y+.8*math.sin(a),14.4),(.35,.35,2.2),mat(f'ant{k}','#38bdf8',1.5),.08)
ph=box('phone',(RX.x,RX.y,2.2),(1.9,.28,3.8),mat('body','#cbd5e1',metal=.6,rough=.3),.2); box('screen',(RX.x,RX.y-.17,2.2),(1.6,.04,3.3),mat('scr','#2dd4bf',1.6),0)
T0=SEND
for i,r in enumerate(routes):
    cu=bpy.data.curves.new(f'path{i}','CURVE'); cu.dimensions='3D'; cu.bevel_depth=.07; s=cu.splines.new('POLY'); s.points.add(len(r)-1)
    for p,q in zip(s.points,r): p.co=(*q,1)
    o=bpy.data.objects.new(f'path{i}',cu); sc.collection.objects.link(o); cu.materials.append(mat(f'pm{i}',COL[i],1.2)); cu.bevel_factor_mapping_end='SPLINE'
    cu.bevel_factor_end=0; cu.keyframe_insert('bevel_factor_end',frame=T0*FPS); cu.bevel_factor_end=1; cu.keyframe_insert('bevel_factor_end',frame=(T0+L[i]/V)*FPS)
    for fc in cu.animation_data.action.fcurves:
        for kp in fc.keyframe_points: kp.interpolation='CONSTANT' if fc.data_path=='hide_render' else 'LINEAR'
    me=bpy.data.meshes.new(f'pulse{i}'); import bmesh; bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=3,radius=.62); bm.to_mesh(me); bm.free(); b=bpy.data.objects.new(f'pulse{i}',me); sc.collection.objects.link(b); me.materials.append(mat(f'pu{i}',COL[i],1.2))
    d=0; b.location=r[0]; b.keyframe_insert('location',frame=T0*FPS)
    for a,c in zip(r,r[1:]): d+=(c-a).length; b.location=c; b.keyframe_insert('location',frame=(T0+d/V)*FPS)
    for fr,hid in((0,True),(math.ceil(T0*FPS),False),(math.ceil(ARRIVE[i]*FPS)+1,True)): b.hide_render=hid; b.keyframe_insert('hide_render',frame=fr)
    for fc in b.animation_data.action.fcurves:
        for kp in fc.keyframe_points: kp.interpolation='CONSTANT' if fc.data_path=='hide_render' else 'LINEAR'
w=bpy.data.worlds.new('W'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=lin('#0e1726'); w.node_tree.nodes['Background'].inputs[1].default_value=1.0
def light(n,t,loc,e,h,size=10,at=(0,0,0)):
    l=bpy.data.lights.new(n,t); l.energy=e; l.color=lin(h)[:3]; o=bpy.data.objects.new(n,l); sc.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(at)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
    if t=='AREA': l.size=size
    return o
light('key','SUN',(20,-30,40),2.2,'#a9c7ff'); light('rim','AREA',(-30,45,30),9000,'#38bdf8',25); light('warm','POINT',(RX.x,RX.y-4,6),500,'#fbbf24')
cam=bpy.data.cameras.new('cam'); co=bpy.data.objects.new('cam',cam); sc.collection.objects.link(co); sc.camera=co; cam.sensor_fit='VERTICAL'; cam.lens=29; cam.sensor_height=36
aim=Vector((-5,-1,3)); 
for f,p in((0,(15,-60,52)),(153,(8,-56,46))): co.location=p; co.rotation_euler=(aim-Vector(p)).to_track_quat('-Z','Y').to_euler(); co.keyframe_insert('location',frame=f); co.keyframe_insert('rotation_euler',frame=f)
r=sc.render; r.resolution_x,r.resolution_y,r.resolution_percentage=1080,1920,PCT; r.fps=30; r.image_settings.file_format='PNG'; sc.view_settings.view_transform='Standard'   # keeps brand colours; AgX turned the pulses white
r.threads_mode='FIXED'; r.threads=6
r.engine='BLENDER_EEVEE'; e=sc.eevee; e.taa_render_samples=SAMP; e.use_bloom=True; e.bloom_intensity=.06; e.bloom_threshold=1.0; e.use_gtao=True; e.gtao_distance=3; e.use_ssr=False; e.shadow_cascade_size='2048'
sc.frame_set(0); dg=bpy.context.evaluated_depsgraph_get()
from mathutils.bvhtree import BVHTree
def tree(o):                                 # the real shape in world space, rounded edges included
    ev=o.evaluated_get(dg); me=ev.to_mesh(); t=BVHTree.FromPolygons([o.matrix_world@v.co for v in me.vertices],[p.vertices[:] for p in me.polygons]); ev.to_mesh_clear(); return t
SOLID={o.name:tree(o) for o in OCC}; RAD=.62  # RAD = pulse radius
WALL={0:None,1:'refl_E',2:'refl_W'}
for i,q in enumerate(routes):
    for a,b in zip(q,q[1:]):
        ln=(b-a).length; d=(b-a).normalized()
        for n_,t in SOLID.items():
            own=n_==WALL[i]; hit=t.ray_cast(a+d*.05,d,ln-.1)
            if hit[0] is not None: raise SystemExit(f'path {i} goes through {n_}')
            loc,nor,_,_=t.find_nearest(a if a is TX else b)
            if ((TX if a is TX else RX)-loc).dot(nor)<=0: raise SystemExit(f'path {i} starts or ends inside {n_}')
            reach=(RAD+.1)/max(abs(d.x),1e-6)+.2      # how far from the bounce a pulse still touches its own wall
            for k in range(math.ceil(ln/.2)+1):       # points 0.2 apart; the extra 0.1 covers everything between two points
                pt=a+d*min(ln,k*.2); near=t.find_nearest(pt)[3]
                if near<RAD+.1 and not(own and (pt-q[1]).length<=reach): raise SystemExit(f'path {i}: pulse touches {n_}')
for n_,P,nx in(('refl_E',P1,-1),('refl_W',P2,1)):   # the bounce must be on the flat face that looks at the street
    loc,nor,_,dist=SOLID[n_].find_nearest(P); assert dist<.01 and nor.x*nx>.999, f'{n_}: bounce is not on the flat wall face'
print('PATHS clear for the whole pulse:',len(SOLID),'buildings')
KEY={'node_b':TX,'phone':RX,'bounce_1':P1,'bounce_2':P2}; anchors={}
def px(p): v=world_to_camera_view(sc,co,Vector(p)); return round(v.x*1080),round((1-v.y)*1920),v.z>0
for f in range(154):                     # key objects must stay between the title and the banner
    sc.frame_set(f); bpy.context.view_layer.update(); anchors[f]={k:px(p) for k,p in KEY.items()}
    for k,(x,y,front) in anchors[f].items():
        if not(front and 90<=x<=990 and 420<=y<=1290): raise SystemExit(f'frame {f}: {k} centre at {x},{y} is outside the picture area')
json.dump(anchors,open(OUT+'_anchors.json','w')); print('SAFE ok')
for f in FR:
    sc.frame_set(f); r.filepath=f'{OUT}_{f:04d}.png'; t=time.time(); bpy.ops.render.render(write_still=True); print('TIME',f,round(time.time()-t,2),flush=True)
