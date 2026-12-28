from riga import pagina
from cenas import JS
from PIL import Image
F=[]
with pagina(390,844) as c:
    c.on('pageerror',lambda e:print('ERRO',str(e)[:300]));c.on('console',lambda m:print('CON',m.text[:300]) if m.type=='error' else 0)
    c.evaluate(JS+"0");c.evaluate("fase(0)");c.wait_for_function('window.pr')
    print(c.evaluate("JSON.stringify([Object.entries(ITENS.reduce((a,i)=>(a[i.t]=(a[i.t]||0)+1,a),{})),OBS.map(o=>o.t+Math.round(o.s))])"))
    # vitrine: todos os itens lado a lado
    c.evaluate("""()=>{ini(1);ate(p=>p.s>700);const s0=P.s+7,T=Object.keys(TIPO);T.forEach((t,k)=>{const i=ITENS.find(q=>q.t==t);if(!i)return;i.ok=0;i.s=s0+Math.floor(k/4)*2.6;i.x=eixoX(i.s)+(k%4-1.5)*1.25;i.y=solo(i.x,i.s)+.9+Math.floor(k/4)*.75;i.q=0});itensDesenha(.5);for(let q=0;q<3;q++)desenha(.016)}""")
    c.screenshot(path='/tmp/i0.jpg',type='jpeg');F.append('/tmp/i0.jpg')
    c.evaluate("()=>{const p=P;for(const k of['escudo','ima','gelo','vida'])p.fx[k]=TIPO[k].d||1;MODO='extremo';const o=OBS.find(o=>o.t=='serra')}")
    for k,t in enumerate(('serra','tronco','pedra','plataforma')):
        r=c.evaluate("t=>{MODO='extremo';ini(1);MODO='extremo';const o=OBS.find(o=>o.t==t);if(!o)return 0;const pp=P;P.fx.fantasma=99;ate(p=>{p.fx.fantasma=99;return p.s>o.s-13});P.fx.escudo=9;simula(.001);for(let q=0;q<3;q++)desenha(.016);return[o.s,P.s,P.queda]}",t);print(t,r)
        c.screenshot(path='/tmp/i%d.jpg'%(k+1),type='jpeg');F.append('/tmp/i%d.jpg'%(k+1))
o=Image.new('RGB',(390*5,844));[o.paste(Image.open(f),(390*i,0)) for i,f in enumerate(F)];o.save('/tmp/o.png')
