import numpy as np,cv2,base64,re
from PIL import Image,ImageFilter
rng=np.random.default_rng(4)
P=Image.open('/tmp/pl0.webp').convert('RGBA');cel=lambda i:P.crop((i%4*512+8,i//4*512+8,i%4*512+504,i//4*512+512))
def tinge(im,cor,k,ganho=1,topo=None):
    a=np.array(im).astype('f4');a[...,:3]=a[...,:3]*ganho*(1-k)+np.array(cor)*k
    if topo is not None:h=np.linspace(1,0,a.shape[0])[:,None,None]**1.5;a[...,:3]+=np.array(topo)*h*(a[...,:3].mean(2,keepdims=True)/90)
    return Image.fromarray(np.clip(a,0,255).astype('u1'),'RGBA')
# montanhas
S=np.load('/tmp/spr.npy');n=len(S);al=S[...,3].max(0);ys,xs=np.where(al>30);print('caixa',xs.min(),xs.max(),ys.min(),ys.max())
x0,x1,y0,y1=max(0,xs.min()-6),min(900,xs.max()+6),max(0,ys.min()-6),min(680,ys.max()+4);fw=440;fh=round(fw*(y1-y0)/(x1-x0));T=Image.new('RGBA',(fw*6,fh*3))
for i in range(n):
    a=S[i][y0:y1,x0:x1].astype('f4');a[...,:3]=np.clip(((a[...,:3]/255)**.80)*255*np.array([1.10,1.0,.92]),0,255);al2=a[...,3:]/255;p=cv2.resize(np.dstack([a[...,:3]*al2,a[...,3]]),(fw,fh),interpolation=cv2.INTER_AREA);p[...,:3]/=np.maximum(p[...,3:]/255,.02);T.paste(Image.fromarray(np.clip(p,0,255).astype('u1'),'RGBA'),(i%6*fw,i//6*fh))
T.save('game/ab-piloto.webp',quality=86,method=6);print('piloto',T.size,fw,fh,n)
c=cv2.imread('bl/mt0_cor.png')[...,::-1][...,:3];v=cv2.imread('bl/mt0_vis.png',0);H,W=v.shape;pp=W/360;u0=int(W/2-62*pp);u1=int(W/2+58*pp);t0=int((29-21)*pp);t1=int((29+9)*pp);cc=c[t0:t1,u0:u1].astype('f4');vv=v[t0:t1,u0:u1].astype('f4')/255
m=(vv>.03).astype('f4');k=np.clip(vv**.5*1.1,0,.93)[...,None];h=np.linspace(0,1,cc.shape[0])[:,None,None];nev=np.array([246,176,120])*(1-h)+np.array([226,150,120])*h;o=(cc*np.array([1.25,1.0,.86])*k+nev*(1-k));fa=np.clip((h[...,0]-.62)/.36,0,1);o=o*(1-fa[...,None])+np.array([222,148,118])*fa[...,None]
o=np.dstack([o,cv2.GaussianBlur(m,(0,0),.8)*255]);o=cv2.resize(o,(1700,round(1700*o.shape[0]/o.shape[1])),interpolation=cv2.INTER_AREA);Image.fromarray(np.clip(o,0,255).astype('u1'),'RGBA').save('game/ab-serra.webp',quality=82,method=6);print('serra',o.shape)
def tira_(w,h):return Image.new('RGBA',(w,h))
def cola(D,im,x,y):
    w=D.size[0]
    for d in(-w,0,w):
        if -im.size[0]<x+d<w:D.alpha_composite(im,(max(0,x+d),y),(max(0,-(x+d)),0)) if x+d<0 else D.alpha_composite(im.crop((0,0,min(im.size[0],w-(x+d)),im.size[1])),(x+d,y))
# mata ao fundo
D=tira_(1600,420)
for cam,(q,al_,cor,k,g) in enumerate(((26,(190,290),(178,104,84),.62,.7),(22,(250,380),(70,38,40),.42,.55))):
    for i in range(q):
        im=cel(int(rng.choice([4,5,6,7,13,14,0,2],p=[.2,.2,.13,.13,.12,.1,.06,.06])));h=int(rng.integers(*al_));im=im.resize((h,h),Image.LANCZOS)
        if rng.random()<.5:im=im.transpose(0)
        cola(D,tinge(im,cor,k,g,(50,26,8)),int(rng.integers(0,1600)),420-h-(0 if cam else 14))
a=np.array(D);y=np.arange(420)[:,None];base=np.clip((y-388-6*np.sin(np.arange(1600)/1600*2*np.pi*5)[None])/8,0,1);a=a.astype('f4');a[...,:3]=a[...,:3]*(1-base[...,None])+np.array([52,30,30])*base[...,None];a[...,3]=np.maximum(a[...,3],base*255);Image.fromarray(a.astype('u1'),'RGBA').save('game/ab-mata.webp',quality=80,method=6)
# chão da trilha em corte
s=open('game/fotos.js').read();ter=re.search(r"'ter':\s*['\"`]data:image/\w+;base64,([^'\"`]+)",s);import io
t=np.array(Image.open(io.BytesIO(base64.b64decode(ter.group(1)))).convert('RGB').resize((800,800),Image.LANCZOS)).astype('f4');w=1600;g=np.tile(t,(1,2,1))[:300];X=np.arange(w)/w*2*np.pi
top=44+5*np.sin(X*3)+3*np.sin(X*7+1)+1.6*np.sin(X*23)+1.2*np.sin(X*41+2);yy=np.arange(300)[:,None];d=yy-top[None];alp=np.clip(d+.5,0,1);lu=np.exp(-np.clip(d,0,None)/16)*1.25+.34*np.exp(-np.clip(d,0,None)/120);g=g*np.array([1.25,.80,.55])*lu[...,None]*1.15
G_=Image.fromarray(np.dstack([np.clip(g,0,255),alp*255]).astype('u1'),'RGBA');D=tira_(w,300);
for i in range(70):
    k=int(rng.choice([11,12,15,9,10],p=[.36,.22,.30,.06,.06]));h=int(rng.integers(26,62));im=cel(k);bb=im.getbbox();im=im.crop(bb);im=im.resize((max(4,int(h*im.size[0]/im.size[1])),h),Image.LANCZOS);x=int(rng.integers(0,w));y=int(top[x%w])-h+7
    if y>=0:cola(D,tinge(im,(120,70,20),.25,.85,(70,45,0)),x,y)
D.alpha_composite(G_);D.save('game/ab-chao.webp',quality=82,method=6)
import os;print({f:os.path.getsize('game/'+f) for f in('ab-piloto.webp','ab-serra.webp','ab-mata.webp','ab-chao.webp')})
bg=Image.new('RGBA',(1700,1100),(240,170,120,255));bg.alpha_composite(Image.open('game/ab-serra.webp').convert('RGBA'),(0,0));bg.alpha_composite(Image.open('game/ab-mata.webp').convert('RGBA'),(0,330));bg.alpha_composite(Image.open('game/ab-chao.webp').convert('RGBA'),(0,720));q=Image.open('game/ab-piloto.webp').convert('RGBA');bg.alpha_composite(q.crop((0,0,fw,fh)),(100,764-fh+2));bg.alpha_composite(q.crop((fw*4,fh*2,fw*5,fh*3)),(700,500-fh+60));bg.alpha_composite(q.crop((fw,fh*2,fw*2,fh*3)),(1200,764-fh+2));bg.convert('RGB').save('ab.jpg')
