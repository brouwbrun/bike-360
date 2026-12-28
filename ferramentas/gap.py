from riga import pagina
from cenas import JS
from bots import JB
with pagina(160,280) as c:
    c.evaluate(JS+JB+"0");c.evaluate("SV.replay=false;0")
    c.evaluate("fase(1)");c.wait_for_function('window.pr')
    print(c.evaluate("""()=>{const L=[];const c0=cai;cai=function(p,t,g){if(p.ia&&p.queda<=0)L.push(['QUEDA',RIVAL[p.id].nome,t,Math.round(p.s),Math.round(P.s)]);return c0(p,t,g)};const s0=simula;let n=0;simula=d=>{s0(d);if(++n%300==0)L.push([Math.round(P.s),Math.round(P.v),...RS.map(r=>Math.round(r.s-P.s)+'@'+Math.round(r.v)),JSON.stringify(P.fx)])};robo('medio',0,2);return L.map(x=>x.join(' ')).join('\\n')}"""))
