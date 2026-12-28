import base64,numpy as np,cv2
from riga import pagina
from cenas import JS
from PIL import Image
W,H=900,680
with pagina(W,H) as c:
    c.on('pageerror',lambda e:print('ERRO',e));c.evaluate(JS+"0");c.evaluate("fase(0)");c.wait_for_function('window.pr')
    c.evaluate("""()=>{ini(1);ate(p=>p.s>24);RS.forEach(r=>r.s+=400);mundo.visible=false;pistaG.visible=false;poeira.visible=false;const d=g.desenha,sc=ren.setClearColor.bind(ren);const MB=new THREE.MeshBasicMaterial({color:0xffffff,side:2});const p=P;p.v=8;p.pit=0;p.lean=0;p.bal=0;p.bx=0;p.gira=0;p.yaw=0;rivais.forEach(b=>b.g.visible=false);
      window.tira=(o,ped,giro,corpo,fd)=>{P.v=0;eu.g.position.set(0,0,0);eu.g.rotation.set(0,0,0);eu.corpo.rotation.set(0,0,0);eu.corpo.position.set(0,0,0);eu.ped=ped;Object.assign(eu.mv||(eu.mv={}),{q:o.q??.3,v:0,ar:!!o.ar,vy:0,s:0,vel:o.v,ac:0,cab:o.cab||0,ola:0,px:0,vx:0});eu.anima(1.3,Object.assign({v:8,dt:0,gira:0,ar:0,ag:.3,bx:0,mn:0,mt:0,tw:0,pit:0,lean:0,wp:0,vy:0,ab:0,asa:0,hs:0,jl:99,id:0},o));eu.rt.rotation.x=eu.rf.rotation.x=-giro;eu.g.updateMatrixWorld(true);
        cam.position.set(7.2,1.25,.22);cam.up.set(0,1,0);cam.lookAt(0,.98,.22);cam.fov=18.6;cam.updateProjectionMatrix();cam.updateMatrixWorld();P.x=0;P.y=0;P.s=0;VP=P;cena.overrideMaterial=fd?MB:null;eu.g.traverse(o=>{if(o.isMesh&&o.material.alphaTest>0)o.visible=!fd});d(1/30);lente=0;d(1/30);return document.getElementById('c').toDataURL('image/png').slice(22)}}""")
    def f(o,ped,giro):
        r=[]
        c.evaluate("()=>{tira(%s,%f,%f,0,0)}"%(o,ped,giro))
        for fd in('0','1'):r.append(cv2.imdecode(np.frombuffer(base64.b64decode(c.evaluate("()=>tira(%s,%f,%f,0,%s)"%(o,ped,giro,fd))),'u1'),1)[...,::-1].astype('f4'))
        a=np.clip((r[1].min(2)-20)/150,0,1);return np.dstack([r[0],a*255])
    F=[f('{}',-i/12*6.2832,i/12*6.2832/3) for i in range(12)]
    S=[f(o,0,k*.3) for k,o in enumerate(("{q:1.05,v:16}","{q:-.3,v:16}","{ar:1,ab:1,hs:40,vy:5,q:.7,v:16}","{ar:1,ab:1,hs:40,vy:5,q:.5,v:16,mn:1,mt:.5,ms:0}","{ar:1,ab:1,hs:40,vy:5,q:.4,v:16,mn:1,mt:1,ms:0}"))]
    np.save('/tmp/spr.npy',np.stack(F+S).astype('u1'))
    b=np.concatenate([np.concatenate([np.concatenate(list((s[...,:3]*s[...,3:]/255+np.array([90,120,150])*(1-s[...,3:]/255)) for s in q),1)],0) for q in((F+S)[:6],(F+S)[11:17])],0);cv2.imwrite('spr.jpg',cv2.resize(b[...,::-1].astype('f4'),None,fx=.4,fy=.4,interpolation=cv2.INTER_AREA))
