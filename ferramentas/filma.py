import base64,subprocess,os,time
from rig import pagina
from cenas import JS,C
at=None
with pagina() as c:
    c.on('pageerror',lambda e:print('ERRO',e,flush=True));c.evaluate(JS+"0")
    for n,f,q,cam,pre,v,r in sorted(C,key=lambda x:x[1]):
        out=f'vid/{n}.mp4'
        if os.path.exists(out):continue
        if at!=f:c.evaluate("fase(%d)"%f);c.wait_for_function('window.pr');at=f
        c.evaluate("()=>{ini(%d);%s}"%(cam,pre))
        t=time.time();fn='quadroR' if r else 'quadroF';vv='1' if v=='IASA' else v
        # esquenta o borrão e a lente antes do primeiro quadro
        p=subprocess.Popen(f'ffmpeg -v error -y -f image2pipe -c:v mjpeg -framerate 30 -i - -vf format=yuv420p -c:v libx264 -preset veryfast -crf 13 vid/tmp_{n}.mp4',shell=True,stdin=subprocess.PIPE)
        for i in range(q):p.stdin.write(base64.b64decode(c.evaluate("%s(%s,.93)"%(fn,vv))))
        p.stdin.close()
        if p.wait()==0:os.rename(f'vid/tmp_{n}.mp4',out)
        print(n,q,round((time.time()-t)/q,2),c.evaluate("[g.P.queda,estado]"),flush=True)
print('PRONTO',flush=True)
