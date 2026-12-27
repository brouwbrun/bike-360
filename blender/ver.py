import sys,numpy as np
from roupa import *
limpa();C={0:(.75,.76,.78),1:(.05,.12,.6),2:(.03,.03,.035)}
esc=dict(casca=0,visor=1,ocul=2,lente=2,tira=1,mochila=2,joelho=2,cotovelo=2,quadro=1,banco=2)
of=dict(joelho=(.3,-.05,.1),cotovelo=(.3,.12,.1))
for k in sys.argv[1].split(','):
    d=np.load('pc_%s.npz'%k);v=d['v']+np.array(of.get(k,(0,0,0)));o=obj(k,np.stack([v[:,0],-v[:,2],v[:,1]],1),d['f']);mat(o,C[esc[k]],.3 if k in('casca','quadro') else .6)
    if d['m'].max()>0:
        m=o.data.materials;
        for c in((.05,.05,.05),(.5,.5,.5)):
            x=m[0].copy();x.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(*c,1);m.append(x)
        for p in o.data.polygons:p.material_index=int(max(d['m'][i] for i in p.vertices))
c=eval(sys.argv[2]);r=float(sys.argv[3])
for i,(a,h) in enumerate(((.6,.3),(1.57,.15),(2.7,.45))):foto(f'v{i}.jpg',0,(c[0]+np.sin(a)*r,c[1]+np.cos(a)*r,c[2]+h*r),c,60,20,640,640)
import subprocess;subprocess.run('ffmpeg -v error -y -i v0.jpg -i v1.jpg -i v2.jpg -filter_complex hstack=3 v.jpg',shell=True)
