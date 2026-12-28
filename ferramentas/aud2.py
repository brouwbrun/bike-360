from riga import pagina
from cenas import JS
with pagina(390,844) as c:
    c.evaluate(JS+"0")
    for f in range(4):
        c.evaluate("fase(%d)"%f);c.wait_for_function('window.pr')
        print(f,c.evaluate("""()=>{ini(1);escala=.12;tamanho();const D=ren.getContext();let mt=0,mc=0,st=0,sc=0,n=0,on='';const inf=ren.info;inf.autoReset=false;for(let s=60;s<4100;s+=260){ate(p=>p.s>s);inf.reset();detalhe();g.desenha(1/60);const t=inf.render.triangles,c=inf.render.calls;if(t>mt){mt=t;on=s}mc=Math.max(mc,c);st+=t;sc+=c;n++}
        let tx=0,nt=0;const v=new Set();const ad=t=>{if(!t||!t.isTexture||v.has(t))return;v.add(t);const i=t.image;if(!i)return;const w=i.width||0,h=i.height||0;if(!w)return;nt++;tx+=w*h*4*(t.generateMipmaps?1.33:1)};for(const k in U)ad(U[k].value);cena.traverse(o=>{if(o.material)for(const m of[].concat(o.material))for(const k in m)ad(m[k])});
        return{triMed:Math.round(st/n/1000)+'k',triMax:Math.round(mt/1000)+'k em '+on,callsMed:Math.round(sc/n),callsMax:mc,progs:inf.programs.length,geos:inf.memory.geometries,texGPU:inf.memory.textures,texMB:Math.round(tx/1e6),nt,sombra:luz.shadow.mapSize.x,maiores:[...v].map(t=>[(t.image&&t.image.width)||0,(t.image&&t.image.height)||0]).sort((a,b)=>b[0]*b[1]-a[0]*a[1]).slice(0,4).join(' ')}}"""),flush=True)
