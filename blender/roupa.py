import bpy,numpy as np,sys,time,bmesh
from mathutils import Vector
P=np.fromfile('p.bin','<i2').reshape(-1,3)/16384;T=np.fromfile('t.bin','u1');I=np.fromfile('i.bin','<u2').reshape(-1,3)
Z=lambda a:np.stack([a[:,0],-a[:,2],a[:,1]],1)
def limpa():bpy.ops.wm.read_factory_settings(use_empty=True)
def obj(nome,v,f):
    m=bpy.data.meshes.new(nome);m.from_pydata(v.tolist(),[],f.tolist());m.update();o=bpy.data.objects.new(nome,m);bpy.context.collection.objects.link(o);return o
def solda(v,f):
    k=np.round(v*4000).astype(int);u,ix,inv=np.unique(k,axis=0,return_index=True,return_inverse=True);inv=inv.reshape(-1);g=inv[f];ok=(g[:,0]!=g[:,1])&(g[:,1]!=g[:,2])&(g[:,0]!=g[:,2]);return v[ix],g[ok],inv
def ativa(o):
    bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
def aplica(o):
    ativa(o)
    for m in list(o.modifiers):bpy.ops.object.modifier_apply(modifier=m.name)
def coord(o):
    a=np.empty(len(o.data.vertices)*3);o.data.vertices.foreach_get('co',a);return a.reshape(-1,3)
def sim(k,cresce,quad,infl,dobra,pino,grav=.35):
    t0=time.time();idx=np.where(T==k)[0];mp=-np.ones(len(P),int);mp[idx]=np.arange(len(idx));f=mp[I[(T[I[:,0]]==k)]];v0=Z(P[idx]);v,g,inv=solda(v0,f)
    c=obj('corpo%d'%k,v,g);s=c.modifiers.new('s','SUBSURF');s.levels=1;aplica(c);c.modifiers.new('col','COLLISION');c.collision.thickness_outer=.003;c.collision.cloth_friction=8
    r=obj('roupa%d'%k,v,g);s=r.modifiers.new('s','SUBSURF');s.levels=2;s.subdivision_type='CATMULL_CLARK';aplica(r)
    w=coord(r);n=np.empty(len(w)*3);r.data.vertices.foreach_get('normal',n);n=n.reshape(-1,3);w=w+n*infl;r.data.vertices.foreach_set('co',w.ravel())
    vg=r.vertex_groups.new(name='p');pw=pino(w)
    for q in np.where(pw>0)[0]:vg.add([int(q)],float(pw[q]),'REPLACE')
    m=r.modifiers.new('cl','CLOTH');s=m.settings;s.quality=quad;s.mass=.25;s.tension_stiffness=s.compression_stiffness=18;s.shear_stiffness=8;s.bending_stiffness=dobra;s.air_damping=2;s.vertex_group_mass='p';s.pin_stiffness=1;s.shrink_min=-cresce;s.effector_weights.gravity=grav
    m.collision_settings.collision_quality=3;m.collision_settings.distance_min=.003;m.collision_settings.use_self_collision=False
    sc=bpy.context.scene;m.point_cache.frame_end=60
    for q in range(1,46):sc.frame_set(q)
    dg=bpy.context.evaluated_depsgraph_get();e=r.evaluated_get(dg);me=bpy.data.meshes.new_from_object(e);r.modifiers.clear();r.data=me
    print(k,'verts',len(w),'tempo',round(time.time()-t0,1),'mov',np.abs(coord(r)-w).max().round(3));c.hide_render=True;return r,idx,inv
def foto(arq,objs,cam,alvo,lente=60,am=24,w=900,h=700,mats=None):
    sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.samples=am;sc.cycles.use_denoising=False;sc.render.resolution_x=w;sc.render.resolution_y=h
    if not sc.world:sc.world=bpy.data.worlds.new('w');sc.world.color=(.6,.65,.7)
    if 'L' not in bpy.data.objects:
        l=bpy.data.lights.new('L','SUN');l.energy=3.5;l.angle=.05;o=bpy.data.objects.new('L',l);o.rotation_euler=(.9,.2,.9);sc.collection.objects.link(o);c=bpy.data.objects.new('C',bpy.data.cameras.new('C'));sc.collection.objects.link(c);sc.camera=c
    c=sc.camera;c.data.lens=lente;c.location=cam;c.rotation_euler=(Vector(alvo)-Vector(cam)).to_track_quat('-Z','Y').to_euler();sc.render.filepath=arq;sc.render.image_settings.file_format='JPEG';bpy.ops.render.render(write_still=True)
def mat(o,c,r=.8,met=0):
    m=bpy.data.materials.new('m');m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=r;b.inputs['Metallic'].default_value=met;o.data.materials.clear();o.data.materials.append(m)
    for p in o.data.polygons:p.use_smooth=True
if __name__=='__main__':
    limpa();ss=lambda a,b,x:np.clip((x-a)/(b-a),0,1);k=int(sys.argv[1])
    pin=[lambda w:np.maximum(np.maximum(ss(.69,.715,np.abs(w[:,0])),ss(1.455,1.48,w[:,2])),ss(.92,.895,w[:,2])),lambda w:np.maximum(ss(.95,.975,w[:,2]),ss(.115,.09,w[:,2]))][k]
    r,_,_=sim(k,[.085,.085][k],5,[.012,.013][k],float(sys.argv[2]),pin,.8)
    m=r.modifiers.new('sm','LAPLACIANSMOOTH');m.iterations=2;m.lambda_factor=.35;m.lambda_border=0;aplica(r)
    me=r.data;f=np.array([list(q.vertices) for q in me.polygons]);np.savez('sim%d.npz'%k,v=coord(r),f=f)
    mat(r,(.05,.12,.6) if k==0 else (.18,.18,.2))
    foto('/home/claude/bl/s%d1.jpg'%k,0,(.9,-2.2,1.5),(.15,0,[1.15,.55][k]),50);foto('/home/claude/bl/s%d2.jpg'%k,0,(1.6,1.6,1.5),(.1,0,[1.15,.55][k]),50)
