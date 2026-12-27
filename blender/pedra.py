import sys;sys.argv=['x','nada']
exec(open('pecas.py').read().split("    old={}")[0].replace("if __name__=='__main__':","if 1:"))
from scipy.ndimage import map_coordinates
rng=np.random.default_rng(5);LT=rng.random((32,32,32)).astype('f4')
def ru(q,f):c=[(a*f).ravel()%32 for a in q];return map_coordinates(LT,c,order=1,mode='wrap').reshape(q[0].shape)-.5
def fb(q,f,n=3):
    o=0;a=1
    for i in range(n):o=o+a*ru([c+i*7.3 for c in q],f*2**i);a*=.5
    return o
def torre(sem,nc,altura):
    g=np.random.default_rng(sem);C=[]
    for i in range(nc):
        a=i*2.39996+g.random()*.5;r=(0 if i==0 else 3.2+4.4*np.sqrt(i/nc));C.append((np.cos(a)*r,np.sin(a)*r,g.uniform(3.2,5.4),altura*(1.0 if i==0 else g.uniform(.62,.985)-.10*(i/nc)),g.random()*3.14,g.uniform(-.018,.018),g.uniform(-.018,.018)))
    def f(q):
        x,y,z=q;t=y/altura;o=None
        es=1.34-.50*np.clip(t/.5,0,1)**.8+.14*np.clip((t-.55)/.35,0,1);wx=x+fb(q,.045,2)*5;wz=z+fb([x+40,y,z+9],.045,2)*5
        faixa=np.floor(y/7+fb([x*.3,y*.1,z*.3],.12,2)*1.4);pr=(np.sin(faixa*12.9898)*43758.5)%1
        for(cx_,cz,r,h,an,ix,iz)in C:
            X=wx/es-cx_-ix*y;Zz=wz/es-cz-iz*y;c,s=np.cos(an),np.sin(an);u=X*c+Zz*s;v=-X*s+Zz*c;rr=r*(1+.11*(pr-.5)*2)
            d=mx(mx(ab(u),ab(v)),(ab(u)+ab(v))*.72)-rr;d=si(d,(y-h)*.8,1.2);o=d if o is None else su(o,d,.55)
        o=o+fb(q,.16,3)*1.5+ab(fb([x,y*.25,z],.30,2))*1.1;return mx(o,-y+.01)
    return f
if 1:
    for nome,sem,n in(('torre1',3,9),('torre2',11,7)):
        H=90;malha(nome,torre(sem,n,H),(-19,-1.2,-19),(19,H+4,19),.62,2600,None,1);o=SAI[nome]
        f=torre(sem,n,H);pt=lambda w:f([w[:,i] for i in range(3)]);ao=0
        for h,p in((1.2,.35),(3,.35),(7,.3)):ao=ao+p*np.clip(pt(o['v']+o['n']*h)/h,0,1)
        o['ao']=ao;v=o['v'];r=np.percentile(np.hypot(v[:,0],v[:,2]),70);n=o['n']*np.array([r,H,r]);o['n']=n/np.linalg.norm(n,axis=1,keepdims=True);o['v']=v/np.array([r,H,r]);print(nome,r)
exec("if 1:\n    old={}"+open('pecas.py').read().split("    old={}")[1])
