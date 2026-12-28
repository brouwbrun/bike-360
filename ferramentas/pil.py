from riga import pagina
from cenas import JS
import sys
from PIL import Image
AN=[2.75,1.57,0.4,4.5]
ALT=float(sys.argv[2]) if len(sys.argv)>2 else 1.15;FOV=float(sys.argv[3]) if len(sys.argv)>3 else 26
def fotos(sai='/tmp/pil.png',an=AN,z=1,w=520,h=760):
    with pagina(w,h) as c:
        c.on('pageerror',lambda e:print('ERRO',str(e)[:300]))
        c.on('console',lambda m:print('CON',m.text[:400]) if m.type=='error' else 0)
        c.evaluate(JS+"0");c.evaluate("window.QUEM=%s"%(sys.argv[4] if len(sys.argv)>4 else 0));c.evaluate("abreGaragem('roupa');document.querySelectorAll('.menu').forEach(x=>x.style.visibility='hidden')")
        I=[]
        c.wait_for_timeout(1500)
        for k,a in enumerate(an):
            c.evaluate("a=>{VG.a=a;VG.v=0;VG.t=.25;VG.solto=0;VG.pega=1;cSuave=null;simula(.016);if(!window.oC){oC=1;poeCamera=(p)=>{const y=p.yaw+VG.a,D=3,H=%s;cam.position.set(p.x-Math.sin(y)*D,p.y+H+.35,-p.s+Math.cos(y)*D);cam.up.set(0,1,0);cam.lookAt(p.x,p.y+H,-p.s);cam.fov=%s;cam.updateProjectionMatrix();mao.visible=false;[eu,...rivais].forEach((b,i)=>{b.g.visible=i==QUEM;if(i==QUEM&&i)poeModelo(b,p,1.3,0)});eu.pov(false)}}simula(.016);for(let i=0;i<3;i++)desenha(.016)}"%(ALT,FOV),a)
            c.screenshot(path='/tmp/p%d.png'%k);I.append(Image.open('/tmp/p%d.png'%k).convert('RGB'))
        o=Image.new('RGB',(w*len(I),h));[o.paste(i,(w*k,0)) for k,i in enumerate(I)];o.save(sai)
if __name__=='__main__':fotos(z=float(sys.argv[1]) if len(sys.argv)>1 else 1)
