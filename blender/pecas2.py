import sys
ALVO=sys.argv[1].split(',');sys.argv=['x','nada']
src=open('pecas.py').read()
exec(src.split("    old={}")[0].replace("if __name__=='__main__':","if 1:"))
from scipy.ndimage import map_coordinates
rng=np.random.default_rng(5);LT=rng.random((32,32,32)).astype('f4')
def ru(q,f):c=[(a*f).ravel()%32 for a in q];return map_coordinates(LT,c,order=1,mode='wrap').reshape(q[0].shape)-.5
def fb(q,f,n=3):
    o=0;a=1
    for i in range(n):o=o+a*ru([c+i*7.3 for c in q],f*2**i);a*=.5
    return o
def reao(nome,f,hs):
    o=SAI[nome];ao=0
    for h,p in hs:ao=ao+p*np.clip(f([(o['v']+o['n']*h)[:,i] for i in range(3)])/h,0,1)
    o['ao']=ao
def esc_(nome,e):
    o=SAI[nome];e=np.array(e,float);n=o['n']*e;o['v']=o['v']/e;o['n']=n/np.linalg.norm(n,axis=1,keepdims=True)
def deslo(nome,d):SAI[nome]['v']=SAI[nome]['v']-np.array(d)
caixa=lambda q,h,r:cx(q,(0,0,0),h,r)
# ---------- tênis ----------
if 'tenis' in ALVO:
    def X0(z):return .1115+.085*(z+.03)
    def cabedal(q):
        x,y,z=q;u=x-X0(z);Q=[u,y,z];d=su(eli(Q,(.002,.034,.090),(.0455,.034,.060)),eli(Q,(0,.046,.030),(.0385,.048,.078)),.03);d=su(d,eli(Q,(0,.050,-.068),(.0365,.056,.050)),.03);d=su(d,cap(Q,(0,.070,-.052),(0,.135,-.058),.0375,.040),.028);return d
    def sola(q,i=0):
        x,y,z=q;u=x-X0(z);t=np.clip((z+.115)/.265,0,1);w=.037+.012*np.sin(np.clip((t-.35)/.6,0,1)*3.1416)-.004*np.sin(np.clip(t/.5,0,1)*3.1416);zc=np.clip(z,-.115+w,.150-w)
        d2=L(u/1.0,(z-zc))-w;d2=np.where((z>-.115+w)&(z<.150-w),ab(u)-w,d2)-.003;yy=.012+.010*np.clip((z-.095)/.05,0,1)**2;return si(d2,ab(y-yy-.001)-.0125,.006)
    def tenis(q):
        x,y,z=q;u=x-X0(z);c=cabedal(q);d=mx(c,-(y-.018));s=sola(q);gr=mn(ab(((z*1.0+ab(u)*.35)%.015)-.0075)-.0022,1);s=sb(s,mx(gr,y-.006),.0015);s=sb(s,mx(ab(((z)%.012)-.006)-.0012,mx(ab(y-.016)-.0035,-ab(u)+.030)),.001)
        d=mn(d,s)
        bi=mx(ab(c-.0008)-.0022,mx(-(z-.088-.35*u*u/.04),-(y-.018)));ca=mx(ab(c-.0008)-.0022,mx(z+.062+.25*(y-.05),mx(y-.10,-(y-.018))));la=mx(ab(c-.0006)-.0018,mx(ab(z-.028-.35*(y-.03))-.010,mx(-(y-.018),y-.062+.0*z)))
        d=mn(d,mn(bi,mn(ca,la)));lg=mx(ab(c-.002)-.004,mx(ab(u)-.0165,mx(-(z+.028),z-.080)));lg=mx(lg,-(y-.045));d=mn(d,lg)
        for i in range(6):
            zz=-.016+i*.0155;d=mn(d,L(mx(ab(c-.0085),0),z-zz-.35*u*(1 if i%2 else -1))-.0031+100*mx(ab(u)-.0215,0)+100*mx(.040-y,0))
        co=mx(ab(c-.002)-.004,ab(y-.108-.12*(z+.05))-.006);d=mn(d,co);li=mx(cap([u,y,z],(-.006,.118,-.103),(.006,.118,-.103),.009),-(z+.112));return mn(d,li) if 0 else d
    def cor(v,N):
        x,y,z=v.T;q=[x,y,z];u=x-X0(z);c=cabedal(q);s=sola(q);bi=(c>.0012)&(y>.021);r=np.zeros(len(v));r[bi&((z>.086)|(z<-.060)|(ab(z-.028-.35*(y-.03))<.012))]=1;r[(c>.0040)&(ab(u)<.026)&(z>-.03)&(z<.08)&(y>.035)]=3;r[(s<.002)&(y<.0245)]=2;return r
    malha('tenis',tenis,(.045,-.008,-.135),(.185,.150,.170),.0021,3000,cor,1);reao('tenis',tenis,((.003,.3),(.008,.4),(.02,.3)));deslo('tenis',(.1085,.0716,-.0485))
if 'luva' in ALVO:
    T=np.fromfile('t.bin','u1');I=np.fromfile('i.bin','<u2').reshape(-1,3);s=(T==3)&(P[:,0]>.62);R=np.array([.7059,1.3844,.0151]);mp=-np.ones(len(P),int);mp[s]=np.arange(s.sum());F=mp[I];F=F[(F>=0).all(1)];limpa();o=obj('m',P[s]-R,F);d=o.modifiers.new('s','SUBSURF');d.levels=2;d.subdivision_type='SIMPLE';aplica(o);h=coord(o);nn=np.empty(len(h)*3);o.data.vertices.foreach_get('normal',nn);nn=nn.reshape(-1,3)
    c=h.mean(0);print('mao',h.min(0),h.max(0),((h-c)*nn).sum(1).mean());tr=cKDTree(h)
    def mao(q):
        w=np.stack([a.ravel() for a in q],1);D,i=tr.query(w,k=4);dt=((w[:,None]-h[i])*nn[i]).sum(2).mean(1);return np.where(D[:,0]<.012,dt,np.sign(dt)*D[:,0]).reshape(q[0].shape)
    def luva(q):
        x,y,z=q;m=mao(q);pd=si(ab(m-.002)-.0035,eli(q,(.052,.022,.006),(.044,.022,.036)),.004);d=pd
        for i,(zz,xx) in enumerate(((.034,.108),(.014,.112),(-.007,.108),(-.025,.100))):d=su(d,si(ab(m-.003)-.0042,eli(q,(xx-.004,.014,zz-.0),(.016,.016,.0088)),.003),.002)
        pu=mx(ab(m-.0025)-.0040,ab(x+.018)-.017);fe=si(ab(m-.0055)-.0035,eli(q,(-.016,.024,0),(.013,.016,.024)),.003);return mn(d,mn(pu,fe))
    malha('luva',luva,(-.045,-.045,-.05),(.135,.05,.06),.0021,1500,lambda v,N:np.where(v[:,0]<.003,np.where((v[:,1]>.018)&(ab(v[:,2])<.024),1.,2.),np.where(v[:,0]>.090,2.,1.)),1)
# ---------- madeira ----------
if 'madeira' in ALVO:
    def viga(q):
        x,y,z=q;d=cx(q,(0,0,0),(.125+.006*0,1.0,.125),.012);n=fb([x*1.0,y*.12,z],9,2);d=d+n*.018+mx(fb([x+9,y*.5,z+3],5,2),.12)*.05*np.clip((ab(x)+ab(z)-.17)/.05,0,1);
        for a,s in((x,1),(z,-1)):
            k=.03*np.sin(y*2.1*s+s);o=z if s==1 else x;d=sb(d,mx(ab(a-k)-.0035-.004*np.sin(y*3+s),mx(-(ab(o)-.092),ab(y-.25*s)-.62)),.004)
        return d
    malha('viga',viga,(-.16,-1.03,-.16),(.16,1.03,.16),.0125,420,None,1);reao('viga',viga,((.015,.5),(.05,.5)));esc_('viga',(.25,2.0,.25))
    def tab(q):
        x,y,z=q;e=2.45+.03*np.sin(z*31)+.05*fb([z*0+3,z,y*0],6,2);d=mx(cx(q,(0,0,0),(3,.035,.150),.012),ab(x)-e);d=d+fb([x*.15,y,z],10,2)*.012;return sb(d,mx(ab(z-.03*np.sin(x*2))-.003,mx(-(y-.022),-(ab(x)-1.5))),.003)
    malha('tabua',tab,(-2.6,-.06,-.18),(2.6,.06,.18),.014,170,None,1);reao('tabua',tab,((.015,.6),(.04,.4)));esc_('tabua',(4.9,1,1))
    def corda(q):
        x,y,z=q;d=None
        for i in range(4):
            yy=-.075+i*.05;w=.012*np.sin(np.arctan2(z,x)*2+i);r=cx([x,y*0,z],(0,0,0),(.142,1,.142),.03);tw=.004*np.sin(np.arctan2(z,x)*26+y*60);c=L(r,y-yy-w)-.022-tw;d=c if d is None else mn(d,c)
        return mn(d,cx(q,(.155,0,.02),(.018,.055,.030),.012))
    malha('corda',corda,(-.20,-.13,-.20),(.20,.13,.20),.0085,620,None,1);reao('corda',corda,((.01,.5),(.03,.5)))
# ---------- arco e paredões ----------
def fraturas(q,f,am):return ab(fb(q,f,2))*am
if 'arco' in ALVO:
    pts=[(np.cos(a)*13,np.sin(a)*15,0) for a in np.linspace(0,np.pi,25)];pts=[(13.6,-9,0)]+pts+[(-13.6,-9,0)]
    def arco(q):
        x,y,z=q;wx=x+fb(q,.10,2)*2.0;wy=y+fb([x+30,y,z],.10,2)*1.6;d=None
        for i,(a,b) in enumerate(zip(pts[:-1],pts[1:])):
            m=lambda p:abs(np.arctan2(max(p[1],0),abs(p[0]))/1.5708);ra=2.15+2.1*(1-m(a))**2;rb=2.15+2.1*(1-m(b))**2;c=cap([wx,wy,z*.72],a,b,ra,rb);d=c if d is None else mn(d,c)
        fx_=np.floor(y/2.3+fb([x*.25,y*.1,z*.25],.4,2)*1.3);pr=(np.sin(fx_*12.9898)*43758.5)%1;d=d+(pr-.5)*.75+fb(q,.28,3)*1.1+fraturas([x,y*.35,z],.42,1.1);return d
    malha('arco',arco,(-20,-9.5,-7.5),(20,20.5,7.5),.32,3400,None,1);reao('arco',arco,((.4,.3),(1.2,.4),(3,.3)))
if 'parede' in ALVO:
    for nome,sem in(('bloco1',4),('bloco2',9),('bloco3',21)):
        g=np.random.default_rng(sem);C=[(g.uniform(-3.6,3.6),g.uniform(-3.4,3.4),g.uniform(1.1,2.3),g.uniform(1.3,3.2),g.uniform(.5,2.1),g.uniform(-.25,.25),g.uniform(-.2,.2)) for _ in range(15)]
        def par(q):
            x,y,z=q;d=None;wx=x+fb(q,.22,2)*1.0;wy=y+fb([x+11,y,z],.22,2)*1.0
            for(a,b,w,h,p,r,t)in C:
                u=(wx-a)+(wy-b)*r*.4;v=(wy-b);e=cx([u,v,z-(p-1.6)*.5-u*t-v*.10],(0,0,0),(w,h,p*.5+.9),.22);d=e if d is None else su(d,e,.18)
            d=mx(d,L(x/5.2,y/5.0)*4-4) if 0 else d;d=d+fb(q,.55,3)*.42+fraturas([x,y*.4,z],.9,.35);return mx(d,-z-1.2)
        malha(nome,par,(-6.8,-7,-1.35),(6.8,7,3.4),.17,720,None,1);reao(nome,par,((.25,.3),(.7,.4),(1.8,.3)))
        o=SAI[nome];f=o['f'];k=~((o['v'][f][:,:,2]<-1.1).all(1));o['f']=f[k]
if 'rocha' in ALVO:
    for nome,sem in(('rocha1',1),('rocha2',6)):
        g=np.random.default_rng(sem);pl=[(lambda n:(n/np.linalg.norm(n),g.uniform(.58,.98)))(g.normal(size=3)) for _ in range(13)]
        def roc(q):
            d=L(*q)-1.0
            for n,k in pl:d=si(d,q[0]*n[0]+q[1]*n[1]+q[2]*n[2]-k*.86,.05)
            return d+fb(q,2.2,3)*.13
        malha(nome,roc,(-1.2,-1.2,-1.2),(1.2,1.2,1.2),.05,300,None,1);reao(nome,roc,((.08,.5),(.25,.5)))
        SAI[nome]['v'][:,1]*=.75
if 'balao' in ALVO:
    def cesto(q):
        x,y,z=q;d=cx(q,(0,0,0),(.17,.12,.17),.03);d=d+.006*np.sin(y*150)*np.sign(np.sin((np.arctan2(z,x))*14));d=mx(d,-cx(q,(0,.05,0),(.145,.12,.145),.02));bo=ab(cx([x,y-.12,z],(0,0,0),(.165,.001,.165),.0));bo=L(cx([x,y*0,z],(0,0,0),(.165,1,.165),.03),y-.12)-.018;d=mn(d,bo)
        for a in(-.13,.13):
            for b in(-.13,.13):d=mn(d,cap(q,(a,.1,b),(a*.8,.42,b*.8),.007))
        d=mn(d,cap(q,(0,.36,0),(0,.44,0),.045));return d
    malha('cesto',cesto,(-.21,-.15,-.21),(.21,.47,.21),.0085,700,None,1);reao('cesto',cesto,((.02,.5),(.06,.5)));deslo('cesto',(0,1.60,0))
if 'gente' in ALVO:
    T=np.fromfile('t.bin','u1');J=np.fromfile('j.bin','u1').reshape(-1,4);W=np.fromfile('w.bin','u1').reshape(-1,4)/255.;I=np.fromfile('i.bin','<u2').reshape(-1,3);C=json.loads('{'+re_.group(0)+'}') if 0 else None
    import re;txt=open('../game/corpo.js').read();nomes=json.loads(re.search(r'"nomes": (\[[^\]]*\])',txt).group(1));pais=json.loads(re.search(r'"pais": (\[[^\]]*\])',txt).group(1));rest=np.array(json.loads(re.search(r'"rest": (\[[^\]]*\])',txt).group(1))).reshape(-1,3);JN={n:i for i,n in enumerate(nomes)}
    def rot(e):
        a,b,c=np.radians(e);X=np.array([[1,0,0],[0,np.cos(a),-np.sin(a)],[0,np.sin(a),np.cos(a)]]);Y=np.array([[np.cos(b),0,np.sin(b)],[0,1,0],[-np.sin(b),0,np.cos(b)]]);Z_=np.array([[np.cos(c),-np.sin(c),0],[np.sin(c),np.cos(c),0],[0,0,1]]);return Z_@Y@X
    POS={'gente1':{'upperarm_l':(0,0,62),'upperarm_r':(0,0,-68),'lowerarm_l':(0,0,14),'lowerarm_r':(0,0,-18),'spine_02':(-6,0,3),'thigh_l':(0,0,5),'thigh_r':(0,0,-5)},
     'gente2':{'upperarm_l':(0,-62,-28),'upperarm_r':(0,62,28),'lowerarm_l':(0,-62,18),'lowerarm_r':(0,62,-18),'spine_02':(8,0,0),'thigh_l':(-4,0,4),'thigh_r':(3,0,-4)},
     'gente3':{'upperarm_l':(0,0,74),'upperarm_r':(0,-8,-62),'lowerarm_l':(0,-10,22),'lowerarm_r':(0,-70,-20),'spine_02':(3,8,-4),'thigh_l':(6,0,7),'thigh_r':(-6,0,-3)}}
    # roupa simulada para camisa e calça, corpo original para tênis e mãos
    b=np.load('baixa.npz')
    for k,(nome,po) in enumerate(POS.items()):
        G=[None]*len(nomes);p2=np.zeros_like(rest)
        for i,n in enumerate(nomes):
            R=rot(po.get(n,(0,0,0)));pr=pais[i]
            if pr<0:G[i]=R;p2[i]=rest[i]
            else:G[i]=G[pr]@R;p2[i]=p2[pr]+G[pr]@(rest[i]-rest[pr])
        v=np.zeros((len(P),3))
        for j in range(4):
            q=J[:,j];M=np.stack(G)[q];v+=W[:,j,None]*(np.einsum('nij,nj->ni',M,P-rest[q])+p2[q])
        F=I[T[I[:,0]]<3];hd=p2[JN['Head']];GH=G[JN['Head']]
        # inflar roupa
        nv=np.fromfile('n.bin','i1').reshape(-1,3)/127.;nr=np.zeros_like(nv);
        for j in range(4):nr+=W[:,j,None]*np.einsum('nij,nj->ni',np.stack(G)[J[:,j]],nv)
        v=v+nr*np.where(T==0,.016,np.where(T==1,.014,0))[:,None]
        limpa();o=obj('g',v,F);at=o.data.attributes.new('tp','FLOAT','POINT');at.data.foreach_set('value',T.astype('f4'))
        x=o.modifiers.new('w','WELD');x.merge_threshold=.0012;d=o.modifiers.new('d','DECIMATE');d.ratio=.135;aplica(o);bv=coord(o);bf=np.array([list(p.vertices) for p in o.data.polygons]);bn=np.empty(len(bv)*3);o.data.vertices.foreach_get('normal',bn);bn=bn.reshape(-1,3);bt=np.empty(len(bv));o.data.attributes['tp'].data.foreach_get('value',bt);bt=bt.round()
        def cabeca(q):
            x,y,z=q;d=eli(q,(0,.095,.012),(.074,.105,.092));d=su(d,eli(q,(0,.040,.040),(.050,.050,.055)),.03);d=su(d,cap(q,(0,-.05,-.005),(0,.04,0),.050),.02);d=su(d,eli(q,(0,.070,.108),(.013,.022,.016)),.012);d=su(d,eli([ab(x),y,z],(.076,.075,.005),(.010,.026,.018)),.008)
            if k==0:b_=mx(eli(q,(0,.115,.004),(.084,.102,.102)),-(y-.110));b_=mn(b_,mx(mx(ab(y-.112-.0*z)-.006,L(x/.078,(z-.06)/.125)*.08-.08),-z));
            elif k==1:b_=mx(eli(q,(0,.095,-.012),(.092,.118,.108)),mx(z-.055+.5*mx(.10-y,0),-(y+.02)));b_=b_+fb(q,38,2)*.012
            else:b_=mx(eli(q,(0,.100,-.004),(.083,.110,.102)),z-.06-.5*(y-.13));b_=b_+fb(q,45,2)*.008
            return mn(d,b_)
        malha('_c',cabeca,(-.12,-.11,-.14),(.12,.24,.20),.006,330,lambda v,N,k=k:(lambda x,y,z:np.where(((eli([x,y,z],(0,.095,.012),(.074,.105,.092))>.004)&((y>.105)|((z<.03)&(y>-.02)&(k==1))|((z<.03)&(k==2)&(y>.05)))),4.,5.))(*v.T),1);c=SAI.pop('_c')
        cv=(GH@c['v'].T).T+hd;cn=(GH@c['n'].T).T;y0=min(bv[:,1].min(),0)
        mm=[]
        for l in('l','r'):
            a=p2[JN['hand_'+l]];q_=p2[JN['middle_02_'+l]];e=(q_-a);c0=a+e*.45;import math
            ph=[];pf=[]
            for i in range(5):
                for j in range(7):
                    t=(i/4-.5)*np.pi;g=j/7*2*np.pi;ph.append((np.cos(t)*np.cos(g)*.030,np.cos(t)*np.sin(g)*.018,np.sin(t)))
            for i in range(4):
                for j in range(7):a_=i*7+j;b_=i*7+(j+1)%7;pf+=[(a_,b_,a_+7),(b_,b_+7,a_+7)]
            ph=np.array(ph);z_=e/np.linalg.norm(e);x_=np.cross(z_,[.3,.1,1]);x_/=np.linalg.norm(x_);y_=np.cross(z_,x_);B=np.stack([x_,y_,z_*np.linalg.norm(e)*.72],1);nh=ph*np.array([1/.03,1/.018,1]);nh/=np.linalg.norm(nh,axis=1,keepdims=True)+1e-9;mm.append(((B@ph.T).T+c0,(np.stack([x_,y_,z_],1)@nh.T).T,np.array(pf)))
        for(a,b,f)in mm:c['f']=np.concatenate([c['f'],f+len(cv)]);cv=np.concatenate([cv,a]);cn=np.concatenate([cn,b]);c['m']=np.concatenate([c['m'],np.full(len(a),5.)]);c['ao']=np.concatenate([c['ao'],np.ones(len(a))])
        V=np.concatenate([bv,cv]);V[:,1]-=V[:,1].min();ca=np.clip(.55+.45*np.clip((V[:,1])/.5,0,1),0,1);ca[len(bv):]=c['ao']
        m=np.concatenate([np.where(bt==3,5,bt),c['m']]);SAI[nome]=dict(v=V,n=np.concatenate([bn,cn]),f=np.concatenate([bf,c['f']+len(bv)]),ao=ca,m=m);print(nome,len(V),len(bf)+len(c['f']),V.min(0).round(2),V.max(0).round(2))
for k_,o_ in SAI.items():
    us=np.unique(o_['f']);mp_=-np.ones(len(o_['v']),int);mp_[us]=np.arange(len(us));o_['f']=mp_[o_['f']]
    for c_ in('v','n','ao','m'):o_[c_]=np.asarray(o_[c_])[us]
exec("if 1:\n    old={}"+src.split("    old={}")[1])
