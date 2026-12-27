import base64,subprocess
from rig import pagina
from cenas import JS
with pagina(300,360) as c:
    c.on('pageerror',lambda e:print('ERRO',e));c.evaluate(JS+"0");c.evaluate("fase(0)");c.wait_for_function('window.pr')
    c.evaluate("""()=>{window.po=poeCamera;poeCamera=(p,dt,t)=>{po(p,dt,t);const a=window.an??1.57;cam.position.set(p.x+Math.sin(a)*4.2,p.y+1.2,-p.s+Math.cos(a)*4.2);cam.up.set(0,1,0);cam.lookAt(p.x,p.y+.8,-p.s);cam.fov=36;cam.updateProjectionMatrix();cam.updateMatrixWorld()};const d=g.desenha;g.desenha=x=>{const v=P.v;P.v=0;d(x);P.v=v};mundo.visible=false;pistaG.visible=false}""")
    i=0
    for pre,pas,an in(("ini(1);ate(p=>p.s>5)",9,1.57),("ini(1);RS.forEach(r=>r.s+=200);ate(p=>p.s>SALTOS[0].s-22)",4,1.57),("ate(p=>p.tAr>1.2);ate(p=>p.y-solo(p.x,p.s)<11)",3,1.57),("ini(1);ate(p=>p.s>120&&Math.abs(p.lean)>.3)",8,0)):
        c.evaluate("()=>{window.an=%s;%s}"%(an,pre))
        for k in range(8):
            c.evaluate("()=>{for(let i=0;i<%d;i++)passo1(1/60)}"%pas);open(f'/tmp/w{i:02d}.jpg','wb').write(base64.b64decode(c.evaluate("quadroF(.001)")));i+=1
subprocess.run("ffmpeg -v error -y -i /tmp/w%02d.jpg -vf scale=240:-1,tile=8x4 mov.jpg",shell=True)
