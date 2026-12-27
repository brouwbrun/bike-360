import bpy,numpy as np,time,json,base64,sys
from roupa import *
limpa();altos=[];baixos=[]
for k,tri in((0,3600),(1,2600)):
    d=np.load('sim%d.npz'%k);h=obj('alto%d'%k,d['v'],d['f']);mat(h,(.5,.5,.5));altos.append(h)
    l=obj('baixo%d'%k,d['v'],d['f']);s=l.modifiers.new('a','SMOOTH');s.iterations=6;s.factor=.5
    m=l.modifiers.new('t','TRIANGULATE');m=l.modifiers.new('d','DECIMATE');aplica(l) if 0 else None
    n=len(d['f'])*2;m.ratio=tri/n;m.use_collapse_triangulate=True;aplica(l);print('baixo',k,len(l.data.vertices),len(l.data.polygons));baixos.append(l)
nv=[len(b.data.vertices) for b in baixos]
bpy.ops.object.select_all(action='DESELECT')
for b in baixos:b.select_set(True)
bpy.context.view_layer.objects.active=baixos[0]
at=[]
for k,b in enumerate(baixos):a=b.data.attributes.new('tipo','FLOAT','POINT');a.data.foreach_set('value',[float(k)]*nv[k])
bpy.ops.object.join();L=baixos[0];ativa(L)
bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=1.25,island_margin=.006);bpy.ops.object.mode_set(mode='OBJECT')
im=bpy.data.images.new('n',1024,1024,float_buffer=False);im.colorspace_settings.name='Non-Color';ia=bpy.data.images.new('a',1024,1024);ia.colorspace_settings.name='Non-Color'
mat(L,(.5,.5,.5));nt=L.data.materials[0].node_tree;tn=nt.nodes.new('ShaderNodeTexImage')
sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.use_denoising=False;w=sc.world=bpy.data.worlds.new('w')
bpy.ops.object.select_all(action='DESELECT')
for h in altos:h.select_set(True)
L.select_set(True);bpy.context.view_layer.objects.active=L
for tipo,i,am in(('NORMAL',im,4),('AO',ia,48)):
    t0=time.time();tn.image=i;nt.nodes.active=tn;sc.cycles.samples=am
    bpy.ops.object.bake(type=tipo,use_selected_to_active=True,cage_extrusion=.014,max_ray_distance=.03,margin=8);print(tipo,round(time.time()-t0))
px=lambda i:np.array(i.pixels[:]).reshape(1024,1024,4)[::-1]
N=px(im);A=px(ia)[...,0];out=np.stack([N[...,0],N[...,1],A],-1);from PIL import Image;Image.fromarray((np.clip(out,0,1)*255).astype('u1')).save('roupa.png');Image.fromarray((np.clip(out,0,1)*255).astype('u1')).save('roupa.webp',quality=86)
me=L.data;me.calc_loop_triangles();uv=np.empty(len(me.loops)*2);me.uv_layers[0].data.foreach_get('uv',uv);uv=uv.reshape(-1,2);lv=np.array([l.vertex_index for l in me.loops]);tri=np.array([t.loops[:] for t in me.loop_triangles])
co=coord(L);no=np.empty(len(me.vertices)*3);me.vertices.foreach_get('normal',no);no=no.reshape(-1,3);tp=np.empty(len(co));me.attributes['tipo'].data.foreach_get('value',tp)
np.savez('baixa.npz',co=co,no=no,tp=tp,uv=uv,lv=lv,tri=tri);print('vertices',len(co),'tri',len(tri))
import os;print(os.path.getsize('roupa.webp'))
