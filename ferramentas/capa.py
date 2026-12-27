import base64,io
from PIL import Image,ImageDraw,ImageFont
from rig import pagina
from cenas import JS
with pagina(1200,630) as c:
    c.evaluate(JS+"0");c.evaluate("fase(1)");c.wait_for_function('window.pr')
    c.evaluate("()=>{ini(1);RS.forEach(r=>r.s+=300);man=trq(1,.75,.4,3.4);ate(p=>p.s>SALTOS[3].s&&p.tAr>1.3);const pc=poeCamera;poeCamera=(p,d,t)=>{pc(p,d,t);cam.setViewOffset(1200,630,-250,0,1200,630);cam.updateMatrixWorld()}}")
    c.evaluate("quadroF(.3)");im=Image.open(io.BytesIO(base64.b64decode(c.evaluate("quadroF(.3,.95)")))).convert('RGB')
W,H=im.size;l=Image.new('RGBA',(W,H));d=ImageDraw.Draw(l);f=lambda t:ImageFont.truetype('/usr/share/fonts/truetype/google-fonts/ofl/archivoblack/ArchivoBlack-Regular.ttf',t)
for dx,cor in((5,(13,21,25,150)),(0,None)):
    d.text((70+dx,170+dx),'BIKE',font=f(150),fill=cor or (255,255,255,255));d.text((70+dx,315+dx),'360°',font=f(150),fill=cor or (255,211,26,255))
l=l.transform((W,H),Image.AFFINE,(1,.16,-.16*320,0,1,0),Image.BICUBIC);im.paste(l,(0,0),l);im.save('bike-360/jogo/capa.jpg',quality=84,optimize=True)
q=im.crop((560,40,1130,610)).resize((512,512),Image.LANCZOS);q.save('bike-360/jogo/icone.png')
