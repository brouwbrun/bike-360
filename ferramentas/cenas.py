# cada cena: fase, câmera, onde começa, frames, e JS por quadro
JS=r"""
window.leve=()=>{for(const k in U){const t=U[k].value;if(t&&t.isTexture&&t.anisotropy>1){t.anisotropy=1;t.needsUpdate=true}}
 const o=atualizaBlocos;if(!window.ordOk){ordOk=1;atualizaBlocos=(s,t)=>{o(s,t);for(const b of blocos){const d=b.s-s;b.solo.renderOrder=d<-24?900:Math.round(d/4)+40}}}};
window.fase=n=>{window.pr=0;SV.lib=4;SV.replay=false;carregaFase(n).then(()=>{leve();window.pr=1})};
window.ini=c=>{RP=null;g.camera=c;g.comeca();g.contagem=0;window.man=null;window.pil=null};
window.passo1=dt=>{const p=g.P,e=g.ent;if(estado=='jogo'){e.lane=0;g.piloto(p,e);e.y=0;e.pulo=false;e.man=false;if(man)man(p,e);if(p.asa){const a=ALVO.aneis.find(z=>!z.ok&&z.s>p.s+2)||ALVO;const ds=Math.max(4,a.s-p.s);e.x=Math.max(-1,Math.min(1,(Math.atan2(a.x-p.x,ds)-p.yaw)*4));const need=(a.y-(p.y+(a===ALVO?0:1)))/(ds/Math.max(20,p.v)),dif=need-p.vy;e.y=Math.max(-1,Math.min(1,dif/12))}}g.simula(dt)};
window.ate=f=>{for(let i=0;i<60*400;i++){if(f(g.P))return i;passo1(1/60)}return -1};
window.quadroF=(vel,q)=>{passo1(vel/60);passo1(vel/60);g.desenha(1/30);return document.getElementById('c').toDataURL('image/jpeg',q||.92).slice(23)};
"""
JS+=r"""
window.trq=(d,gir,a,b)=>(p,e)=>{e.mdir=d;const t=p.abismo&&p.ar&&!p.asa?p.tAr:0;e.man=t>a&&t<b;if(gir&&t>.75&&t<2.6)e.y=gir};
window.pula=(k,m)=>{const s=SALTOS[k].s;ate(p=>p.s>s-60);window.man=m;ate(p=>p.s>s+30&&!p.ar&&p.queda<=0&&!rec);return[g.P.queda,g.P.manob,momentos.length,momentos.length?momentos[momentos.length-1].dur:0]};
window.rever=(u,al)=>{const r=momentos[momentos.length-1];RP={r,u:r.dur*u,laco:0};estado='replay';cSuave=null;window.reK=al};
window.quadroR=(v,q)=>{const u0=RP.u,al=RP.r.dur/5.2,vel=Math.min(3,Math.max(.5,al));g.simula(v/30/vel);g.desenha(1/30);return document.getElementById('c').toDataURL('image/jpeg',q||.92).slice(23)};
"""
# nome, fase, quadros, câmera, preparo, velocidade (função de k 0..1), replay?
C=[
('a',0,108,0,"ate(p=>p.s>298)",'1',0),
('h',0,48,1,"ate(p=>p.s>1800)",'1',0),
('i',0,72,1,"ate(p=>p.s>3390);man=(p,e)=>{if(!p.asa&&p.ar&&p.abismo&&p.s>ALVO.j.s&&p.tAr>.7)e.pulo=true};ate(p=>p.asa&&p.asaT>.6)",'1',0),
('m',0,48,1,"ate(p=>p.s>3390);man=(p,e)=>{if(!p.asa&&p.ar&&p.abismo&&p.s>ALVO.j.s&&p.tAr>.7)e.pulo=true};ate(p=>p.asa&&p.s>ALVO.s-46)",'1',0),
('j',0,108,1,"window.R=pula(0,trq(1,.75,.5,3));rever(.16)",'.62',1),
('b',1,48,1,"ate(p=>p.s>1790)",'1',0),
('c',1,84,1,"man=trq(1,.75,.5,3.4);ate(p=>p.s>SALTOS[3].s&&p.tAr>.62)",'.9',0),
('d',2,48,1,"ate(p=>p.s>100)",'1',0),
('e',2,84,1,"man=trq(3,0,.5,3.5);ate(p=>p.s>SALTOS[3].s&&p.tAr>.62)",'.9',0),
('f',3,48,1,"ate(p=>p.s>3850)",'1',0),
('g',3,72,1,"man=trq(4,0,.5,3.5);ate(p=>p.s>SALTOS[3].s&&p.tAr>.62)",'.9',0),
('k0',2,12,1,"ate(p=>p.s>2350)",'1.2',0),
('k1',1,12,1,"ate(p=>p.s>2830)",'1.2',0),
('k2',3,12,1,"ate(p=>p.s>100)",'1.2',0),
('k3',0,12,1,"ate(p=>p.s>960)",'1.2',0),
]
if __name__=='__main__':
    from rig import pagina
    with pagina(270,480) as c:
        c.evaluate(JS+"0")
        print(c.evaluate("SALTOS.map((j,i)=>[i,Math.round(j.s),j.g?1:0,j.asa?1:0,Math.round(j.h||0)])"),c.evaluate("[ALVO.s,ALVO.j.s,FASES.map(f=>f.nome),FIM]"))
        import base64,subprocess
        for n in range(4):
            c.evaluate("fase(%d)"%n);c.wait_for_function('window.pr');c.evaluate("ini(%d)"%(n%2*2))
            for i in range(24):
                c.evaluate("()=>{ate(p=>p.s>%d);}"%(100+i*172))
                open(f's_{i:02d}.jpg','wb').write(base64.b64decode(c.evaluate("quadroF(1)")))
            subprocess.run(f"ffmpeg -v error -y -i s_%02d.jpg -vf scale=220:-1,tile=12x2 folha{n}.jpg",shell=True)
            print(n,c.evaluate("[g.P.queda,g.estado]"),flush=True)
