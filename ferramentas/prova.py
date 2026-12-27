import sys,base64,subprocess
from rig import pagina
from cenas import JS,C
W,H,N=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]);so=sys.argv[4].split(',') if len(sys.argv)>4 else None
with pagina(W,H) as c:
    c.on('pageerror',lambda e:print('ERRO',e));c.evaluate(JS+"0");at=None
    for n,f,q,cam,pre,v,r in C:
        if so and n not in so:continue
        if at!=f:c.evaluate("fase(%d)"%f);c.wait_for_function('window.pr');at=f
        c.evaluate("()=>{ini(%d);window.R=0;%s}"%(cam,pre))
        info=c.evaluate("[R,g.P.s|0]")
        vv='1' if v=='IASA' else v
        for i in range(N):
            # avança sem desenhar até o quadro
            alvo=round((q-1)*i/(N-1));k0=0 if i==0 else round((q-1)*(i-1)/(N-1))+1
            if alvo>k0:c.evaluate("()=>{const D=g.desenha;g.desenha=()=>{};const T=HTMLCanvasElement.prototype.toDataURL;HTMLCanvasElement.prototype.toDataURL=()=>'';for(let i=0;i<%d;i++){%s(%s)}g.desenha=D;HTMLCanvasElement.prototype.toDataURL=T}"%(alvo-k0,'quadroR' if r else 'quadroF',vv))
            open(f'/tmp/p_{i:02d}.jpg','wb').write(base64.b64decode(c.evaluate("%s(%s)"%('quadroR' if r else 'quadroF',vv))))
        print(n,info,c.evaluate("[g.P.s|0,g.P.queda,g.P.asa,ALVO.aneis.filter(a=>a.ok).length,estado]"),flush=True)
        subprocess.run(f"ffmpeg -v error -y -i /tmp/p_%02d.jpg -vf scale=230:-1,tile={N}x1 -frames:v 1 pv_{n}.jpg",shell=True)
