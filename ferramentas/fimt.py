from riga import pagina
from cenas import JS
from bots import JB
from PIL import Image
F=[]
def foto(c,n):
    c.wait_for_timeout(1500);c.screenshot(path='/tmp/%s.jpg'%n,type='jpeg');F.append('/tmp/%s.jpg'%n)
with pagina(390,844) as c:
    c.on('pageerror',lambda e:print('ERRO',str(e)[:300]))
    c.evaluate(JS+JB+"0");c.evaluate("SV.replay=false;0");c.evaluate("fase(1)");c.wait_for_function('window.pr')
    for m,t in(('classica','medio'),('tempo','medio'),('sobrev','novato')):
        c.evaluate("()=>{MODO='%s';robo('%s',0,2);simula(.016);desenha(.016);desenha(.016)}"%(m,t));foto(c,'f'+m)
    c.evaluate("MODO='classica';SV.saldo=60000;0")
    for k,(cat,i,ang) in enumerate((('roupa',8,2.6),('mochila',2,.35),('luva',1,2.4),('bike',4,1.4))):
        c.evaluate("()=>{SV.usa={bike:0,quadro:0,roda:0,detalhe:0,manopla:0,cap:0,roupa:%d,calca:0,luva:0,mochila:0};abreGaragem('%s');SV.usa['%s']=%d;vesteEu();pintaLoja();VG.a=%f;VG.pega=1;cSuave=null;simula(.016);desenha(.016);desenha(.016)}"%(8 if cat=='roupa' else 0,cat,cat,i,ang));foto(c,'g%d'%k)
o=Image.new('RGB',(390*7,844));[o.paste(Image.open(f),(390*i,0)) for i,f in enumerate(F)];o.save('/tmp/o.png')
