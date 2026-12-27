import bpy,numpy as np,time,json,base64,sys
from skimage.measure import marching_cubes
from scipy.spatial import cKDTree
from roupa import obj,aplica,ativa,limpa,coord,mat,foto
P=np.fromfile('p.bin','<i2').reshape(-1,3)/16384
ab=np.abs;mx=np.maximum;mn=np.minimum
def L(*c):return np.sqrt(sum(a*a for a in c))
def su(a,b,k):h=np.clip(.5+.5*(b-a)/k,0,1);return b+(a-b)*h-k*h*(1-h)       # união suave
def sb(a,b,k):return -su(-a,b,k)                                             # corte suave
def si(a,b,k):return -su(-a,-b,k)
def eli(q,c,r):x=[(q[i]-c[i])/r[i] for i in range(3)];y=[(q[i]-c[i])/r[i]**2 for i in range(3)];k0=L(*x);k1=L(*y)+1e-9;return k0*(k0-1)/k1
def cap(q,a,b,r0,r1=None,ac=(1,1,1)):
    r1=r0 if r1 is None else r1;a=np.array(a,float);b=np.array(b,float);d=b-a;t=np.clip(sum((q[i]-a[i])*d[i] for i in range(3))/(d@d),0,1);return L(*[(q[i]-a[i]-t*d[i])*ac[i] for i in range(3)])-(r0+(r1-r0)*t)
def cx(q,c,h,r):e=[ab(q[i]-c[i])-h[i]+r for i in range(3)];return L(*[mx(a,0) for a in e])+mn(mx(e[0],mx(e[1],e[2])),0)-r
def fio(q,pts,r,k=0):
    o=None
    for a,b in zip(pts[:-1],pts[1:]):c=cap(q,a,b,r);o=c if o is None else mn(o,c)
    return o
def curva(p,n=10):
    p=np.array(p,float);o=[]
    for i in range(len(p)-1):
        a,b,c,d=p[max(i-1,0)],p[i],p[i+1],p[min(i+2,len(p)-1)]
        for t in np.arange(n)/n:o.append(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3))
    return o+[p[-1]]
SAI={}
def malha(nome,f,lo,hi,passo,tri,attr=None,liso=2):
    t0=time.time();lo=np.array(lo);hi=np.array(hi);n=np.ceil((hi-lo)/passo).astype(int)+1;ax=[lo[i]+np.arange(n[i])*passo for i in range(3)]
    q=np.meshgrid(*ax,indexing='ij',sparse=False);q=[a.astype('f4') for a in q];D=f(q);v,F,_,_=marching_cubes(D,0,spacing=(passo,)*3);v=v+lo;F=F[:,::-1]
    limpa();o=obj('m',v,F);s=o.modifiers.new('s','LAPLACIANSMOOTH');s.iterations=liso;s.lambda_factor=.15;d=o.modifiers.new('d','DECIMATE');d.ratio=min(1,tri/len(F));aplica(o);v=coord(o);F=np.array([list(p.vertices) for p in o.data.polygons]);
    e=passo*.6;pt=lambda w:f([w[:,i] for i in range(3)])
    N=np.stack([pt(v+np.eye(3)[i]*e)-pt(v-np.eye(3)[i]*e) for i in range(3)],1);N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9
    g=np.cross(v[F[:,1]]-v[F[:,0]],v[F[:,2]]-v[F[:,0]]);
    if (g*N[F[:,0]]).sum()<0:F=F[:,::-1]
    ao=0;
    for h,p in((.006,.3),(.015,.35),(.035,.35)):ao=ao+p*np.clip(pt(v+N*h)/h,0,1)
    SAI[nome]=dict(v=v,n=N,f=F,ao=ao,m=attr(v,N) if attr else np.zeros(len(v)));print(nome,len(v),len(F),round(time.time()-t0,1),v.min(0).round(3),v.max(0).round(3),flush=True)
# ---------- capacete (frente = -z) ----------
def casca(q,o=0):
    x,y,z=q;a=eli(q,(0,.022,.014),(.121+o,.128+o,.152+o));b=eli(q,(0,-.062,.030),(.108+o,.080+o,.118+o));j=eli(q,(0,-.078,-.066),(.096+o,.056+o,.112+o));f=eli(q,(0,.045,-.045),(.104+o,.092+o,.112+o))
    return su(su(su(a,b,.05),j,.045),f,.04)
def olho(q):
    x,y,z=q;c=y-.012+x*x*1.3;return mx(L(mx(ab(x)-.070,0),mx(ab(c)-.018,0))-.031,z+.035)
def capac(q):
    x,y,z=q;ax=ab(x);d=casca(q);r=cap([ax,y,z],(.034,.122,-.085),(.040,.112,.125),.020,.014);r=su(r,cap([ax,y,z],(.105,.055,-.03),(.085,.055,.115),.018,.012),.03);d=su(d,r,.02)
    d=su(d,cap([ax,y,z],(0,.085,.150),(.050,.070,.140),.013,.009),.018)           # aba de trás
    d=su(d,cap([ax,y,z],(0,-.085,-.178),(.075,-.070,-.110),.016,.018),.03)           # queixeira
    i=casca(q,-.013);d=mx(d,-i);d=sb(d,olho(q),.008)
    v=mn(cap([ax,y,z],(.011,.147,-.050),(.012,.150,.045),.0095,.0075),cap([ax,y,z],(.068,.128,-.050),(.072,.122,.040),.0125,.008));v=mn(v,cap([ax,y,z],(.026,.135,.155),(.034,.095,.180),.0105));v=mn(v,cap([ax,y,z],(.055,.085,-.155),(.078,.080,-.125),.008))
    v=mn(v,cap([ax,y,z],(.016,-.086,-.205),(.050,-.082,-.180),.0115,.009));v=mn(v,cap([ax,y,z],(.088,-.070,-.135),(.108,-.062,-.075),.0125,.008));v=mn(v,cap([ax,y,z],(.020,-.098,-.19),(.050,-.094,-.165),.006))
    v2=np.where(casca(q)>-.024,v,1);d=sb(d,v2,.005);return si(d,-(y+.118+.10*mx(z,0)-.12*mx(-z-.05,0)),.006)
def visor(q):
    x,y,z=q;t=np.clip((-z-.085)/.15,0,1);w=.088-.026*t**2;yy=.116+.030*t-.045*t*t-x*x*(3.2-1.2*t);d=mx(ab(y-yy)*.8-.0036,ab(x)-w);d=mx(d,mx(-z-.232+x*x*3.5,z+.080));fu=mx(L(mx(ab(ab(x)-.034)-.007,0),mx(ab(z+.165)-.022,0))-.006,-1);d=sb(d,fu,.004);n=mx(ab(y-yy-.004)-.004,mx(ab(x)-.010,mx(-z-.215,z+.085)));return su(d,n,.008)
def ocul(q):
    x,y,z=q;c=casca(q,-.004);o=olho(q);return mx(mx(ab(c)-.007,o+.002),-(o+.013))
def lente(q):return mx(ab(casca(q,-.007))-.0025,olho(q)+.010)
def tira(q):
    x,y,z=q;c=capac(q);yy=y-.012-.03*np.clip(z+.02,0,.2);return mx(mx(ab(casca(q)-.004)-.0035,ab(yy)-.017),-z-.030)
esc=lambda v,N:np.where((casca(v.T)<-.0055),1.,0.)
if __name__=='__main__':
    qual=sys.argv[1].split(',')
    if 'cap' in qual:
        B=((-.15,-.16,-.25),(.15,.18,.20))
        malha('casca',capac,*B,.0032,5200,esc);malha('visor',visor,(-.10,.06,-.245),(.10,.15,-.07),.0022,900);malha('ocul',ocul,(-.13,-.07,-.20),(.13,.09,.0),.0025,900);malha('lente',lente,(-.13,-.07,-.20),(.13,.09,.0),.0025,300);malha('tira',tira,(-.15,-.06,-.05),(.15,.08,.19),.0025,700)
    if 'mochila' in qual:
        R=np.array([0,1.2817,.0347]);d0=np.load('sim0.npz');h=d0['v'];h=np.stack([h[:,0],h[:,2],-h[:,1]],1)-R
        import bpy as _b;limpa();o=obj('a',d0['v'],d0['f']);nn=np.empty(len(h)*3);o.data.vertices.foreach_get('normal',nn);nn=nn.reshape(-1,3);nn=np.stack([nn[:,0],nn[:,2],-nn[:,1]],1);tr=cKDTree(h)
        def camisa(q):
            s=q[0].shape;w=np.stack([a.ravel() for a in q],1);D,i=tr.query(w,k=4);dt=((w[:,None]-h[i])*nn[i]).sum(2).mean(1);return np.where(D[:,0]<.02,dt,np.sign(dt)*D[:,0]).reshape(s)
        def moch(q):
            x,y,z=q;ax=ab(x);c=camisa(q);t=(y+.19)/.36;w=.112-.030*np.clip(t-.45,0,1)-.01*np.clip(.3-t,0,1);
            b=cx([x/(w/.11),y,z],(0,-.005,-.165),(.11,.185,.062),.045);b=su(b,cx([x,y,z],(0,-.055,-.222),(.078,.095,.028),.024),.012);b=su(b,cx([x,y,z],(0,.095,-.205),(.062,.042,.030),.022),.012)
            b=mn(b,cx([ax,y,z],(.112,-.10,-.150),(.018,.075,.040),.014))
            for yy in(-.02,.055):b=sb(b,ab(L(y-yy,0*y)-.0)-.0022,.003)
            b=mx(b,-c+.004);al=fio([ax,y,z],curva([(0,.215,-.150),(.022,.208,-.150),(.030,.175,-.150)],4),.0065);b=mn(b,al)
            st=mx(mx(ab(c-.008)-.0065,ab(ax-.082-.06*mx(-y+.05,0))-.023),mx(-y-.11,mx(-z-.13,y-.30)));b=su(b,st,.008)
            pe=mx(mx(ab(c-.009)-.005,ab(y-.035)-.011),mx(ax-.09,-z+.02));b=mn(b,pe);ci=mx(mx(ab(c-.007)-.0055,ab(y+.150+.2*mx(z,0))-.016),0*x-1);return b
        def cor(v,N):x,y,z=v.T;return np.where((camisa([x,y,z])<.018)&(z>-.10),2.,np.where((ab(y-.0175)<.036)&(z<-.17),1.,0.))
        malha('mochila',moch,(-.19,-.21,-.27),(.19,.24,.19),.004,5200,cor)
        for nome,k,osso,c,r,na in(('joelho','sim1.npz',(.1085,.5064,-.0136),(0,-.005,.05),(.066,.090,.055),1600),('cotovelo','sim0.npz',(.4385,1.3844,.0105),(.01,0,-.035),(.070,.055,.040),1200)):
            dd=np.load(k);v=np.stack([dd['v'][:,0],dd['v'][:,2],-dd['v'][:,1]],1)-np.array(osso);limpa();o=obj('a',dd['v'],dd['f']);n2=np.empty(len(v)*3);o.data.vertices.foreach_get('normal',n2);n2=n2.reshape(-1,3);n2=np.stack([n2[:,0],n2[:,2],-n2[:,1]],1);t2=cKDTree(v)
            def pad(q,t2=t2,v=v,n2=n2,c=c,r=r):
                s=q[0].shape;w=np.stack([a.ravel() for a in q],1);D,i=t2.query(w,k=6);d=(((w[:,None]-v[i])*n2[i]).sum(2).mean(1)).reshape(s);e=eli(q,c,r);cas=si(ab(d-.007)-.009,e,.010);pl=si(ab(d-.017)-.006,eli(q,c,[a*.68 for a in r]),.006);return su(cas,pl,.004)
            def cp(v,N,c=c,r=r):return np.where(eli(v.T,c,[a*.70 for a in r])<0,1.,0.)
            a=np.array(c)-np.array(r)-.01;b=np.array(c)+np.array(r)+.01;malha(nome,pad,a,b,.0032,na,cp)
    if 'bike' in qual:
        bb=(0,.36,.13);sl=(0,.74,.33);ht=(0,.93,-.33);hb=(0,.80,-.38);R=.365
        def quadro(q):
            x,y,z=q;ax=ab(x);Q=[ax,y,z]
            def tb(p,r0,r1,ac=(1,1,1)):
                o=None;n=len(p)-1
                for i in range(n):c=cap(q,p[i],p[i+1],r0+(r1-r0)*i/n,r0+(r1-r0)*(i+1)/n,ac);o=c if o is None else mn(o,c)
                return o
            d=tb(curva([(0,.385,.10),(0,.505,-.045),(0,.665,-.215),(0,.805,-.355)],5),.040,.037,(1.12,1,1));t=tb(curva([(0,.735,.325),(0,.775,.12),(0,.835,-.11),(0,.905,-.325)],5),.021,.030,(.85,1,1));d=su(d,t,.035)
            d=su(d,cap(q,bb,sl,.027,.022),.030);d=su(d,cap(q,(0,.665,.295),(0,.80,.085),.013,.013),.025);d=su(d,cap(q,hb,ht,.036),.022)
            d=su(d,cap(q,(-.045,.36,.13),(.045,.36,.13),.034),.020)
            d=su(d,cap(q,(0,.60,.02),(0,.50,-.055),.024,.030),.03)       # base do amortecedor
            tr=mn(cap(Q,(.034,.365,.165),(.058,R,.6),.017,.013,(1.25,1,1)),cap(Q,(.030,.640,.290),(.056,R+.012,.6),.012,.011));tr=su(tr,cap(Q,(.056,R,.60),(.056,R,.612),.024),.02);tr=su(tr,cap(Q,(.0,.590,.335),(.040,.590,.330),.011),.018)
            tr=su(tr,cap(Q,(.036,.640,.290),(.030,.605,.195),.012),.012)
            d=mn(d,tr);fu=cap(q,(0,.96,-.342),(0,.77,-.392),.019);d=sb(d,mx(fu,-1),.004)
            fz=cap(Q,(.048,.44,.115),(.048,.56,-.02),.006);d=sb(d,fz,.006);return d
        malha('quadro',quadro,(-.10,.31,-.44),(.10,.99,.655),.0045,6500)
        def banco(q):
            x,y,z=q;t=np.clip((z-.25)/.29,0,1);w=.020+.056*np.clip((t-.35)/.55,0,1)**1.4;yy=.946+.016*np.clip((t-.6)/.4,0,1)-.010*np.clip(.15-t,0,1)/.15;b=L(mx(ab(x)-w,0),(y-yy+ab(x)*.18)*1.0,mx(ab(z-.395)-.125,0))-.017
            b=sb(b,L(x*1.0,(y-yy-.026))-.013+.02*np.clip(.3-t,0,1),.008);b=mx(b,-(y-yy+.013));tr=fio([ab(x),y,z],curva([(.012,.932,.275),(.020,.912,.32),(.021,.908,.40),(.032,.930,.49)],4),.0042);b=mn(b,tr)
            c=cx(q,(0,.905,.372),(.030,.013,.022),.006);return mn(mn(b,c),cap(q,(0,.735,.325),(0,.897,.374),.0145))
        malha('banco',banco,(-.10,.72,.24),(.10,.99,.56),.0032,1900,lambda v,N:np.where(v[:,1]<.925-0*v[:,0],1.,0.))
    old={}
    try:old=json.load(open('pecas.json'))
    except Exception:pass
    b=lambda a:base64.b64encode(a.tobytes()).decode()
    for k,o in SAI.items():
        e=float(np.abs(o['v']).max()*1.0001);old[k]=dict(e=round(e,5),p=b(np.round(o['v']/e*32767).astype('<i2')),n=b(np.round(o['n']*127).astype('i1')),a=b(np.round(np.clip(o['ao'],0,1)*255).astype('u1')),m=b(o['m'].astype('u1')),i=b(o['f'].astype('<u2')));np.savez('pc_%s.npz'%k,**o)
    json.dump(old,open('pecas.json','w'));open('../game/pecas.js','w').write('// Peças esculpidas no Blender: capacete, óculos, mochila, protetores, quadro e banco. Gerado; não editar à mão.\nconst PECAS='+json.dumps(old,separators=(',',':'))+';\n')
