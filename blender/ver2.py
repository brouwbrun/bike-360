from roupa import *
limpa()
CO=[(.75,.75,.77),(.05,.2,.7),(.04,.04,.045),(.35,.35,.36),(.08,.04,.02),(.5,.3,.2)]
def bota(k,pos,e=1,cor=None):
    d=np.load('pc_%s.npz'%k);v=d['v']*np.array(e)+np.array(pos,float);o=obj(k,np.stack([v[:,0],-v[:,2],v[:,1]],1),d['f']);o.data.materials.clear()
    for c in CO:
        m=bpy.data.materials.new('m');m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*(cor or c),1);b.inputs['Roughness'].default_value=.7;o.data.materials.append(m)
    for p in o.data.polygons:p.use_smooth=True;p.material_index=int(np.median([d['m'][i] for i in p.vertices]))
R=(.4,.22,.14)
bota('tenis',(-4.5,1.2,0),8);bota('luva',(-2.4,1.6,0),8);bota('gente1',(0,0,0));bota('gente2',(1.1,0,0));bota('gente3',(2.1,0,0));bota('cesto',(3.6,2.6,0),2.5,(.35,.18,.07))
bota('rocha1',(3.3,.4,0),.5,R);bota('rocha2',(4.5,.4,0),.5,R);bota('viga',(5.6,1.2,0),(.35,2.4,.35),R);bota('corda',(5.6,1.9,0),1.3,(.6,.5,.3));bota('tabua',(0,-.8,.3),(4.9,1,1),R)
for i in(1,2,3):bota('bloco%d'%i,(-13+i*3.4,4.6,0),.27,R)
bota('arco',(2.4,3.6,0),.13,R)
foto('v.jpg',0,(-.6,-15,3.2),(-.6,0,2.4),42,20,1500,900)
