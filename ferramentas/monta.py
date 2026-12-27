import cv2,numpy as np,subprocess,sys
from PIL import Image,ImageDraw,ImageFont
W,H=1080,1920
G='/usr/share/fonts/truetype/google-fonts/ofl/'
AB=G+'archivoblack/ArchivoBlack-Regular.ttf'
def f(t):return ImageFont.truetype(AB,t)
AM=(255,211,26);BR=(255,255,255);ES=(13,21,25)
def camada(des,incl=.16):
    im=Image.new('RGBA',(W,H),(0,0,0,0));des(ImageDraw.Draw(im))
    if incl:im=im.transform((W,H),Image.AFFINE,(1,incl,-incl*H*float(getattr(des,'y',.8)),0,1,0),Image.BICUBIC)
    a=np.array(im);al=a[...,3];ys,xs=np.where(al>0);y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1
    # sombra suave
    s=cv2.GaussianBlur(cv2.resize(al,(W//4,H//4),interpolation=cv2.INTER_AREA),(0,0),6);s=cv2.resize(s,(W,H)).astype(np.float32)/255*.55
    m=70;y0,y1,x0,x1=max(0,y0-m),min(H,y1+m),max(0,x0-m),min(W,x1+m)
    A=al[y0:y1,x0:x1].astype(np.float32)/255;S=s[y0:y1,x0:x1];rgb=a[y0:y1,x0:x1,:3].astype(np.float32)
    aa=A+S*(1-A);pm=rgb*A[...,None]+np.array(ES,np.float32)*(S*(1-A))[...,None]
    return pm,aa,x0,y0
def poe(q,c,op=1,dx=0,dy=0):
    pm,a,x,y=c;x=int(x+dx);y=int(y+dy);h,w=a.shape;X0,Y0,X1,Y1=max(0,x),max(0,y),min(W,x+w),min(H,y+h)
    if X1<=X0 or Y1<=Y0 or op<=0:return
    r=q[Y0:Y1,X0:X1];p=pm[Y0-y:Y1-y,X0-x:X1-x]*op;b=a[Y0-y:Y1-y,X0-x:X1-x,None]*op
    r[:]=np.clip(r*(1-b)+p,0,255).astype(np.uint8)
def rot(txt,y,t,cor=BR,x=84,fundo=None):
    def d(D):
        if fundo:
            b=D.textbbox((x,y),txt,font=f(t));D.rectangle((b[0]-26,b[1]-18,b[2]+26,b[3]+18),fill=fundo+(255,))
        D.text((x,y),txt,font=f(t),fill=cor+(255,))
    d.y=(y+t/2)/H;return camada(d)
def cen(L):
    def d(D):
        for txt,y,t,cor in L:
            w=D.textlength(txt,font=f(t));D.text(((W-w)/2,y),txt,font=f(t),fill=cor+(255,))
    d.y=(L[0][1]+L[0][2]/2)/H;return camada(d)
Y=1400
titulo=cen([('BIKE',560,300,BR),('360°',830,300,AM)])
# (camada, início, fim)
T=[(rot('Segura firme.',Y,92),4,44),
(rot('Cânion',Y,120,AM),98,142),(rot('Superman',Y,120),150,226),
(rot('Neve',Y,120,AM),230,274),(rot('Tailwhip',Y,120),282,358),
(rot('Noite',Y,120,AM),362,406),(rot('Tabletop',Y,120),414,478),
(rot('Serra',Y,120,AM),482,526),(rot('Voo de asa',310,112),532,598),(rot('Pouso no alvo',310,98),602,646),
(rot('Replay',300,74,ES,84,AM),650,754),(rot('Mortal com',Y-10,92),660,754),(rot('superman',Y+95,92),663,754)]
fim=cen([('BIKE',600,250,BR),('360°',825,250,AM)]);fim2=cen([('4 descidas. 5 manobras.',1170,58,BR),('Jogue direto no navegador.',1255,58,AM)])
SEQ=[('a',12,96),('b',0,48),('c',0,84),('d',0,48),('e',0,84),('f',0,48),('g',0,72),('h',0,48),('i',0,72),('m',0,48),('j',0,108),('k0',0,12),('k1',0,12),('k2',0,12),('k3',0,12)]
NOITE={'f','g','k2'}
lut=np.clip(255*(np.arange(256)/255.)**(1/1.28)*1.04,0,255).astype(np.uint8)
def eas(k):k=min(1,max(0,k));return 1-(1-k)**3
def aplica(q,i,n,loc,so=None):
    if n in NOITE:q=cv2.LUT(q,lut)
    if i>=96 and loc<7:  # batida de zoom no corte
        z=1+.09*(1-eas((loc+1)/7));q=cv2.warpAffine(q,np.float32([[z,0,W/2*(1-z)],[0,z,H/2*(1-z)]]),(W,H),flags=cv2.INTER_LINEAR)
    for c,a,b in T:
        if a<=i<b:
            k=eas((i-a+1)/7);s=eas((b-i)/5);poe(q,c,min(k,s),dx=-160*(1-k))
    if 48<=i<96:
        k=eas((i-47)/6);s=eas((96-i)/4);poe(q,titulo,min(1,k*1.4,s),dy=-60*(1-k)+ (i-48)*.5)
        if i<51:q=cv2.addWeighted(q,1-.28*(51-i),np.full_like(q,255),.28*(51-i),0)
    return q
def base():
    i=0;ult=None
    for n,ini,q in SEQ:
        p=subprocess.Popen(['ffmpeg','-v','error','-i',f'vid/{n}.mp4','-f','rawvideo','-pix_fmt','rgb24','-'],stdout=subprocess.PIPE)
        for k in range(ini+q):
            d=p.stdout.read(W*H*3)
            if k<ini:continue
            fr=np.frombuffer(d,np.uint8).reshape(H,W,3).copy();ult=fr;yield i,n,k-ini,fr;i+=1
        p.stdout.close();p.wait()
    p=cv2.resize(ult,(W//4,H//4),interpolation=cv2.INTER_AREA);bl=cv2.resize(cv2.GaussianBlur(p,(0,0),9),(W,H));esc=cv2.addWeighted(bl,.30,np.full_like(bl,ES),.70,0)
    for k in range(90):yield i,'fim',k,cv2.addWeighted(ult,1-eas(k/10),esc,eas(k/10),0);i+=1
if __name__=='__main__':
    ver=[int(x) for x in sys.argv[1].split(',')] if len(sys.argv)>1 else None
    if not ver:o=subprocess.Popen(f'ffmpeg -v error -y -f rawvideo -pix_fmt rgb24 -s {W}x{H} -r 30 -i - -i trilha.wav -map 0:v -map 1:a -vf scale=out_color_matrix=bt709:out_range=tv,format=yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:v libx264 -preset medium -crf 19 -maxrate 16M -bufsize 32M -c:a aac -b:a 192k -shortest -movflags +faststart tmp_final.mp4',shell=True,stdin=subprocess.PIPE)
    for i,n,loc,q in base():
        if ver and i not in ver:continue
        q=q if n=='fim' else aplica(q,i,n,loc)
        if n=='fim':
            k=eas((loc-2)/9);poe(q,fim,k,dy=50*(1-k));k=eas((loc-12)/9);poe(q,fim2,k,dy=40*(1-k))
        if ver:cv2.imwrite(f'v_{i:03d}.jpg',cv2.resize(q,(360,640),interpolation=cv2.INTER_AREA)[...,::-1])
        else:o.stdin.write(q.tobytes())
    if not ver:
        o.stdin.close()
        if o.wait()==0:import os;os.rename('tmp_final.mp4','Bike 360 - apresentacao.mp4')
