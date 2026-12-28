from riga import pagina
from cenas import JS
from PIL import Image
F=[]
with pagina(390,844) as c:
    c.on('pageerror',lambda e:print('ERRO',str(e)[:300]))
    c.evaluate(JS+"0");c.wait_for_timeout(1500)
    for q in(0,1,2):
        c.evaluate("casa();escolhe(%d);simula(.016);desenha(.016);desenha(.016)"%q);c.wait_for_timeout(350);c.screenshot(path='/tmp/q%d.jpg'%q,type='jpeg');F.append('/tmp/q%d.jpg'%q)
    c.evaluate("abreGaragem('piloto');simula(.016);desenha(.016);desenha(.016)");c.wait_for_timeout(350);c.screenshot(path='/tmp/q3.jpg',type='jpeg');F.append('/tmp/q3.jpg')
    c.evaluate("SV.lib=4;SV.usa.bike=0;casa();g.camera=1;escolhe(2);g.comeca();for(let i=0;i<110;i++)simula(1/60);desenha(.016);desenha(.016)");c.wait_for_timeout(300);c.screenshot(path='/tmp/q4.jpg',type='jpeg');F.append('/tmp/q4.jpg')
    for f in range(4):
        c.evaluate("fase(%d)"%f);c.wait_for_function('window.pr');print(f,c.evaluate("JSON.stringify([Object.entries(ITENS.reduce((a,i)=>(a[i.t]=(a[i.t]||0)+1,a),{})).join(' '),OBS.map(o=>o.t[0]+Math.round(o.s)).join(' ')])"))
o=Image.new('RGB',(390*5,844));[o.paste(Image.open(f),(390*i,0)) for i,f in enumerate(F)];o.save('/tmp/o.png')
