from riga import pagina
from cenas import JS
import json,sys
JB=r"""window.ultCai='';{const c0=cai;cai=function(p,t,g){if(!p.ia&&p.queda<=0)ultCai=t+'@'+Math.round(p.s);return c0(p,t,g)}}window.robo=(tipo,up,sem=1)=>{SV.lib=4;ini(1);if(up)P.up={vel:up,ader:up,amo:up,man:up,cas:up,aero:up};let q=0,an=false,tt=0,fila=[],mot={},vm=0;const R=(()=>{let s=sem*997;return()=>{s=(s*16807)%2147483647;return s/2147483647}})();let ru=0;for(let i=0;i<60*300&&estado=='jogo';i++){tt+=1/60;const p=P,e=ent;e.y=0;e.man=false;e.pulo=false;e.lane=0;
 if(tipo=='parado'){e.x=0}else if(tipo=='lado'){e.x=.6}else{piloto(p,e);let x=e.x;if(tipo!='piloto'){const D=tipo=='bom'||tipo=='forte'?9:tipo=='medio'?14:20,N=tipo=='bom'||tipo=='forte'?.12:tipo=='medio'?.24:.38;ru+=((R()-.5)*2-ru)*.06;fila.push(x);x=fila.length>D?fila.shift():0;x=x*(tipo=='novato'?.75:.9)+ru*N*4;if(Math.abs(x)<.08)x=0;e.x=Math.max(-1,Math.min(1,x))}
  if(tipo=='forte'&&!p.ar&&Math.abs(e.x)<.45&&naRampa(p.s)<=0)e.y=-1;if((tipo=='bom'||tipo=='forte')&&p.abismo&&p.ar&&!p.asa){e.man=p.tAr>.6&&p.tAr<2.3}}
 simula(1/60);const c=p.queda>0;if(c&&!an){q++;const m=ultCai;mot[m]=(mot[m]||0)+1}an=c;vm=Math.max(vm,p.v)}
 const pos=1+RS.filter(r=>r.s>P.s).length;const gp=Math.round(P.s-Math.max(...RS.map(r=>r.s)));return{it:JSON.stringify(colh).replace(/["{}]/g,''),fim:$('fT').textContent,sal:SV.saldo,gp,t:+tempo.toFixed(1),pos,q,pts:Math.round(P.pts),mot}};"""
if __name__=='__main__':
    with pagina(160,280) as c:
        c.on('pageerror',lambda e:print('ERRO',str(e)[:200]))
        c.evaluate(JS+JB+"0")
        for f in (map(int,sys.argv[1]) if len(sys.argv)>1 else range(4)):
            c.evaluate("fase(%d)"%f);c.wait_for_function('window.pr')
            for tp in('parado','forte','medio','novato'):
                r=[c.evaluate("robo('%s',0,%d)"%(tp,k)) for k in((1,2,3) if tp in('forte','medio','novato') else (1,))]
                print(f,tp,' | '.join(f"{x['t']}s {x['pos']}º {x['q']}q {x['gp']}m {x['pts']}p" for x in r),[x['mot'] for x in r],flush=True)
