from riga import pagina
from cenas import JS
from PIL import Image,ImageDraw,ImageFont
import base64,io
J='/home/claude/bike-360/jogo/'
T=r"""()=>{window.trio=(s,ang,D,H,fov,lk,off)=>{ini(1);ate(p=>p.s>s-30);for(let i=0;i<60;i++){const e=ent;e.lane=0;piloto(P,e);e.pulo=false;RS.forEach((r,k)=>{r.s=P.s+[-1.2,-2.7][k];r.x=eixoX(r.s)+[1.55,-1.5][k];r.y=solo(r.x,r.s);r.v=P.v;r.queda=0;r.ar=false;r.yaw=P.yaw;r.gira=P.gira=.35*Math.sign(ang)*-1;r.bal=0;r.vb=0});simula(1/60)}
 P.v=9;RS.forEach(r=>r.v=9);RP=null;const pc=poeCamera;poeCamera=(p)=>{const y=p.yaw+ang;cam.position.set(p.x-Math.sin(y)*D,p.y+H,-p.s+Math.cos(y)*D);cam.up.set(0,1,0);cam.lookAt(p.x+off,p.y+lk,-p.s);cam.fov=fov;cam.updateProjectionMatrix();if(window.VO)cam.setViewOffset(...VO);cam.updateMatrixWorld();mao.visible=false;[eu,...rivais].forEach(b=>b.g.visible=true);eu.pov(false)};
 RS.forEach((r,k)=>{r.lean=P.lean=.10;});simula(.0001);[eu,...rivais].forEach((b,i)=>poeModelo(b,[P,...RS][i],agora+i,0));for(let i=0;i<3;i++)desenha(1/60);poeCamera=pc;cam.clearViewOffset();return $('c').toDataURL('image/jpeg',.96).slice(23)}}"""
im=lambda c,a:Image.open(io.BytesIO(base64.b64decode(c.evaluate("trio(%s)"%a)))).convert('RGB')
F=[(760,2.75,5.4,1.15,34,1.0,0),(905,-2.7,5.4,1.0,34,1.0,0),(640,-2.75,5.4,1.2,34,1.0,0),(1300,-2.75,5.4,1.1,34,1.0,0)]
with pagina(1200,680) as c:
    c.on('pageerror',lambda e:print('ERRO',str(e)[:200]))
    c.evaluate(JS+"0");c.evaluate(T)
    for f,a in enumerate(F):
        c.evaluate("fase(%d)"%f);c.wait_for_function('window.pr');q=im(c,','.join(map(str,a)))
        q.resize((600,340),Image.LANCZOS).save(J+'fase%d.jpg'%f,quality=82,optimize=True);print(f)
        
        if f==0:
            c.set_viewport_size({'width':1200,'height':630});c.wait_for_timeout(300);c.evaluate("window.VO=[1200,630,-230,0,1200,630];0");h=im(c,'760,2.75,5.6,1.15,34,1.0,0');h.save('/tmp/hero.png');c.evaluate("window.VO=null;0");c.set_viewport_size({'width':512,'height':512});c.wait_for_timeout(300)
            ic=im(c,'760,2.75,2.5,1.45,30,1.25,0');ic.save('/tmp/ic.png');ic.resize((360,360),Image.LANCZOS).quantize(220,dither=1).save(J+'icone.png',optimize=True)
            l=Image.new('RGBA',(1200,630));d=ImageDraw.Draw(l);fo=lambda t:ImageFont.truetype('/usr/share/fonts/truetype/google-fonts/ofl/archivoblack/ArchivoBlack-Regular.ttf',t)
            for dx,co in((5,(13,21,25,170)),(0,None)):
                d.text((70+dx,170+dx),'BIKE',font=fo(140),fill=co or (255,255,255,255));d.text((70+dx,305+dx),'360°',font=fo(140),fill=co or (255,211,26,255))
            l=l.transform((1200,630),Image.AFFINE,(1,.16,-.16*320,0,1,0),Image.BICUBIC);h.paste(l,(0,0),l);h.save(J+'capa.jpg',quality=84,optimize=True);c.set_viewport_size({'width':1200,'height':680});c.wait_for_timeout(300)
