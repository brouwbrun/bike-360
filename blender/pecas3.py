# Piloto principal: mochila com garrafa e bolso cargo. Uso: python3 pecas3.py mochila,bolso
import sys
ALVO=sys.argv[1].split(',');sys.argv=['x','nada']
src=open('pecas.py').read()
exec(src.split("    old={}")[0].replace("if __name__=='__main__':","if 1:"))
def tecido(k,osso):
    d=np.load(k);R=np.array(osso);h=d['v'];h=np.stack([h[:,0],h[:,2],-h[:,1]],1)-R
    limpa();o=obj('a',d['v'],d['f']);nn=np.empty(len(h)*3);o.data.vertices.foreach_get('normal',nn);nn=nn.reshape(-1,3);nn=np.stack([nn[:,0],nn[:,2],-nn[:,1]],1);tr=cKDTree(h)
    def f(q):
        s=q[0].shape;w=np.stack([a.ravel() for a in q],1);D,i=tr.query(w,k=6);dt=((w[:,None]-h[i])*nn[i]).sum(2).mean(1);return np.where(D[:,0]<.03,dt,np.sign(dt)*D[:,0]).reshape(s)
    return f
rb2=lambda a,b,w,h,r:L(mx(ab(a)-w+r,0),mx(ab(b)-h+r,0))+mn(mx(ab(a)-w+r,ab(b)-h+r),0)-r
if 'mochila' in ALVO:
    camisa=tecido('sim0.npz',(0,1.2817,.0347));GA=(-.153,-.165)
    def garrafa(q):
        x,y,z=q;r=L(x-GA[0],z-GA[1]);c=mx(r-.034+.0025*np.clip((ab(y-.0)-.0)<.012,0,1),ab(y+.045)-.105);c=mx(c,(r-.034)+mx(y-.045,0)*.8)
        t=mx(r-.0305,ab(y-.073)-.017);b=mx(r-.012,ab(y-.098)-.012);return mn(mn(c-.0,t),b)
    def moch(q):
        x,y,z=q;ax=ab(x);c=camisa(q);t=(y+.21)/.40;k=1-.17*np.clip((t-.62)/.38,0,1)**1.6
        b=cx([x/k,y,z],(0,-.010,-.180),(.133,.205,.080),.062)
        b=su(b,cx([x,y,z],(0,-.075,-.256),(.096,.108,.034),.028),.010)            # bolso da frente
        b=su(b,cx([x,y,z],(0,.100,-.246),(.080,.050,.026),.024),.010)             # bolso de cima
        s=rb2(x/k,y+.010,.112,.182,.070);b=sb(b,mx(ab(s)-.0022,z+.215),.003)       # zíper em volta
        p=rb2(x,y+.075,.080,.092,.034);b=sb(b,mx(ab(p)-.0018,z+.262),.003)
        for yy in(-.045,-.085,-.120):b=sb(b,mx(mx(ab(y-yy)-.0016,ax-.066),z+.27),.002)
        b=mn(b,mx(mx(ab(b)-.0045,ab(y-yy_)-.009),z+.20)) if 0 else b
        b=su(b,cx([ax,y,z],(.142,-.120,-.165),(.026,.078,.052),.020),.008)          # bolsos laterais
        b=sb(b,mx(L(x-GA[0],z-GA[1])-.0355,-(y+.150)),.003)
        b=mx(b,-c+.004)
        al=fio([ax,y,z],curva([(0,.232,-.165),(.026,.226,-.165),(.036,.188,-.165)],5),.0075);b=mn(b,al)
        pu=mn(cap([ax,y,z],(.008,.120,-.272),(.010,.098,-.276),.0040),cap([ax,y,z],(.004,.020,-.292),(.006,.002,-.294),.0036));b=mn(b,pu)
        st=mx(mx(ab(c-.009)-.0085,ab(ax-.086-.06*mx(-y+.05,0))-.026),mx(-y-.12,mx(-z-.13,y-.30)));b=su(b,st,.009)
        pe=mx(mx(ab(c-.010)-.0055,ab(y-.030)-.010),mx(ax-.085,-z+.02));b=mn(b,pe)
        return mn(b,garrafa(q))
    def cor(v,N):
        q=list(v.T);x,y,z=q;g=garrafa(q)<.0012;s=ab(rb2(x/1.0,y+.010,.112,.182,.070))<.004
        m=np.where((camisa(q)<.020)&(z>-.10),2.,0.);m=np.where((ab(rb2(x,y+.075,.080,.092,.034))<.004)&(z<-.25),1.,m);m=np.where((L(ab(x)-.009,y-.109)<.018)&(z<-.271),1.,m);return np.where(g,np.where(y>.052,4.,3.),m)
    malha('mochila',moch,(-.20,-.235,-.31),(.20,.255,.19),.0038,6400,cor);reao('mochila',moch,((.006,.3),(.018,.35),(.045,.35))) if 0 else None
if 'bolso' in ALVO:
    TH=eval(open('coxa.txt').read());calca=tecido('sim1.npz',TH)
    zc=.012;y0,y1=.590-TH[1],.790-TH[1]
    def bols(q):
        x,y,z=q;c=calca(q);lado=-(x-.018);yc=(y0+y1)/2
        a=si(ab(c-.006)-.012,mx(rb2(z-zc,y-yc,.066,(y1-y0)/2,.014),lado),.008)
        w=y-(y1-.004)-.10*(z-zc);f=si(ab(c-.0165)-.0065,mx(rb2(z-zc,w,.071,.030,.010),lado),.005);d=su(a,f,.003)
        s=mx(ab(rb2(z-zc,y-yc,.058,(y1-y0)/2-.008,.010))-.0010,w+.032);d=sb(d,mx(s,-(c-.012)),.0015)
        return sb(d,mx(ab(ab(w)-.024)-.0009,-(c-.018)) if 0 else 0*d+1,.001)
    def cb(v,N):
        x,y,z=v.T;w=y-(y1-.004)-.10*(z-zc);return np.where((ab(z-zc-.027-.10*(y-y0))<.0135)&(w<-.031)&(y>y0+.010)&(calca([x,y,z])>.010),3.,0.)
    malha('bolso',bols,(-.02,y0-.03,-.13),(.16,y1+.06,.15),.0030,2200,cb,1)
exec("if 1:\n    old={}"+src.split("    old={}")[1])
