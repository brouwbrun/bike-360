import bpy,numpy as np,ctypes,sys,time
from scipy.ndimage import map_coordinates,gaussian_filter
from PIL import Image
from roupa import limpa
F=int(sys.argv[1]);SOL=[(.27,.36,-.9),(-.30,.55,-.78),(.36,.27,-.89),(.30,.42,-.86)][F]
W=int(sys.argv[2]) if len(sys.argv)>2 else 8192;AM=int(sys.argv[3]) if len(sys.argv)>3 else 20
t0=time.time();n=1100;EXT=16.;ax=np.linspace(-EXT,EXT,n).astype('f4');X,Y=np.meshgrid(ax,ax);r=np.hypot(X,Y)
rng=np.random.default_rng([3,21,8,3][F]);T=rng.random((64,64)).astype('f4')
def N(x,y):return map_coordinates(T,[(y%64).ravel(),(x%64).ravel()],order=3,mode='grid-wrap').reshape(x.shape)
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
wx=X+1.3*(N(X*.35,Y*.35+9)-.5);wy=Y+1.3*(N(X*.35+20,Y*.35)-.5)
if F==1:
    b=0;a=1
    for i in range(6):b=b+a*(N(wx*.30*2**i+i*5,wy*.30*2**i)-.5);a*=.5
    b=(b+.95)/1.9;b=np.clip((b-.38)/.30,0,1);h=b*2.6*(.7+.6*N(X*.12,Y*.12));lev=h/.42;fr=lev-np.floor(lev);h=(np.floor(lev)+ss(.45,.85,fr))*.42*.92+h*.08
else:
    rd=0;a=1;pr=1
    for i in range(7):v=1-np.abs(2*N(wx*.24*2**i+i*7.7,wy*.24*2**i+3)-1);v=v**2*pr;pr=np.clip(v*1.6,0,1);rd=rd+a*v;a*=.47
    h=(rd/1.65)**1.2*2.9*(.65+.7*N(X*.10+4,Y*.10))
env=ss(2.0,6.0,r)*(.38+.62*ss(3.5,12.5,r));h=(h*np.maximum(env,.17+.10*N(X*.5+3,Y*.5))*([1.05,1.0,1.25,1.05][F])).astype('f4')
u=2*EXT/n;hh=np.ascontiguousarray(h/u,dtype='f4');L=ctypes.CDLL('./ero.so');L.erode(hh.ctypes.data_as(ctypes.c_void_p),n,900000 if F!=1 else 260000);h=gaussian_filter(hh,.45)*u
gx,gy=np.gradient(h,u);sl=np.hypot(gx,gy);det=N(X*9,Y*9);d2=N(X*2.2,Y*2.2);cur=np.clip((h-gaussian_filter(h,5))*9,-1,1)
mixc=lambda a,b,t:a*(1-t[...,None])+b*t[...,None];c=lambda *q:np.array(q,'f4')
if F==1:
    fx=np.sin(h*15+d2*1.5)*.5+.5;cor=mixc(c(.42,.17,.085),c(.66,.36,.20),fx);cor=mixc(cor,c(.60,.36,.22),ss(.7,.3,sl)*.7)
elif F==2:
    cor=mixc(c(.10,.11,.13),c(.24,.24,.26),d2);cor=mixc(cor,c(.90,.93,.98),ss(3.3,1.9,sl+(det-.5)*.9-cur*.3))
else:
    roc=mixc(c(.15,.14,.12),c(.30,.28,.24),d2);ver=mixc(c(.035,.075,.018),c(.10,.15,.035),det*.6+d2*.4);cor=mixc(roc,ver,ss(2.7,1.5,sl+(det-.5)*.9)*ss(2.9,1.5,h+(d2-.5)))
cor=cor*(.80+.35*np.clip(cur+.5,0,1))[...,None]
limpa();me=bpy.data.meshes.new('m');co=np.stack([X,Y,h],-1).reshape(-1,3);q=np.arange(n*n).reshape(n,n);fa=np.stack([q[:-1,:-1],q[:-1,1:],q[1:,1:],q[1:,:-1]],-1).reshape(-1,4)
me.vertices.add(len(co));me.vertices.foreach_set('co',co.ravel());me.loops.add(fa.size);me.loops.foreach_set('vertex_index',fa.ravel().astype('i4'));me.polygons.add(len(fa));me.polygons.foreach_set('loop_start',np.arange(0,fa.size,4,dtype='i4'));me.update(calc_edges=True)
me.polygons.foreach_set('use_smooth',np.ones(len(fa),bool));at=me.color_attributes.new('c','FLOAT_COLOR','POINT');at.data.foreach_set('color',np.concatenate([cor.reshape(-1,3),np.ones((n*n,1))],1).astype('f4').ravel())
o=bpy.data.objects.new('m',me);sc=bpy.context.scene;sc.collection.objects.link(o)
def mt(fog):
    m=bpy.data.materials.new('x');m.use_nodes=True;t=m.node_tree;t.nodes.clear();out=t.nodes.new('ShaderNodeOutputMaterial')
    if fog:
        lp=t.nodes.new('ShaderNodeLightPath');a=t.nodes.new('ShaderNodeMath');a.operation='MULTIPLY';a.inputs[1].default_value=-.13;b=t.nodes.new('ShaderNodeMath');b.operation='EXPONENT';e=t.nodes.new('ShaderNodeEmission');t.links.new(lp.outputs['Ray Length'],a.inputs[0]);t.links.new(a.outputs[0],b.inputs[0]);t.links.new(b.outputs[0],e.inputs['Strength']);t.links.new(e.outputs[0],out.inputs[0])
    else:
        d=t.nodes.new('ShaderNodeBsdfDiffuse');v=t.nodes.new('ShaderNodeVertexColor');v.layer_name='c';t.links.new(v.outputs[0],d.inputs[0]);t.links.new(d.outputs[0],out.inputs[0])
    return m
cd=bpy.data.cameras.new('c');cam=bpy.data.objects.new('c',cd);sc.collection.objects.link(cam);sc.camera=cam;cam.location=(0,0,float(h[n//2-30:n//2+30,n//2-30:n//2+30].max())+1.0);cam.rotation_euler=(np.pi/2,0,0);cd.type='PANO';sc.render.engine='CYCLES'
pc=cd if hasattr(cd,'panorama_type') else cd.cycles;pc.panorama_type='EQUIRECTANGULAR';pc.latitude_min=np.radians(-30);pc.latitude_max=np.radians(29);pc.longitude_min=-np.pi;pc.longitude_max=np.pi;cd.clip_end=100
l=bpy.data.lights.new('s','SUN');l.energy=3.6;l.angle=.02;l.color=[(1,.80,.58),(1,.93,.82),(1,.88,.76),(.62,.76,1)][F];lo=bpy.data.objects.new('s',l);sc.collection.objects.link(lo)
from mathutils import Vector
S=Vector((SOL[0],-SOL[2],SOL[1]));
# luz vista um pouco de lado, para o relevo aparecer mesmo contra o sol
S=Vector((SOL[0]*2.4,-.45,.55));lo.rotation_euler=S.to_track_quat('Z','Y').to_euler()
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;bg=[q for q in w.node_tree.nodes if q.type=='BACKGROUND'][0];bg.inputs[0].default_value=[(.45,.55,.72,1),(.50,.62,.85,1),(.50,.62,.85,1),(.18,.26,.45,1)][F];bg.inputs[1].default_value=.55
H=round(W/360*59);sc.render.resolution_x=W;sc.render.resolution_y=H;sc.render.image_settings.file_format='PNG';sc.view_settings.view_transform='Raw' if 0 else 'Standard';sc.cycles.use_denoising=False;sc.cycles.max_bounces=2;sc.render.film_transparent=False
for nome,m,s in(('cor',mt(0),AM),('vis',mt(1),6)):
    me.materials.clear();me.materials.append(m);sc.cycles.samples=s;sc.render.filepath='/home/claude/bl/mt%d_%s.png'%(F,nome)
    if nome=='vis':bg.inputs[1].default_value=0;l.energy=0;sc.view_settings.view_transform='Raw'
    bpy.ops.render.render(write_still=True);print(nome,round(time.time()-t0,1),flush=True)
