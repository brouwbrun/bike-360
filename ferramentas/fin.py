from playwright.sync_api import sync_playwright
from cenas import JS
from bots import JB
A=['--use-gl=angle','--use-angle=gl-egl','--ignore-gpu-blocklist','--no-sandbox'];EN={'LIBGL_ALWAYS_SOFTWARE':'1','GALLIUM_DRIVER':'llvmpipe','PATH':'/usr/bin:/bin','HOME':'/root'}
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=A,env=EN);c=b.new_page(viewport={'width':200,'height':360},has_touch=True);c.set_default_timeout(300000);er=[]
    c.on('pageerror',lambda e:er.append(str(e)[:200]));c.route('**/three.min.js',lambda r:r.fulfill(path='/home/claude/three.min.js',content_type='text/javascript'));c.route('**fonts.googleapis**',lambda r:r.abort())
    c.add_init_script("window.API_TESTE=1;window.TESTE=g=>window.g=g");c.goto('http://localhost:8123/');c.wait_for_function('window.g');c.evaluate(JS+JB+"0")
    # pausa com contagem
    c.evaluate("fase(0)");c.wait_for_function('window.pr');c.evaluate("ini(1);0");c.evaluate("pausa(true);document.getElementById('volta').click()")
    c.wait_for_timeout(300);print('contando',c.evaluate("[estado,$('conta').textContent,$('conta').hidden,$('pausa').hidden]"))
    c.evaluate("pausa(true)");print('pausou de novo',c.evaluate("[estado,$('conta').hidden,$('pausa').hidden]"))
    c.evaluate("$('volta').click()");c.wait_for_timeout(5000);print('voltou',c.evaluate("[estado,$('conta').hidden,$('pausa').hidden]"))
    # corrida, ranking e peças
    c.evaluate("SV.nome='TESTE';SV.replay=false;SV.online=true;0");print(c.evaluate("robo('forte',0,1)"));c.wait_for_timeout(1500);print('fim',c.evaluate("[estado,$('fM').textContent,$('fM').hidden,$('fT').textContent]"))
    print('sem peças',c.evaluate("JSON.stringify(melhorias())"));c.evaluate("SV.tem.quadro.push(5);SV.tem.roda.push(4);0");print('com ouro e néon',c.evaluate("JSON.stringify(melhorias())"))
    c.evaluate("casa();abrePlacar(0)");c.wait_for_timeout(800);c.evaluate("$('sair').click()");c.wait_for_timeout(1200);print('saiu',c.evaluate("[$('msgP').textContent,$('lista').children.length,SV.online]"))
    for f in(0,3):
        c.evaluate("fase(%d)"%f);c.wait_for_function('window.pr')
        for u in(0,1):print(f,'peças',u,[c.evaluate("robo('%s',%d,2)"%(t,u)) for t in('medio','parado')])
    print('erros',er)
