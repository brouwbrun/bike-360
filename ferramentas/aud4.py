import subprocess
from playwright.sync_api import sync_playwright
A=['--use-gl=angle','--use-angle=gl-egl','--ignore-gpu-blocklist','--no-sandbox'];EN={'LIBGL_ALWAYS_SOFTWARE':'1','GALLIUM_DRIVER':'llvmpipe','PATH':'/usr/bin:/bin','HOME':'/root'}
URL='http://localhost:8123/'
def abre(b,w,h,init='',hash=''):
    c=b.new_page(viewport={'width':w,'height':h},has_touch=True,device_scale_factor=1);er=[];c.on('pageerror',lambda e:er.append(str(e)[:160]));c.on('dialog',lambda d:(er.append('DIALOGO '+d.message),d.dismiss()))
    c.route('**/three.min.js',lambda r:r.fulfill(path='/home/claude/three.min.js',content_type='text/javascript'));c.route('**fonts.googleapis**',lambda r:r.abort());c.add_init_script("window.API_TESTE=1;window.TESTE=g=>window.g=g;try{localStorage.setItem('b360',JSON.stringify({saldo:23000,nome:'BRUNO',rec:[104.2,0,0,0],recP:[8100,0,0,0],online:true,uid:'brunoteste0000000001'}))}catch(e){}"+init);c.goto(URL+hash);c.wait_for_function('window.g',timeout=200000);c.wait_for_timeout(1700);return c,er
TX="""()=>{const o=[];const vis=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>1&&r.height>1&&s.visibility!='hidden'&&s.display!='none'&&!e.closest('[hidden]')&&!e.closest('#mini')};
 for(const b of document.querySelectorAll('button,input,a')){if(!vis(b))continue;const r=b.getBoundingClientRect(),n=(b.id||b.className||'')+':'+(b.textContent||b.getAttribute('aria-label')||'').trim().slice(0,18);const rol=b.closest('.rol,.rola,ol,#itens');if((r.right>innerWidth+1||r.left<-1||r.bottom>innerHeight+1||r.top<-1)&&!rol)o.push('FORA '+n+' '+[r.left,r.top,r.right,r.bottom].map(Math.round));if(r.height<40||r.width<40)o.push('pequeno '+n+' '+Math.round(r.width)+'x'+Math.round(r.height))}
 for(const e of document.querySelectorAll('.menu *,#hud *')){if(!vis(e)||e.children.length)continue;if(e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).overflow!='visible'&&e.textContent.trim())o.push('cortado '+e.textContent.trim().slice(0,24));const t=e.textContent.trim(),fs=parseFloat(getComputedStyle(e).fontSize);if(t&&fs<11.5)o.push('fonte '+fs+' '+t.slice(0,20))}return[...new Set(o)]}"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=A,env=EN);k=0
    for w,h in((320,568),(390,844),(667,375),(1280,720)):
        c,er=abre(b,w,h);c.evaluate("g.desenha(.016)")
        for a in('inicio','garagem','placar','ajustes'):
            c.evaluate("a=>{const q=document.querySelector(`#tabs [data-tab=${a}]`);q.click();g.simula(.2);g.desenha(.016)}",a);c.wait_for_timeout(350);c.screenshot(path=f'/tmp/au{k:02d}.jpg',type='jpeg',quality=88);k+=1;r=c.evaluate(TX);
            if r:print(w,h,a,r)
        c.evaluate("()=>{document.querySelector('#tabs [data-tab=inicio]').click();g.comeca();g.contagem=0;for(let i=0;i<60*22;i++){g.ent.lane=0;g.piloto(g.P,g.ent);g.simula(1/60)}g.desenha(.016)}");c.wait_for_timeout(350);c.screenshot(path=f'/tmp/au{k:02d}.jpg',type='jpeg',quality=88);k+=1;r=c.evaluate(TX);print(w,h,'jogo',r)
        c.evaluate("()=>{document.getElementById('bPausa').click();g.desenha(.016)}");c.wait_for_timeout(300);c.screenshot(path=f'/tmp/au{k:02d}.jpg',type='jpeg',quality=88);k+=1;print(w,h,'pausa',c.evaluate(TX),er);c.close()
    # resistência: dados salvos estragados, armazenamento bloqueado e link malicioso
    for n,i,hs in(('sv lixo',"try{for(const k of['bike360','b360','sv','serra-abaixo'])localStorage.setItem(k,'{quebrado')}catch(e){}",''),('sem storage',"Object.defineProperty(window,'localStorage',{get(){throw new Error('bloqueado')}});",''),('link xss','','#d-'+'%3Cimg%20src=x%20onerror=alert(1)%3E'),('link longo','','#d-'+'A'*5000)):
        try:
            c,er=abre(b,390,844,i,hs);print(n,'abriu',c.evaluate("estado"),er);c.close()
        except Exception as e:print(n,'FALHOU',str(e)[:150])
subprocess.run("ffmpeg -v error -y -i /tmp/au%02d.jpg -vf \"scale=300:420:force_original_aspect_ratio=decrease,pad=304:424:(ow-iw)/2:(oh-ih)/2,tile=6x4\" -frames:v 1 aud.jpg",shell=True)
