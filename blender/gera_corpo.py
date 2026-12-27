import numpy as np,base64,json,re
from scipy.spatial import cKDTree
P=np.fromfile('p.bin','<i2').reshape(-1,3);N=np.fromfile('n.bin','i1').reshape(-1,3);J=np.fromfile('j.bin','u1').reshape(-1,4);W=np.fromfile('w.bin','u1').reshape(-1,4);T=np.fromfile('t.bin','u1');I=np.fromfile('i.bin','<u2').reshape(-1,3)
d=np.load('baixa.npz');co=d['co'];Y=np.stack([co[:,0],co[:,2],-co[:,1]],1);no=d['no'];NY=np.stack([no[:,0],no[:,2],-no[:,1]],1);tp=d['tp'].round().astype(int);nj=J.max()+1
F=np.zeros((len(P),nj));
for k in range(4):np.add.at(F,(np.arange(len(P)),J[:,k]),W[:,k]/255.)
G=np.zeros((len(Y),nj))
for k in(0,1):
    q=T==k;tr=cKDTree(P[q]/16384.);s=tp==k;D,ix=tr.query(Y[s],k=8);w=1/(D+.006)**2;w/=w.sum(1,keepdims=True);G[s]=(F[q][ix]*w[...,None]).sum(1)
o=np.argsort(-G,1)[:,:4];g=np.take_along_axis(G,o,1);g/=g.sum(1,keepdims=True)
# separa vértices por costura da textura
lv,uv,tri=d['lv'],d['uv'],d['tri'];ch=np.concatenate([lv[:,None],np.round(uv*8192)],1).astype(int);u,ix,inv=np.unique(ch,axis=0,return_index=True,return_inverse=True);inv=inv.reshape(-1);v=u[:,0];UV=uv[ix]
fora=T>=3;mp=-np.ones(len(P),int);mp[fora]=np.arange(fora.sum())+len(v);f2=mp[I[T[I[:,0]]>=3]]
p=np.concatenate([np.round(Y[v]*16384),P[fora]]).astype('<i2');n=np.concatenate([np.round(NY[v]*127),N[fora]]).astype('i1');U=np.concatenate([np.round(np.stack([UV[:,0],1-UV[:,1]],1)*32767),np.zeros((fora.sum(),2))]).astype('<i2')
j=np.concatenate([o[v],J[fora]]).astype('u1');w=np.concatenate([np.round(g[v]*255),W[fora]]).astype('u1');t=np.concatenate([tp[v],T[fora]]).astype('u1');i=np.concatenate([inv[tri],f2]).astype('<u2')
s=open('../game_v12/corpo.js').read()
b=lambda a:base64.b64encode(a.tobytes()).decode()
for k,a in dict(p=p,n=n,uv=U,j=j,w=w,t=t,i=i).items():
    s,c=re.subn(r'"%s": "[^"]*"'%k,lambda m:'"%s": "%s"'%(k,b(a)),s);assert c==1,k
s,c=re.subn(r'"cor": "[^"]*"',lambda m:'"cor": "data:image/webp;base64,%s"'%base64.b64encode(open('roupa.webp','rb').read()).decode(),s);assert c==1
s=s.replace('Gerado; não editar à mão.','Roupa simulada no Blender. Gerado; não editar à mão.');open('../game/corpo.js','w').write(s);print(len(p),len(i),len(s))
