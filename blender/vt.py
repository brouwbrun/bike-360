from roupa import *
limpa()
for i,k in enumerate(('torre1','torre2')):
    d=np.load('pc_%s.npz'%k);v=d['v']*np.array([12,90,12])+np.array([i*42,0,0]);o=obj(k,np.stack([v[:,0],-v[:,2],v[:,1]],1),d['f']);mat(o,(.45,.22,.12),.9)
foto('v.jpg',0,(70,-150,75),(21,0,46),40,24,1100,800)
