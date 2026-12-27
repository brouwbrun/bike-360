import base64,subprocess,sys
from rig import pagina
from cenas import JS
L=sys.argv[1]=='l'
with pagina(*((480,270) if L else (300,533))) as c:
    c.on('pageerror',lambda e:print('ERRO',e));c.on('console',lambda m:print(m.text[:500]) if m.type=='error' and 'ERR_' not in m.text else 0);c.evaluate(JS+"0");c.evaluate("fase(1)");c.wait_for_function('window.pr');i=0
    for d,g in((1,0),(1,.75),(2,0),(3,0),(4,0),(5,0)):
        c.evaluate("()=>{ini(1);RS.forEach(r=>r.s+=300);ate(p=>p.s>SALTOS[3].s-9);man=(p,e)=>{e.mdir=%d;const t=p.abismo&&p.ar?p.tAr:0;e.man=t>.45&&t<3.2;if(%s&&t>.75&&t<2.9)e.y=%s};ate(p=>p.ar&&p.tAr>.15)}"%(d,g,g))
        for k in range(7):
            c.evaluate("()=>{ate(p=>!p.ar||p.tAr>%f)}"%(.25+k*.42));open(f'/tmp/n{i:02d}.jpg','wb').write(base64.b64decode(c.evaluate("quadroF(1)")));i+=1
        print(d,g,c.evaluate("()=>{ate(p=>!p.ar&&p.s>SALTOS[3].s+30);return[P.queda,P.manob,P.pts]}"))
subprocess.run("ffmpeg -v error -y -i /tmp/n%02d.jpg -vf scale="+("270" if L else "230")+":-1,tile=7x6 manob.jpg",shell=True)
