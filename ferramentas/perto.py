import base64,sys,subprocess
from rig import pagina
from cenas import JS
out=sys.argv[1]
with pagina(600,760) as c:
    c.on('pageerror',lambda e:print('ERRO',e));c.on('console',lambda m:print(m.text[:900]) if m.type in('error','warning') and 'ERR_' not in m.text else 0)
    c.evaluate(JS+"0");c.evaluate("fase(0)");c.wait_for_function('window.pr')
    c.evaluate("()=>{ini(1);ate(p=>p.s>150);window.po=poeCamera;poeCamera=(p,dt,t)=>{po(p,dt,t);if(window.vista){const[a,d,h,fy,f]=vista,c=p.y+fy;cam.position.set(p.x+Math.sin(a)*d,c+h,-p.s+Math.cos(a)*d);cam.up.set(0,1,0);cam.lookAt(p.x,c,-p.s);cam.fov=f;cam.updateProjectionMatrix();cam.updateMatrixWorld();}};const d=g.desenha;g.desenha=x=>{const v=P.v;P.v=0;d(x);P.v=v};RS.forEach(r=>{r.s-=60})}")
    V=[[.5,3.0,.7,.75,42],[1.57,3.0,.2,.75,48],[2.7,2.6,.5,.8,46],[0,1.6,.7,1.05,42],[.6,1.5,.5,1.2,40],[2.2,1.9,.3,1.1,40]]
    for i,v in enumerate(V):
        c.evaluate("v=>{window.vista=v}",v);d=c.evaluate("quadroF(.02)");open(f'/tmp/z{i}.jpg','wb').write(base64.b64decode(d))
    c.evaluate("()=>{const v={...visual(),camisa:0xb8b8b8,calca:0x888888};eu.veste(v);window.vista=[.6,1.7,.5,1.0,40]}");c.set_viewport_size({'width':1000,'height':1000});c.evaluate("tamanho()");open('/home/claude/cinza.jpg','wb').write(base64.b64decode(c.evaluate("quadroF(.02)")))
subprocess.run(f"ffmpeg -v error -y -i /tmp/z%d.jpg -vf scale=600:-1,tile=3x2 {out}",shell=True)
