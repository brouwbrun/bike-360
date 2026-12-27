from rig import pagina
from cenas import JS
with pagina(300,530) as c:
    c.on('pageerror',lambda e:print('ERRO',e));c.evaluate(JS+"0");c.evaluate("fase(0)");c.wait_for_function('window.pr')
    print(c.evaluate("""()=>{ini(1);ate(p=>p.s>SALTOS[0].s-8);const o=[];for(let i=0;i<150;i++){passo1(1/60);if(i%6==0){const p=g.P,d=Math.hypot(cam.position.x-p.x,cam.position.y-p.y-1,cam.position.z+p.s);o.push([p.s.toFixed(0),p.ar?p.tAr.toFixed(2):'-',ts.toFixed(2),d.toFixed(1),cam.fov.toFixed(0),(1/(d*Math.tan(cam.fov*Math.PI/360))).toFixed(2)].join(' '))}}return o.join(' | ')}"""))
    for m in(1,2):print(m,c.evaluate("""m=>{ini(m);let n=0,perto=0,mn=9,peq=0,ob=0;for(let i=0;i<60*200&&estado=='jogo';i++){passo1(1/60);const p=g.P;if(p.queda>0||p.asa||!isFinite(p.x+cam.position.x+cam.fov))continue;n++;const d=Math.hypot(cam.position.x-p.x,cam.position.y-p.y-1,cam.position.z+p.s),t=1/(d*Math.tan(cam.fov*Math.PI/360));mn=Math.min(mn,t);if(t<.38)peq++;for(const r of RS){const a=Math.hypot(cam.position.x-r.x,cam.position.y-r.y-1,cam.position.z+r.s);if(a<1.4&&rivais[RS.indexOf(r)].g.visible)ob++}}return[estado,n,'menor',mn.toFixed(2),'pequeno',peq,'na frente',ob]}""",m))
