import numpy as np,cv2,base64,io
from PIL import Image
for f in range(4):
    c=cv2.imread('mt%d_cor.png'%f)[...,::-1][...,:3];v=cv2.imread('mt%d_vis.png'%f,0);H,W=v.shape
    m=v<8;c=c.copy()
    # preenche o céu com a cor da crista logo abaixo
    idx=np.where(~m,np.arange(H)[:,None],H);idx=np.minimum.accumulate(idx[::-1],0)[::-1];idx=np.minimum(idx+1,H-1);c=np.where(m[...,None],np.take_along_axis(c,idx[...,None].repeat(3,2),0),c).astype('u1')
    a=np.where(m,26,51+204*(v/255.)).astype('f4');rgba=np.dstack([c.astype('f4'),a])
    hs=[]
    for k in(0,1):
        s=k*W//2;p=np.concatenate([rgba,rgba[:,:16]],1);p=np.concatenate([rgba[:,-16:],p],1)[:,s:s+W//2+32];p=cv2.resize(p,(4096,H),interpolation=cv2.INTER_AREA);hs.append(p)
    im=Image.fromarray(np.clip(np.concatenate(hs,0)+.5,0,255).astype('u1'),'RGBA');b=io.BytesIO();im.save(b,'WEBP',quality=80,alpha_quality=85,method=5);open('../game/monte%d.js'%f,'w').write('// Montanhas do horizonte: relevo com erosão, renderizado no Blender.\nMONTE[%d]="data:image/webp;base64,%s";\n'%(f,base64.b64encode(b.getvalue()).decode()));print(f,im.size,len(b.getvalue()))
