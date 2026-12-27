import base64,io
from PIL import Image
from rig import pagina
from cenas import JS
with pagina(1200,680) as c:
    c.evaluate(JS+"0")
    for f,pre in((0,"ini(1);ate(p=>p.s>SALTOS[3].s-9);man=trq(1,0,.4,3);ate(p=>p.ar&&p.tAr>1.55)"),(1,"ini(1);RS.forEach(r=>r.s+=300);ate(p=>p.s>SALTOS[0].s-9);man=trq(4,0,.4,3);ate(p=>p.ar&&p.tAr>1.2)"),(2,"ini(1);ate(p=>p.s>112)"),(3,"ini(1);ate(p=>p.s>SALTOS[3].s-55)")):
        c.evaluate("fase(%d)"%f);c.wait_for_function('window.pr');c.evaluate("()=>{%s}"%pre);c.evaluate("quadroF(.3)");d=base64.b64decode(c.evaluate("quadroF(.3,.95)"))
        Image.open(io.BytesIO(d)).resize((600,340),Image.LANCZOS).save(f'game/fase{f}.jpg',quality=80,optimize=True)
        print(f,c.evaluate("()=>{let t=0,n=0;cena.traverseVisible(o=>{if(o.isMesh){const g=o.geometry,q=(g.index?g.index.count:g.attributes.position.count)/3*(o.isInstancedMesh?o.count:isFinite(g.instanceCount)?g.instanceCount:1);t+=q;n++}});return[Math.round(t/1000)+'k tri',n]}"),flush=True)
