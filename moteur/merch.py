# Photos du merch : python merch.py mug|epee|peluche|pull <taille> <échantillons>   (Python 3.11, pip install bpy, à lancer dans ce dossier)
import bpy,bmesh,math,sys,random
from mathutils import Vector as V, noise
k,res,spp=sys.argv[1],int(sys.argv[2]),int(sys.argv[3])
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;C=bpy.context
def rgb(h):
    f=lambda v:((v/255+.055)/1.055)**2.4 if v>10 else v/255/12.92
    return (f(h>>16&255),f(h>>8&255),f(h&255),1)
def mat(n,col,rough=.5,bump=None,**kw):
    m=bpy.data.materials.new(n);m.use_nodes=True;N=m.node_tree.nodes;L=m.node_tree.links;b=N['Principled BSDF'];b.inputs['Base Color'].default_value=rgb(col);b.inputs['Roughness'].default_value=rough
    for a,v in kw.items():b.inputs[a.replace('_',' ')].default_value=v
    if bump:
        sc_,st=bump;t=N.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=sc_;t.inputs['Detail'].default_value=6;c=N.new('ShaderNodeTexCoord');L.new(c.outputs['Object'],t.inputs['Vector']);u=N.new('ShaderNodeBump');u.inputs['Strength'].default_value=st;u.inputs['Distance'].default_value=.01;L.new(t.outputs['Fac'],u.inputs['Height']);L.new(u.outputs['Normal'],b.inputs['Normal'])
    return m
def smooth(o,sub=0,bev=0,seg=4):
    if bev:x=o.modifiers.new('b','BEVEL');x.width=bev;x.segments=seg;x.limit_method='ANGLE'
    if sub:x=o.modifiers.new('s','SUBSURF');x.levels=x.render_levels=sub
    for p in o.data.polygons:p.use_smooth=True
    return o
def me(n,vs,fs,m):
    d=bpy.data.meshes.new(n);d.from_pydata(vs,[],fs);d.update();o=bpy.data.objects.new(n,d);C.collection.objects.link(o);d.materials.append(m);return o
def lathe(n,prof,m,seg=128):
    vs=[(r*math.cos(a*2*math.pi/seg),r*math.sin(a*2*math.pi/seg),z) for r,z in prof for a in range(seg)];fs=[(i*seg+a,i*seg+(a+1)%seg,(i+1)*seg+(a+1)%seg,(i+1)*seg+a) for i in range(len(prof)-1) for a in range(seg)];return smooth(me(n,vs,fs,m))
def box(n,c,s,m,bev=.05,sub=0,rot=(0,0,0)):
    bpy.ops.mesh.primitive_cube_add(size=1,location=c,rotation=rot);o=C.object;o.scale=s;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.data.materials.append(m);return smooth(o,sub,bev,6)
def tube(n,pts,r,m,cyc=False,sx=1):
    d=bpy.data.curves.new(n,'CURVE');d.dimensions='3D';d.bevel_depth=r;d.bevel_resolution=10;s=d.splines.new('BEZIER');s.bezier_points.add(len(pts)-1)
    for p,q in zip(s.bezier_points,pts):p.co=q;p.handle_left_type=p.handle_right_type='AUTO'
    s.use_cyclic_u=cyc;s.resolution_u=24;o=bpy.data.objects.new(n,d);d.materials.append(m);C.collection.objects.link(o);return o
def imgmat(col,rough,**kw):
    m=mat('logo',col,rough,**kw);N=m.node_tree.nodes;L=m.node_tree.links;t=N.new('ShaderNodeTexImage');t.image=bpy.data.images.load(bpy.path.abspath('//logo.png') if 0 else __import__('os').path.abspath('logo.png'));t.extension='CLIP';x=N.new('ShaderNodeMix');x.data_type='RGBA';x.inputs[6].default_value=rgb(col);L.new(t.outputs['Alpha'],x.inputs[0]);L.new(t.outputs['Color'],x.inputs[7]);L.new(x.outputs[2],N['Principled BSDF'].inputs['Base Color']);return m,t,N,L
# studio
bg=mat('bg',0xd9cdb6,.75);P=[(-6,0)];n=24
prof=[(-7,0),(2.2,0)]+[(2.2+2*math.sin(a*math.pi/2/n),2-2*math.cos(a*math.pi/2/n)) for a in range(1,n+1)]+[(4.2,9)]
o=me('cyc',[(x,y,z) for y,z in prof for x in(-12,12)],[(2*i,2*i+1,2*i+3,2*i+2) for i in range(len(prof)-1)],bg);smooth(o)
def area(loc,tgt,size,e,c):
    l=bpy.data.lights.new('l','AREA');l.size=size;l.energy=e;l.color=c;q=bpy.data.objects.new('l',l);q.location=loc;q.rotation_euler=(V(tgt)-V(loc)).to_track_quat('-Z','Y').to_euler();C.collection.objects.link(q)
def cam(loc,tgt,lens=70):
    c=bpy.data.cameras.new('c');c.lens=lens;q=bpy.data.objects.new('c',c);q.location=loc;q.rotation_euler=(V(tgt)-V(loc)).to_track_quat('-Z','Y').to_euler();C.collection.objects.link(q);sc.camera=q
area((-3.5,-2.5,4.5),(0,0,.7),2.2,330,(1,.93,.84));area((4,-1.5,2.5),(0,0,.8),2.5,90,(.8,.92,1));area((1.5,2.6,4),(0,0,1),1.2,130,(1,.85,.72))
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.75,.8,.85,1);w.node_tree.nodes['Background'].inputs[1].default_value=.28
if k=='mug':
    ext,t,N,L=imgmat(0x124650,.16,Coat_Weight=.6,Coat_Roughness=.05);cr=mat('in',0xf0e4cc,.18,Coat_Weight=.5);co=mat('rim',0xd94c2b,.18,Coat_Weight=.5)
    R=.62;H=1.45
    b=lathe('ext',[(0,.02),(.5,.02),(.52,0),(.56,0),(.585,.02),(R-.01,.08),(R,.16)]+[(R,.16+(H-.22)*i/20) for i in range(1,21)],ext)
    uv=b.data.uv_layers.new()
    for p in b.data.polygons:
        for li in p.loop_indices:
            c=b.data.vertices[b.data.loops[li].vertex_index].co;a=math.atan2(c.x,-c.y)-.0;uv.data[li].uv=(a*R/.95+.5+.12,(c.z-.24)/.95)
    lathe('rim',[(R,H-.06),(R,H-.02),(R-.012,H),(R-.03,H+.006),(R-.05,H-.004),(R-.057,H-.03)],co);lathe('int',[(R-.057,H-.03),(R-.06,H-.1),(R-.06,.2),(.45,.1),(0,.09)],cr)
    caf=lathe('caf',[(R-.061,H-.2),(R-.09,H-.206),(0,H-.206)],mat('cafe',0x2a1408,.06))
    h=tube('anse',[(R-.03,0,H-.3),(R+.2,0,H-.24),(R+.4,0,H-.5),(R+.36,0,.62),(R+.14,0,.36),(R-.03,0,.34)],.075,co)
    e=[]
    for o in (h,):o.rotation_euler=(0,0,math.radians(-18))
    cam((-.35,-6.2,2.9),(.13,0,.68),78)
if k=='epee':
    foam=mat('mousse',0xe9dcc0,.85,(60,.35));cor=mat('c',0xd84f2e,.8,(60,.3));gold=mat('or',0xc98a2b,.42,(30,.15),Metallic=.55);cu=mat('cuir',0x4a2a19,.6,(45,.5))
    G=bpy.data.objects.new('g',None);C.collection.objects.link(G);O=[]
    def lame(wi,th,le,z0,m,tip):
        pr=[];ns=60
        for i in range(ns+1):
            y=i/ns;yy=z0+le*y;u=max(0,(y-(1-tip))/tip);s=math.sqrt(max(0,1-u**2.2)) if u else 1;pr.append((yy,wi*(1-.12*y)*s+.002,th*(1-.25*y)*(s**.7)+.002))
        sec=[(math.copysign(abs(math.cos(a))**.8,math.cos(a)),math.copysign(abs(math.sin(a))**1.25,math.sin(a))) for a in [j*2*math.pi/40 for j in range(40)]]
        vs=[(sx*a,y,sz*b) for y,a,b in pr for sx,sz in sec];fs=[(i*40+j,i*40+(j+1)%40,(i+1)*40+(j+1)%40,(i+1)*40+j) for i in range(ns) for j in range(40)];return smooth(me('lame',vs,fs,m))
    O+=[lame(.165,.075,2.35,.1,foam,.16),lame(.05,.098,1.7,.1,cor,.12)]
    O.append(tube('garde',[(-.52,.16,0),(-.4,.06,0),(0,.02,0),(.4,.06,0),(.52,.16,0)],.075,gold));
    for x in(-.54,.54):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=.105,location=(x,.19,0),segments=48,ring_count=24);q=C.object;q.data.materials.append(gold);O.append(smooth(q))
    O.append(tube('fus',[(0,0,0),(0,-.3,0),(0,-.62,0)],.07,cu))
    hel=[(.074*math.cos(a*.9),-.05-a*.0168,.074*math.sin(a*.9)) for a in range(0,34)];O.append(tube('lac',hel,.0125,mat('lacet',0x2c170d,.55)))
    bpy.ops.mesh.primitive_uv_sphere_add(radius=.125,location=(0,-.72,0),segments=48,ring_count=24);q=C.object;q.data.materials.append(gold);O.append(smooth(q))
    for q in O:q.parent=G
    G.rotation_euler=(math.radians(2),0,math.radians(-42));G.location=(-.62,-.62,.13);cam((0,-2.6,6.4),(0,-.02,.05),76)
if k=='peluche':
    def fur(o,n,ln):
        C.view_layer.objects.active=o;o.modifiers.new('p','PARTICLE_SYSTEM');s=o.particle_systems[0].settings;s.type='HAIR';s.count=n;s.hair_length=ln;s.hair_step=3;s.child_type='INTERPOLATED';s.rendered_child_count=10;s.child_percent=1;s.roughness_1=.012;s.roughness_2=.02;s.roughness_endpoint=.012;s.brownian_factor=.012;s.root_radius=.35;s.tip_radius=.12;s.radius_scale=.008;s.clump_factor=.25
    cr=mat('fourrure',0xe9d8b6,.9,(40,.4),Sheen_Weight=.4);wh=mat('ventre',0xf6efe0,.9,(40,.4),Sheen_Weight=.4);te=mat('pied',0x1c5f6a,.9,(40,.4),Sheen_Weight=.4);co=mat('feutre',0xd84f2e,.95,(120,.6),Sheen_Weight=.5);bl=mat('oeil',0x0b0b0c,.08,Coat_Weight=1.);fil=mat('fil',0x8c3a22,.8)
    def soft(n,c,s,m,f=2600,rot=(0,0,0),b=.32):
        o=box(n,c,s,m,min(s)*b,2,rot);fur(o,f,.035);return o
    soft('corps',(0,0,.66),(.86,.56,.68),cr);soft('ventre',(0,-.16,.66),(.56,.32,.48),wh,1200)
    soft('tete',(0,-.02,1.42),(1.08,.8,.86),cr,4500,b=.3)
    for x in(-1,1):
        soft('jambe',(x*.23,-.02,.24),(.36,.42,.42),cr,1200);soft('pied',(x*.24,-.12,.11),(.4,.6,.22),te,1300,b=.42);soft('bras',(x*.53,-.06,.66),(.26,.32,.62),cr,1500,(0,x*-.22,0),.42);soft('main',(x*.6,-.07,.38),(.28,.34,.2),te,900,(0,x*-.22,0),.42)
        bpy.ops.mesh.primitive_uv_sphere_add(radius=.075,location=(x*.25,-.42,1.42),segments=48,ring_count=24);q=C.object;q.scale=(1,.55,1.15);q.data.materials.append(bl);smooth(q)
        bpy.ops.mesh.primitive_uv_sphere_add(radius=.085,location=(x*.41,-.405,1.24),segments=32,ring_count=16);q=C.object;q.scale=(1,.3,.7);q.data.materials.append(co);smooth(q)
    tube('bouche',[(-.07,-.445,1.27),(0,-.45,1.235),(.07,-.445,1.27)],.012,fil)
    box('nez',(0,-.44,1.33),(.11,.07,.07),mat('nez',0x5a3a24,.7),.03,1)
    cr_=[(.2,-.432,1.83),(.12,-.44,1.72),(.2,-.447,1.64),(.13,-.447,1.56)];tube('fissure',cr_,.022,co)
    for i in range(3):
        a,b=V(cr_[i]),V(cr_[i+1]);m_=(a+b)/2;d=(b-a).normalized();p=V((d.z,0,-d.x))*.05;tube('pt',[m_-p+V((0,-.01,0)),m_+V((0,-.03,0)),m_+p+V((0,-.01,0))],.008,fil)
    ec=[(.47*math.cos(a),-.03+.35*math.sin(a),1.015+.02*math.sin(3*a)) for a in [i*2*math.pi/14 for i in range(14)]];e=tube('echarpe',ec,.085,co,True)
    q=box('pan',(.27,-.4,.77),(.19,.05,.5),co,.02,2,(.12,.1,0))
    for i in range(6):tube('fr',[(.2+i*.031,-.43,.53),(.2+i*.032,-.44,.48),(.198+i*.034,-.435,.44)],.009,co)
    cam((-1.35,-6.1,2.0),(0,0,.93),70)
if k=='pull':
    # contour : demi-patron (x>=0), symétrique
    half=[(0,1.02),(.13,1.03),(.235,1.12),(.62,.98),(.8,.8),(1.27,-.32),(1.0,-.45),(.64,.36),(.66,.27),(.64,-.86),(0,-.86)]
    poly=half+[(-x,y) for x,y in half[::-1] if x>0]
    def inside(x,y):
        c=False;j=len(poly)-1
        for i in range(len(poly)):
            a,b=poly[i],poly[j]
            if (a[1]>y)!=(b[1]>y) and x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0]:c=not c
            j=i
        return c
    from mathutils.geometry import delaunay_2d_cdt
    st=.026;pts=[];edg=[]
    for i in range(len(poly)):
        a,b=V(poly[i]),V(poly[(i+1)%len(poly)]);n=max(1,round((b-a).length/st))
        for j in range(n):pts.append(a+(b-a)*j/n)
    nb=len(pts);edg=[(i,(i+1)%nb) for i in range(nb)];random.seed(2)
    y=-.86;r=0
    while y<1.15:
        x=-1.3+(st/2 if r%2 else 0)
        while x<1.3:
            p=V((x+random.uniform(-.003,.003),y+random.uniform(-.003,.003)))
            if inside(*p) and min((p-q).length for q in pts[:nb])>st*.6:pts.append(p)
            x+=st
        y+=st*.87;r+=1
    vv,ee,ff,*_=delaunay_2d_cdt(pts,edg,[],1,1e-6);bnd={i for i in range(len(vv)) if min((vv[i]-q).length for q in pts[:nb])<1e-5}
    neck=lambda p:p.y>1.0 and abs(p.x)<.24
    n=len(vv);vs=[(p.x,p.y,.1) for p in vv];mp={}
    for i,p in enumerate(vv):
        if i in bnd and not neck(p):mp[i]=i
        else:mp[i]=len(vs);vs.append((p.x,p.y,.085))
    fs=[tuple(f) for f in ff]+[tuple(mp[i] for i in reversed(f)) for f in ff]
    m,t,N,L=imgmat(0x15505c,.95,Sheen_Weight=.35)
    o=me('pull',vs,fs,m);uv=o.data.uv_layers.new(name='UVMap')
    for p in o.data.polygons:
        for li in p.loop_indices:
            c=o.data.vertices[o.data.loops[li].vertex_index].co;uv.data[li].uv=(c.x,c.y)
    u=N.new('ShaderNodeUVMap');u.uv_map='UVMap';mp_=N.new('ShaderNodeMapping');mp_.vector_type='POINT';sz=.68;mp_.inputs['Scale'].default_value=(1/sz,1/sz,1);mp_.inputs['Location'].default_value=(.5,(-.02)/sz+.0,0);L.new(u.outputs[0],mp_.inputs[0]);L.new(mp_.outputs[0],t.inputs[0])
    # maille : côtes aux bords, jersey ailleurs
    g=N.new('ShaderNodeSeparateXYZ');L.new(u.outputs[0],g.inputs[0])
    def ma(op,a,b=None):
        q=N.new('ShaderNodeMath');q.operation=op
        for i,z in enumerate((a,b)):
            if z is None:continue
            if isinstance(z,(int,float)):q.inputs[i].default_value=z
            else:L.new(z,q.inputs[i])
        return q.outputs[0]
    X,Y=g.outputs[0],g.outputs[1];ax=ma('ABSOLUTE',X)
    hem=ma('LESS_THAN',Y,-.73);al=ma('ADD',ma('MULTIPLY',ax,.385),ma('MULTIPLY',Y,-.923));cuff=ma('MULTIPLY',ma('GREATER_THAN',al,.665),ma('GREATER_THAN',ax,.7));rib=ma('MAXIMUM',hem,cuff)
    ribh=ma('ABSOLUTE',ma('SINE',ma('MULTIPLY',ma('ADD',X,ma('MULTIPLY',ma('MULTIPLY',cuff,Y),.0)),150)))
    kn=ma('MULTIPLY',ma('ABSOLUTE',ma('SINE',ma('MULTIPLY',X,330))),ma('ABSOLUTE',ma('SINE',ma('ADD',ma('MULTIPLY',Y,300),ma('MULTIPLY',ma('ABSOLUTE',ma('SINE',ma('MULTIPLY',X,330))),1.2)))))
    hgt=ma('ADD',ma('MULTIPLY',ribh,ma('MULTIPLY',rib,1.6)),ma('MULTIPLY',kn,ma('SUBTRACT',1,rib)))
    B=N.new('ShaderNodeBump');B.inputs['Strength'].default_value=.55;B.inputs['Distance'].default_value=.006;L.new(hgt,B.inputs['Height']);L.new(B.outputs[0],N['Principled BSDF'].inputs['Normal'])
    C.view_layer.objects.active=o
    fl=bpy.data.objects['cyc'];fl.modifiers.new('c','COLLISION');fl.collision.cloth_friction=25;fl.collision.thickness_outer=.006
    c=o.modifiers.new('cl','CLOTH');s=c.settings;s.quality=6;s.mass=.35;s.tension_stiffness=s.compression_stiffness=18;s.shear_stiffness=8;s.bending_stiffness=.08;s.use_pressure=True;s.uniform_pressure_force=5.5;s.shrink_min=-.03;c.collision_settings.use_self_collision=True;c.collision_settings.self_distance_min=.006;c.collision_settings.distance_min=.006;c.point_cache.frame_end=40
    for f in range(1,34):sc.frame_set(f)
    d=o.evaluated_get(C.evaluated_depsgraph_get());nm=bpy.data.meshes.new_from_object(d);o.modifiers.clear();o.data=nm
    from mathutils import kdtree
    kd=kdtree.KDTree(nb);[kd.insert((q.x,q.y,0),i) for i,q in enumerate(pts[:nb])];kd.balance();print('zmax',max(v.co.z for v in nm.vertices))
    for i,v in enumerate(nm.vertices):
        if i>=n:continue
        x,y=vv[i];e=min(1,kd.find((x,y,0))[2]/.09);ax_=abs(x)
        q=noise.noise(V((x*2.1+y*1.3,y*3.4-(ax_ if ax_>.6 else .6)*2.2,3)));w1=(1-abs(q)*2.2);q2=noise.noise(V((x*5+y*2,y*6-(ax_ if ax_>.6 else .6)*4,9)))
        lo=1.6 if ax_>.6 else (1.25 if ax_>.4 or y<-.3 else .55)
        v.co.z+=e*lo*(.036*max(0,w1)**3+.022*q2)+.03*e
    smooth(o,2)
    rib_m=mat('col',0x124650,.95,(200,.6),Sheen_Weight=.35)
    nk=sorted([v.co.copy() for v in nm.vertices if v.index in bnd and neck(vv[v.index])],key=lambda p:p.x);zz=max(p.z for p in nk)
    av=[(p.x,p.y+.0,p.z+.012) for p in nk[::4]];tube('col1',[(-.225,1.1,.08)]+[(x,y,z) for x,y,z in av if abs(x)<.2]+[(.225,1.1,.08)],.03,rib_m);tube('col2',[(-.225,1.1,.08),(-.12,1.15,.06),(0,1.165,.055),(.12,1.15,.06),(.225,1.1,.08)],.03,rib_m)
    et=box('etiq',(0,1.12,.052),(.1,.05,.004),mat('et',0xf0e2c4,.8),.001)
    area((-5,1.8,1.3),(0,0,0),1.,260,(1,.94,.86));sc.view_settings.exposure=.0;cam((0,-1.6,8.2),(0,.1,.05),106)
sc.render.engine='CYCLES';sc.cycles.samples=spp;sc.cycles.use_denoising=True;sc.cycles.denoiser='OPENIMAGEDENOISE';sc.cycles.max_bounces=6;sc.render.resolution_x=sc.render.resolution_y=res;sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';sc.view_settings.exposure=-.25 if k=='pull' else .3
import os;sc.render.filepath=os.path.abspath(k+'.png');bpy.ops.render.render(write_still=True)
